'use client';

import React, { useState, useEffect, useCallback } from 'react';
import VitalInputRow from './04_VitalInputRow';

export interface VitalRecordPayload {
  time: string;
  bodyTemperature: number | null;
  pulseRate: number | null;
  respiratoryRate: number | null;
  bloodPressureHigh: number | null;
  bloodPressureLow: number | null;
  spO2: number | null;
  comment?: string;
}

export interface VitalDetailRecord extends VitalRecordPayload {
  id: string;
  recordedBy?: string;
}

interface VitalDetailModalProps {
  onClose: () => void;
  patientId: number;
  targetDate: string;
  // 対象日のバイタル一覧を取得する関数（APIに合わせて接続）
  onFetchVitals?: (
    patientId: number,
    targetDate: string
  ) => Promise<VitalDetailRecord[]>;
  // 1件保存する関数
  onSaveVital: (
    patientId: number,
    targetDate: string,
    payload: VitalRecordPayload
  ) => Promise<void>;
  onSaved?: () => void | Promise<void>;
}

export const GRID_TEMPLATE =
  '92px repeat(6, minmax(68px, 1fr)) minmax(160px, 2fr)';

export const getCurrentTimeHHMM = () => {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
};

export const parseOptionalFloat = (val: string): number | null => {
  const trimmed = val.trim();
  if (trimmed === '') return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
};

export const parseOptionalInt = (val: string): number | null => {
  const trimmed = val.trim();
  if (trimmed === '') return null;
  const num = parseInt(trimmed, 10);
  return Number.isFinite(num) ? num : null;
};

const formatDisplayNum = (val: number | null | undefined) => {
  if (val === null || val === undefined) return '';
  return String(val);
};

export default function VitalDetailModal({
  onClose,
  patientId,
  targetDate,
  onFetchVitals,
  onSaveVital,
  onSaved,
}: VitalDetailModalProps) {
  const [records, setRecords] = useState<VitalDetailRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // 対象日のバイタル詳細データを取得
  const loadVitals = useCallback(async () => {
    if (!onFetchVitals) return;
    setLoading(true);
    try {
      const list = await onFetchVitals(patientId, targetDate);
      setRecords(Array.isArray(list) ? list : []);
    } catch (error) {
      console.error('バイタル詳細データの取得に失敗しました', error);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [patientId, targetDate, onFetchVitals]);

  useEffect(() => {
    loadVitals();
  }, [loadVitals]);

  const handleSavePayload = async (payload: VitalRecordPayload) => {
    setSubmitting(true);
    try {
      await onSaveVital(patientId, targetDate, payload);

      // 一覧を再取得するか、取得関数がない場合は手元の一覧へ追記して積み上げていく
      if (onFetchVitals) {
        await loadVitals();
      } else {
        setRecords((prev) => [
          ...prev,
          {
            ...payload,
            id: `${Date.now()}-${prev.length + 1}`,
          },
        ]);
      }

      await onSaved?.();
      // 入力行を閉じて破棄する（次の記録もまっさらな状態から開始できる）
      setIsAdding(false);
    } catch (error) {
      console.error('バイタル保存に失敗しました', error);
      alert('バイタル記録の保存に失敗しました');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.35)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1200,
      }}
    >
      <div
        style={{
          backgroundColor: '#fff',
          width: '92%',
          maxWidth: '960px',
          maxHeight: '85vh',
          borderRadius: '6px',
          padding: '20px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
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
          <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#0070f3' }}>
            🩺 バイタル個別入力 ({targetDate})
          </h3>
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
            flex: 1,
            overflowY: 'auto',
            border: '1px solid #ddd',
            borderRadius: '4px',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: GRID_TEMPLATE,
              gap: '8px',
              padding: '10px',
              backgroundColor: '#f0f4f8',
              borderBottom: '1px solid #ddd',
              fontSize: '0.78rem',
              fontWeight: 'bold',
              color: '#444',
              position: 'sticky',
              top: 0,
              zIndex: 1,
            }}
          >
            <div>時刻</div>
            <div>体温 (℃)</div>
            <div>脈拍 (/分)</div>
            <div>呼吸数 (/分)</div>
            <div>収縮期 (mmHg)</div>
            <div>拡張期 (mmHg)</div>
            <div>SpO2 (%)</div>
            <div>コメント</div>
          </div>

          {loading ? (
            <div
              style={{
                textAlign: 'center',
                padding: '28px',
                color: '#666',
                fontSize: '0.9rem',
              }}
            >
              読み込み中...
            </div>
          ) : records.length === 0 && !isAdding ? (
            <div
              style={{
                textAlign: 'center',
                padding: '28px',
                color: '#888',
                fontSize: '0.9rem',
              }}
            >
              この日のバイタル記録はまだありません。「＋ 記録」から追加できます。
            </div>
          ) : (
            records.map((rec, index) => (
              <div
                key={rec.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: GRID_TEMPLATE,
                  gap: '8px',
                  alignItems: 'center',
                  padding: '9px 10px',
                  borderBottom: '1px solid #eee',
                  backgroundColor: index % 2 === 0 ? '#fff' : '#fafbfd',
                  fontSize: '0.88rem',
                }}
              >
                <div style={{ fontWeight: 'bold', color: '#333' }}>{rec.time}</div>
                <div style={{ fontWeight: 'bold', color: '#0070f3' }}>
                  {formatDisplayNum(rec.bodyTemperature)}
                </div>
                <div>{formatDisplayNum(rec.pulseRate)}</div>
                <div>{formatDisplayNum(rec.respiratoryRate)}</div>
                <div>{formatDisplayNum(rec.bloodPressureHigh)}</div>
                <div>{formatDisplayNum(rec.bloodPressureLow)}</div>
                <div>{formatDisplayNum(rec.spO2)}</div>
                <div style={{ color: '#444', wordBreak: 'break-word' }}>
                  {rec.comment || ''}
                </div>
              </div>
            ))
          )}

          {isAdding && (
            <VitalInputRow
              submitting={submitting}
              onCancel={() => setIsAdding(false)}
              onSubmit={handleSavePayload}
            />
          )}
        </div>

        <div
          style={{
            marginTop: '14px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid #eee',
            paddingTop: '12px',
          }}
        >
          <button
            type="button"
            onClick={() => setIsAdding((prev) => !prev)}
            disabled={submitting}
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
            {isAdding ? '入力をやめる' : '＋ 記録'}
          </button>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            style={{
              padding: '8px 18px',
              backgroundColor: '#f5f5f5',
              color: '#333',
              border: '1px solid #ccc',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
}