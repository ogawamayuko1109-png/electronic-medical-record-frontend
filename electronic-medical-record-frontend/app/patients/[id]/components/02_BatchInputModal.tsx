'use client';

import React, { useState, useRef } from 'react';
import { ObservationItem } from './01_SettingModal';
import { OBSERVATION_MASTER_ITEMS } from './01_SettingObservationMaster';
import { saveBatchVitalAndObservation } from '../api/overview/vitalObservationApi';

interface BatchInputModalProps {
  onClose: () => void;
  activeItems: ObservationItem[];
  targetDate: string;
  patientId?: number;
}

type InputRowSpec = {
  id: string;
  vitalKey?: string;
  category: string;
  name: string;
  unit?: string;
  isVital: boolean;
  inputType: 'number' | 'text' | 'select';
  options?: string[];
};

const VITAL_ROWS: InputRowSpec[] = [
  { id: 'vital_bodyTemperature', vitalKey: 'bodyTemperature', category: 'バイタル', name: '体温', unit: '℃', isVital: true, inputType: 'number' },
  { id: 'vital_pulseRate', vitalKey: 'pulseRate', category: 'バイタル', name: '脈拍', unit: '回/分', isVital: true, inputType: 'number' },
  { id: 'vital_respiratoryRate', vitalKey: 'respiratoryRate', category: 'バイタル', name: '呼吸数', unit: '回/分', isVital: true, inputType: 'number' },
  { id: 'vital_bloodPressureHigh', vitalKey: 'bloodPressureHigh', category: 'バイタル', name: '収縮期血圧', unit: 'mmHg', isVital: true, inputType: 'number' },
  { id: 'vital_bloodPressureLow', vitalKey: 'bloodPressureLow', category: 'バイタル', name: '拡張期血圧', unit: 'mmHg', isVital: true, inputType: 'number' },
  { id: 'vital_spO2', vitalKey: 'spO2', category: 'バイタル', name: 'SpO2', unit: '%', isVital: true, inputType: 'number' },
];

const resolveItemMeta = (item: ObservationItem) => {
  const master =
    OBSERVATION_MASTER_ITEMS.find((m) => m.id === item.id) ??
    OBSERVATION_MASTER_ITEMS.find((m) => m.name === item.name && m.category === item.category);

  const options = item.options ?? master?.options;
  const inputType: 'number' | 'text' | 'select' =
    item.inputType ??
    master?.inputType ??
    (options && options.length > 0 ? 'select' : 'text');

  return {
    inputType,
    options,
    unit: item.unit ?? master?.unit ?? '',
  };
};

const getCurrentTimeHHMM = () => {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
};

export default function BatchInputModal({
  onClose,
  activeItems,
  targetDate,
  patientId = 1,
}: BatchInputModalProps) {
  // モーダルを開いた時点の観察項目をスナップショットとして保持
  const [snapshotItems] = useState<ObservationItem[]>(() => activeItems);
  // モーダルを開いた時点の現在時刻を初期値として保持（後から書き換え可能）
  const [recordTime, setRecordTime] = useState<string>(() => getCurrentTimeHHMM());
  const [inputs, setInputs] = useState<Record<string, { value: string; comment: string }>>({});

  // 行ごとの「入力値」と「コメント」のrefを分けて管理
  const valueRefs = useRef<(HTMLInputElement | HTMLSelectElement | null)[]>([]);
  const commentRefs = useRef<(HTMLInputElement | null)[]>([]);

 // 表示専用（オーダー反映のみ）の項目は一括入力から除外
  const editableItems = snapshotItems.filter((item) => {
    const raw = item as ObservationItem & { itemId?: string; itemCode?: string };
    const code = raw.id ?? raw.itemId ?? raw.itemCode;
    const isLab = code === 'fix_lab' || item.name === '採血・XP等';
    const isDiet = code === 'fix_diet' || item.name === '食種';
    return !isLab && !isDiet;  
  });

  // バイタル行と入力対象の観察項目行を1つの配列に統合
  const allRows: InputRowSpec[] = [
    ...VITAL_ROWS,
    ...editableItems.map((item) => {
      const meta = resolveItemMeta(item);
      return {
        id: item.id,
        category: item.category,
        name: item.name,
        unit: meta.unit,
        isVital: false,
        inputType: meta.inputType,
        options: meta.options,
      };
    }),
  ];

  const focusElement = (el: HTMLElement | null | undefined) => {
    if (!el) return;
    el.focus();
    if (el instanceof HTMLInputElement) {
      el.select();
    }
  };

  // 「入力値」欄でのキー操作：
  // - Enter: 次の行の「入力値」へ移動
  // - Shift+Enter または 右矢印(カーソルが末尾のとき): 同じ行の「コメント」へ移動
  const handleValueKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement | HTMLSelectElement>,
    rowIndex: number
  ) => {
    if (e.nativeEvent.isComposing) return;

    const el = e.currentTarget;
    const isInput = el instanceof HTMLInputElement;
    const isAtEnd =
      !isInput ||
      el.selectionStart === null ||
      el.selectionStart === el.value.length;

    if (e.key === 'Enter' && e.shiftKey) {
      e.preventDefault();
      focusElement(commentRefs.current[rowIndex]);
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      const nextValueEl = valueRefs.current[rowIndex + 1];
      if (nextValueEl) {
        focusElement(nextValueEl);
      }
      return;
    }

    if (e.key === 'ArrowRight' && isAtEnd) {
      e.preventDefault();
      focusElement(commentRefs.current[rowIndex]);
    }
  };

  // 「コメント」欄でのキー操作：
  // - Enter: 次の行の「入力値」へ戻る
  // - 左矢印(カーソルが先頭のとき): 同じ行の「入力値」へ戻る
  const handleCommentKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    rowIndex: number
  ) => {
    if (e.nativeEvent.isComposing) return;

    const inputEl = e.currentTarget;
    const isAtStart = inputEl.selectionStart === 0;

    if (e.key === 'Enter') {
      e.preventDefault();
      const nextValueEl = valueRefs.current[rowIndex + 1];
      if (nextValueEl) {
        focusElement(nextValueEl);
      }
      return;
    }

    if (e.key === 'ArrowLeft' && isAtStart) {
      e.preventDefault();
      focusElement(valueRefs.current[rowIndex]);
    }
  };

  const handleChange = (id: string, field: 'value' | 'comment', text: string) => {
    setInputs((prev) => ({
      ...prev,
      [id]: {
        value: field === 'value' ? text : prev[id]?.value || '',
        comment: field === 'comment' ? text : prev[id]?.comment || '',
      },
    }));
  };

const handleSave = async () => {
    try {
      const formattedInputs: Record<
        string,
        { value: string; comment: string; itemName?: string }
      > = {};

      const vitalsPayload: {
        bodyTemperature?: number | null;
        pulseRate?: number | null;
        respiratoryRate?: number | null;
        bloodPressureHigh?: number | null;
        bloodPressureLow?: number | null;
        spO2?: number | null;
      } = {};

      allRows.forEach((row, rowIndex) => {
      const rowKey = `${row.id}_${rowIndex}`;
      const current = inputs[rowKey];
      const rawValue = current?.value?.trim() ?? '';
      const rawComment = current?.comment ?? '';

      if (row.isVital && row.vitalKey) {
        const key = row.vitalKey as keyof typeof vitalsPayload;
        if (rawValue !== '') {
          const num = Number(rawValue);
          vitalsPayload[key] = Number.isNaN(num) ? null : num;
        } else {
          vitalsPayload[key] = null;
        }
      }

      if (!row.isVital && (rawValue || rawComment)) {
        const rawItem = editableItems[rowIndex - VITAL_ROWS.length] as
          | (ObservationItem & { itemCode?: string })
          | undefined;
        const itemKey = rawItem?.itemCode ?? row.id;

        formattedInputs[itemKey] = {
          value: rawValue,
          comment: rawComment,
          itemName: row.name,
        };
      }
    });

      await saveBatchVitalAndObservation(
        patientId, 
        targetDate, 
        formattedInputs,
        vitalsPayload,
        recordTime
      );
      alert('バックエンドへの保存に成功しました。');
      onClose();
    } catch (error) {
      console.error('一括保存エラー:', error);
      alert('保存に失敗しました。');
    }
  };

  valueRefs.current = [];
  commentRefs.current = [];

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.3)',
        display: 'flex',
        justifyContent: 'flex-end',
        zIndex: 1000,
      }}
    >
      <div
        style={{
          backgroundColor: '#fff',
          width: '520px',
          height: '100vh',
          boxShadow: '-4px 0 20px rgba(0,0,0,0.15)',
          display: 'flex',
          flexDirection: 'column',
          padding: '20px',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            borderBottom: '2px solid #0070f3',
            paddingBottom: '10px',
            marginBottom: '10px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#0070f3' }}>
              一括入力（{targetDate} 分）
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '0.78rem', color: '#555' }}>記録時刻：</span>
              <input
                type="time"
                value={recordTime}
                onChange={(e) => setRecordTime(e.target.value)}
                style={{
                  fontSize: '0.8rem',
                  padding: '2px 6px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  color: '#333',
                }}
              />
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.2rem',
              cursor: 'pointer',
            }}
          >
            ✕
          </button>
        </div>

        <div
          style={{
            fontSize: '0.76rem',
            color: '#555',
            marginBottom: '10px',
            lineHeight: 1.5,
          }}
        >
          Enter：次の入力値へ移動 ／ Shift+Enter または 右矢印（末尾）：コメントへ移動
        </div>

        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            border: '1px solid #ddd',
            borderRadius: '4px',
          }}
        >
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '0.9rem',
              textAlign: 'left',
            }}
          >
            <thead>
              <tr style={{ backgroundColor: '#f0f4f8', borderBottom: '1px solid #ddd' }}>
                <th style={{ padding: '8px 10px', width: '145px' }}>項目</th>
                <th style={{ padding: '8px 10px', width: '115px' }}>入力値</th>
                <th style={{ padding: '8px 10px' }}>コメント欄</th>
              </tr>
            </thead>
            <tbody>
              {allRows.map((row, rowIndex) => {
                const rowKey = `${row.id}_${rowIndex}`;
                const hasSelectOptions =
                  row.inputType === 'select' &&
                  Array.isArray(row.options) &&
                  row.options.length > 0;

                return (
                  <tr
                    key={rowKey}
                    style={{
                      borderBottom: '1px solid #eee',
                      backgroundColor: row.isVital ? '#fcfdff' : '#fff',
                    }}
                  >
                    <td
                      style={{
                        padding: '8px 10px',
                        fontWeight: 'bold',
                        fontSize: '0.85rem',
                        backgroundColor: row.isVital ? '#f4f7fb' : '#fafafa',
                      }}
                    >
                      {row.name}{' '}
                      {row.unit && (
                        <span style={{ fontWeight: 'normal', color: '#666', fontSize: '0.8rem' }}>
                          ({row.unit})
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '8px 10px' }}>
                      {hasSelectOptions ? (
                        <select
                          ref={(el) => {
                            valueRefs.current[rowIndex] = el;
                          }}
                          value={inputs[rowKey]?.value || ''}
                          onChange={(e) => handleChange(rowKey, 'value', e.target.value)}
                          onKeyDown={(e) => handleValueKeyDown(e, rowIndex)}
                          style={{
                            width: '100%',
                            padding: '6px',
                            boxSizing: 'border-box',
                            border: '1px solid #ccc',
                            borderRadius: '4px',
                            backgroundColor: '#fff',
                            fontSize: '0.85rem',
                          }}
                        >
                          <option value="">--選択--</option>
                          {row.options!.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          ref={(el) => {
                            valueRefs.current[rowIndex] = el;
                          }}
                          type="text"
                          inputMode={row.inputType === 'number' ? 'decimal' : 'text'}
                          value={inputs[rowKey]?.value || ''}
                          onChange={(e) => handleChange(rowKey, 'value', e.target.value)}
                          onKeyDown={(e) => handleValueKeyDown(e, rowIndex)}
                          style={{
                            width: '100%',
                            padding: '6px',
                            boxSizing: 'border-box',
                            border: '1px solid #ccc',
                            borderRadius: '4px',
                            backgroundColor: '#fff',
                            fontSize: '0.85rem',
                          }}
                        />
                      )}
                    </td>
                    <td style={{ padding: '8px 10px' }}>
                      <input
                        ref={(el) => {
                          commentRefs.current[rowIndex] = el;
                        }}
                        type="text"
                        placeholder="特記事項"
                        value={inputs[rowKey]?.comment || ''}
                        onChange={(e) => handleChange(rowKey, 'comment', e.target.value)}
                        onKeyDown={(e) => handleCommentKeyDown(e, rowIndex)}
                        style={{
                          width: '100%',
                          padding: '6px',
                          boxSizing: 'border-box',
                          border: '1px solid #ccc',
                          borderRadius: '4px',
                        }}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div
          style={{
            marginTop: '16px',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '8px',
            borderTop: '1px solid #eee',
            paddingTop: '12px',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '8px 16px',
              backgroundColor: '#eee',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            キャンセル
          </button>
          <button
            type="button"
            onClick={handleSave}
            style={{
              padding: '8px 16px',
              backgroundColor: '#0070f3',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            一括保存する
          </button>
        </div>
      </div>
    </div>
  );
}