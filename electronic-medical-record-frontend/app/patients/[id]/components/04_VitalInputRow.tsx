'use client';

import React, { useState } from 'react';
import {
  VitalRecordPayload,
  GRID_TEMPLATE,
  getCurrentTimeHHMM,
  parseOptionalFloat,
  parseOptionalInt,
} from './04_VitalDetailModal';

interface VitalInputRowProps {
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (payload: VitalRecordPayload) => Promise<void>;
}

// 「＋ 記録」を押したときだけマウントされ、閉じたり登録したりすると破棄される入力行
export default function VitalInputRow({
  submitting,
  onCancel,
  onSubmit,
}: VitalInputRowProps) {
  const [time, setTime] = useState<string>(() => getCurrentTimeHHMM());
  const [bodyTemperature, setBodyTemperature] = useState<string>('');
  const [pulseRate, setPulseRate] = useState<string>('');
  const [respiratoryRate, setRespiratoryRate] = useState<string>('');
  const [bloodPressureHigh, setBloodPressureHigh] = useState<string>('');
  const [bloodPressureLow, setBloodPressureLow] = useState<string>('');
  const [spO2, setSpO2] = useState<string>('');
  const [comment, setComment] = useState<string>('');

  const handleSave = async () => {
    const trimmedComment = comment.trim();
    const payload: VitalRecordPayload = {
      time,
      bodyTemperature: parseOptionalFloat(bodyTemperature),
      pulseRate: parseOptionalInt(pulseRate),
      respiratoryRate: parseOptionalInt(respiratoryRate),
      bloodPressureHigh: parseOptionalInt(bloodPressureHigh),
      bloodPressureLow: parseOptionalInt(bloodPressureLow),
      spO2: parseOptionalInt(spO2),
      comment: trimmedComment || undefined,
    };

    const hasAnyValue =
      payload.bodyTemperature !== null ||
      payload.pulseRate !== null ||
      payload.respiratoryRate !== null ||
      payload.bloodPressureHigh !== null ||
      payload.bloodPressureLow !== null ||
      payload.spO2 !== null ||
      trimmedComment !== '';

    if (!hasAnyValue) {
      alert('少なくとも1項目を入力してください。');
      return;
    }

    await onSubmit(payload);
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '5px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    boxSizing: 'border-box',
  };

  return (
    <div
      style={{
        padding: '10px',
        backgroundColor: '#fffbe6',
        borderTop: '2px solid #f5a623',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: GRID_TEMPLATE,
          gap: '8px',
          alignItems: 'center',
        }}
      >
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          style={inputStyle}
        />
        <input
          type="number"
          step="0.1"
          value={bodyTemperature}
          onChange={(e) => setBodyTemperature(e.target.value)}
          style={inputStyle}
        />
        <input
          type="number"
          step="1"
          value={pulseRate}
          onChange={(e) => setPulseRate(e.target.value)}
          style={inputStyle}
        />
        <input
          type="number"
          step="1"
          value={respiratoryRate}
          onChange={(e) => setRespiratoryRate(e.target.value)}
          style={inputStyle}
        />
        <input
          type="number"
          step="1"
          value={bloodPressureHigh}
          onChange={(e) => setBloodPressureHigh(e.target.value)}
          style={inputStyle}
        />
        <input
          type="number"
          step="1"
          value={bloodPressureLow}
          onChange={(e) => setBloodPressureLow(e.target.value)}
          style={inputStyle}
        />
        <input
          type="number"
          step="1"
          value={spO2}
          onChange={(e) => setSpO2(e.target.value)}
          style={inputStyle}
        />
        <input
          type="text"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          style={inputStyle}
        />
      </div>

      <div
        style={{
          marginTop: '8px',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '8px',
        }}
      >
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          style={{
            padding: '5px 12px',
            backgroundColor: '#fff',
            color: '#555',
            border: '1px solid #ccc',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '0.82rem',
          }}
        >
          キャンセル
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={submitting}
          style={{
            padding: '5px 16px',
            backgroundColor: '#28a745',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '0.82rem',
            fontWeight: 'bold',
          }}
        >
          {submitting ? '保存中...' : '登録'}
        </button>
      </div>
    </div>
  );
}