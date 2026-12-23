'use client';

import React, { useState, useEffect } from 'react';
import { ObservationItem } from './01_SettingModal';
import {
  getDailyObservations,
  saveDailyObservation,
  deleteDailyObservation,
} from '../api/overview/vitalObservationApi';
import { OBSERVATION_MASTER_ITEMS } from './01_SettingObservationMaster';

export interface VitalAndObservationRecord {
  id: string;
  time: string; // "08:00" など (00:00〜23:59)
  value: string; // 測定値・選択値
  comment: string; // コメント
  recordedBy: string; // 記録者
}

type RawObservationApiRecord = {
  id?: string | number;
  patientId?: number;
  recordedAt?: string;
  itemCode?: string;
  optionValue?: string;
  value?: string;
  comment?: string;
  recordedBy?: string;
};

const getCurrentTimeHHMM = () => {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
};

const mapToModalRecords = (rawList: unknown): VitalAndObservationRecord[] => {
  if (!Array.isArray(rawList)) return [];

  const mapped = (rawList as RawObservationApiRecord[]).map((row) => {
    const recordedAtStr = row.recordedAt ?? '';
    const timePart = recordedAtStr.includes('T')
      ? recordedAtStr.split('T')[1]?.slice(0, 5) ?? ''
      : recordedAtStr.slice(0, 5);

    return {
      id: String(row.id ?? ''),
      time: timePart || '-',
      value: row.optionValue ?? row.value ?? '-',
      comment: row.comment ?? '',
      recordedBy: row.recordedBy ?? '-',
    };
  });

  // 早い時間（06:00）→ 遅い時間（18:00）の昇順に並べる
  return mapped.sort((a, b) => {
    if (a.time === '-' && b.time === '-') return 0;
    if (a.time === '-') return 1;
    if (b.time === '-') return -1;
    return a.time.localeCompare(b.time);
  });
};

interface ObservationDetailModalProps {
  onClose: () => void;
  item: ObservationItem; // クリックされた観察項目
  patientId: number; // 患者ID
  targetDate: string; // 対象日
  onSaved?: () => void | Promise<void>;
}

export default function ObservationDetailModal({
  onClose,
  item,
  patientId,
  targetDate,
  onSaved,
}: ObservationDetailModalProps) {
  const [openedTime] = useState<string>(() => getCurrentTimeHHMM());

  const itemCode = (item as ObservationItem & { itemCode?: string }).itemCode ?? item.id;
  const [records, setRecords] = useState<VitalAndObservationRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);

  // 新規記録入力フォームの状態
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [newTime, setNewTime] = useState<string>(() => openedTime);
  const [newValue, setNewValue] = useState<string>('');
  const [newComment, setNewComment] = useState<string>('');

  // マスターから選択肢・入力形式を解決
  const matchedMaster =
    OBSERVATION_MASTER_ITEMS.find((m) => m.id === item.id || m.id === itemCode) ??
    OBSERVATION_MASTER_ITEMS.find((m) => m.name === item.name && m.category === item.category);

  const resolvedOptions = item.options ?? matchedMaster?.options;
  const hasOptions = Array.isArray(resolvedOptions) && resolvedOptions.length > 0;
  const resolvedInputType =
    item.inputType ??
    matchedMaster?.inputType ??
    (hasOptions ? 'select' : 'text');

  // モーダルオープン時、または項目変更時にバックエンドからデータを取得
  useEffect(() => {
    let isMounted = true;
    const fetchRecords = async () => {
      setLoading(true);
      try {
        // バックエンドから該当項目の1日分の記録を取得
        const data = await getDailyObservations(patientId, targetDate, itemCode);
        if (isMounted) {
          setRecords(mapToModalRecords(data));
        }
      } catch (error) {
        console.error('履歴データの取得に失敗しました', error);
        if (isMounted) setRecords([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchRecords();

    return () => {
      isMounted = false;
    };
  }, [itemCode, patientId, targetDate]);

  const resetAddForm = () => {
    setNewComment('');
    setNewValue('');
    setNewTime(openedTime);
    setIsAdding(false);
  };

  // 新規記録の保存処理（未選択・空は保存せずスキップ）
  const handleAddRecord = async () => {
    const valueToSave = hasOptions ? newValue : newValue.trim();

    if (!valueToSave) {
      resetAddForm();
      return;
    }

    try {
      const payload = {
        itemCode,
        time: newTime,
        optionValue: valueToSave,
        comment: newComment,
      };

      // バックエンドへ保存リクエスト
      await saveDailyObservation(patientId, targetDate, payload);

      // 保存成功後、最新のデータを再取得してリストを更新
      const updatedData = await getDailyObservations(patientId, targetDate, itemCode);
      setRecords(mapToModalRecords(updatedData));

      // 親コンポーネント（オーバービュー画面）へ更新を通知
      await onSaved?.();

      resetAddForm();
    } catch (error) {
      alert('記録の保存に失敗しました');
    }
  };

  // 選択行の削除処理
  const handleDelete = async () => {
    if (!selectedRowId) {
      alert('削除する記録の行を選択してください。');
      return;
    }

    if (confirm('選択した時間の記録を削除しますか？')) {
      try {
        await deleteDailyObservation(patientId, selectedRowId);

        // 削除後のデータを再取得
        const updatedData = await getDailyObservations(patientId, targetDate, itemCode);
        setRecords(mapToModalRecords(updatedData));
        setSelectedRowId(null);

        // 親コンポーネント（オーバービュー画面）へ更新を通知
        await onSaved?.();
      } catch (error) {
        alert('削除に失敗しました');
      }
    }
  };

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
          width: '620px',
          height: '100vh',
          boxShadow: '-4px 0 20px rgba(0,0,0,0.15)',
          display: 'flex',
          flexDirection: 'column',
          padding: '20px',
          boxSizing: 'border-box',
        }}
      >
        {/* ヘッダー */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '2px solid #0070f3',
            paddingBottom: '10px',
            marginBottom: '16px',
          }}
        >
          <div>
            <span style={{ fontSize: '0.8rem', color: '#666', display: 'block' }}>
              {item.category}
            </span>
            <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#0070f3' }}>
              {item.name} {item.unit && `(${item.unit})`} — 詳細履歴 ({targetDate})
            </h3>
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

        {/* タイムライン表 */}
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
              <tr
                style={{
                  backgroundColor: '#f0f4f8',
                  borderBottom: '1px solid #ddd',
                  position: 'sticky',
                  top: 0,
                }}
              >
                <th style={{ padding: '10px', width: '75px' }}>時間</th>
                <th style={{ padding: '10px', width: '90px' }}>結果</th>
                <th style={{ padding: '10px' }}>コメント</th>
                <th style={{ padding: '10px', width: '130px' }}>記録者</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    style={{ textAlign: 'center', padding: '30px', color: '#666' }}
                  >
                    読み込み中...
                  </td>
                </tr>
              ) : records.length === 0 && !isAdding ? (
                <tr>
                  <td
                    colSpan={4}
                    style={{ textAlign: 'center', padding: '30px', color: '#888' }}
                  >
                    本日の記録はまだありません
                  </td>
                </tr>
              ) : (
                records.map((rec) => {
                  const isSelected = rec.id === selectedRowId;
                  return (
                    <tr
                      key={rec.id}
                      onClick={() => setSelectedRowId(isSelected ? null : rec.id)}
                      style={{
                        borderBottom: '1px solid #eee',
                        backgroundColor: isSelected ? '#e6f2ff' : '#fff',
                        cursor: 'pointer',
                      }}
                    >
                      <td style={{ padding: '10px', fontWeight: 'bold', color: '#333' }}>
                        {rec.time}
                      </td>
                      <td style={{ padding: '10px', fontWeight: 'bold', color: '#0070f3' }}>
                        {rec.value}
                      </td>
                      <td style={{ padding: '10px', color: '#444' }}>
                        {rec.comment || '-'}
                      </td>
                      <td style={{ padding: '10px', fontSize: '0.8rem', color: '#666' }}>
                        {rec.recordedBy}
                      </td>
                    </tr>
                  );
                })
              )}

              {/* 新規追加入力行 */}
              {isAdding && (
                <tr style={{ backgroundColor: '#fffbe6', borderTop: '2px solid #f5a623' }}>
                  <td style={{ padding: '8px' }}>
                    <input
                      type="time"
                      value={newTime}
                      onChange={(e) => setNewTime(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '4px',
                        border: '1px solid #ccc',
                        borderRadius: '4px',
                      }}
                    />
                  </td>
                  <td style={{ padding: '8px' }}>
                    {hasOptions ? (
                      <select
                        value={newValue}
                        onChange={(e) => setNewValue(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '5px',
                          border: '1px solid #ccc',
                          borderRadius: '4px',
                          fontWeight: 'bold',
                        }}
                      >
                        <option value="">未選択</option>
                        {resolvedOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        inputMode={resolvedInputType === 'number' ? 'decimal' : 'text'}
                        placeholder={resolvedInputType === 'number' ? '数値を入力' : '入力'}
                        value={newValue}
                        onChange={(e) => setNewValue(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '5px',
                          boxSizing: 'border-box',
                          border: '1px solid #ccc',
                          borderRadius: '4px',
                        }}
                      />
                    )}
                  </td>
                  <td style={{ padding: '8px' }}>
                    <input
                      type="text"
                      placeholder="コメントを入力..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '5px',
                        boxSizing: 'border-box',
                        border: '1px solid #ccc',
                        borderRadius: '4px',
                      }}
                    />
                  </td>
                  <td style={{ padding: '8px', textAlign: 'center' }}>
                    <button
                      type="button"
                      onClick={handleAddRecord}
                      style={{
                        padding: '5px 10px',
                        backgroundColor: '#28a745',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.8rem',
                        fontWeight: 'bold',
                      }}
                    >
                      確定
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* 操作ボタン群 */}
        <div
          style={{
            marginTop: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid #eee',
            paddingTop: '12px',
          }}
        >
          <span style={{ fontSize: '0.8rem', color: '#666' }}>
            {selectedRowId ? '※行を選択中' : '※行をクリックして選択'}
          </span>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setIsAdding(!isAdding)}
              style={{
                padding: '8px 16px',
                backgroundColor: '#e6f2ff',
                color: '#0070f3',
                border: '1px solid #0070f3',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              {isAdding ? '入力をやめる' : '記録を追加'}
            </button>

            <button
              type="button"
              onClick={handleDelete}
              style={{
                padding: '8px 16px',
                backgroundColor: selectedRowId ? '#fff0f0' : '#f5f5f5',
                color: selectedRowId ? '#d93025' : '#999',
                border: `1px solid ${selectedRowId ? '#d93025' : '#ddd'}`,
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              削除
            </button>

            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '8px 20px',
                backgroundColor: '#0070f3',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              OK
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}