'use client';

import React, { useState } from 'react';

export type DateEntry = {
  isoDate: string;
  label: string;
};

export type VitalChartRecord = {
  recordedAt?: string;
  bodyTemperature?: number | null;
  pulseRate?: number | null;
  respiratoryRate?: number | null;
  bloodPressureHigh?: number | null;
  bloodPressureLow?: number | null;
  spO2?: number | null;
};

export type VitalMetricKey =
  | 'bodyTemperature'
  | 'pulseRate'
  | 'respiratoryRate'
  | 'bloodPressureHigh'
  | 'bloodPressureLow'
  | 'spO2';

type VitalMetricConfig = {
  key: VitalMetricKey;
  label: string;
  unit: string;
  min: number;
  max: number;
  color: string;
  dashed?: boolean;
};

const VITAL_METRICS: VitalMetricConfig[] = [
  { key: 'bodyTemperature', label: '体温', unit: '℃', min: 35, max: 40, color: '#e53935' },
  { key: 'pulseRate', label: '脈拍', unit: 'bpm', min: 40, max: 180, color: '#0070f3' },
  { key: 'respiratoryRate', label: '呼吸数', unit: '回/分', min: 5, max: 40, color: '#00897b' },
  {
    key: 'bloodPressureHigh',
    label: '収縮期血圧',
    unit: 'mmHg',
    min: 60,
    max: 240,
    color: '#6a1b9a',
  },
  {
    key: 'bloodPressureLow',
    label: '拡張期血圧',
    unit: 'mmHg',
    min: 30,
    max: 140,
    color: '#8e24aa',
    dashed: true,
  },
  { key: 'spO2', label: 'SpO2', unit: '%', min: 70, max: 100, color: '#ef6c00' },
];

type VitalChartRowProps = {
  dateEntries: DateEntry[];
  vitals: VitalChartRecord[];
  dayWidth: number;
  todayIso: string;
  rowHeight?: number;
  onDoubleClickDate: (isoDate: string) => void;
};

const getLocalTodayIsoDate = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const MINUTES_PER_DAY = 24 * 60;

const parseMinutesFromRecordedAt = (recordedAt?: string): number | null => {
  if (!recordedAt) return null;
  const timePart = recordedAt.includes('T') ? recordedAt.split('T')[1] : recordedAt;
  const match = timePart.match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;

  const total = hours * 60 + minutes;
  return Math.max(0, Math.min(MINUTES_PER_DAY, total));
};

const buildMetricPoints = (
  metric: VitalMetricConfig,
  dateEntries: DateEntry[],
  vitals: VitalChartRecord[],
  dayWidth: number,
  rowHeight: number
) => {
  const topPadding = 22;
  const bottomPadding = 22;
  const plotHeight = Math.max(20, rowHeight - topPadding - bottomPadding);

  return dateEntries.flatMap((entry, idx) => {
    const dayVitals = vitals
      .filter((v) => v.recordedAt?.startsWith(entry.isoDate))
      .map((v, recordIdx) => ({
        record: v,
        minutes: parseMinutesFromRecordedAt(v.recordedAt) ?? MINUTES_PER_DAY / 2,
        recordIdx,
      }))
      // 0時→24時の時系列順（同じ時刻なら取得順）に並べる
      .sort((a, b) => a.minutes - b.minutes || a.recordIdx - b.recordIdx);

    return dayVitals.flatMap(({ record, minutes, recordIdx }) => {
      const rawValue = record[metric.key];
      if (typeof rawValue !== 'number' || !Number.isFinite(rawValue)) return [];

      const ratioY = Math.min(
        1,
        Math.max(0, (rawValue - metric.min) / (metric.max - metric.min))
      );
      const timeRatioX = minutes / MINUTES_PER_DAY;
      const x = idx * dayWidth + timeRatioX * dayWidth;
      const y = topPadding + (1 - ratioY) * plotHeight;

      return [
        {
          x,
          y,
          value: rawValue,
          isoDate: entry.isoDate,
          recordedAt: record.recordedAt ?? '',
          key: `${entry.isoDate}-${record.recordedAt ?? recordIdx}-${metric.key}`,
        },
      ];
    });
  });
};

export default function VitalChartRow({
  dateEntries,
  vitals,
  dayWidth,
  todayIso,
  rowHeight = 160,
  onDoubleClickDate,
}: VitalChartRowProps) {
  const [visibleKeys, setVisibleKeys] = useState<Record<VitalMetricKey, boolean>>({
    bodyTemperature: true,
    pulseRate: true,
    respiratoryRate: true,
    bloodPressureHigh: true,
    bloodPressureLow: true,
    spO2: true,
  });

  const toggleMetric = (key: VitalMetricKey) => {
    setVisibleKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const svgWidth = Math.max(dateEntries.length * dayWidth, dayWidth);
  const activeMetrics = VITAL_METRICS.filter((m) => visibleKeys[m.key]);

  return (
    <tr style={{ borderBottom: '2px solid #bbb', backgroundColor: '#fcfdff' }}>
      <td
        style={{
          padding: '8px 12px',
          borderRight: '1px solid #ddd',
          fontWeight: 'bold',
          backgroundColor: '#f4f7fb',
          verticalAlign: 'top',
        }}
      >
        バイタル
      </td>
      <td
        style={{
          padding: '8px 12px',
          borderRight: '1px solid #ddd',
          verticalAlign: 'top',
        }}
      >
        <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
          バイタル折れ線（6項目）
        </div>
        <div style={{ fontSize: '0.75rem', color: '#666', marginBottom: '6px' }}>
          各日ダブルクリックで入力
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {VITAL_METRICS.map((metric) => {
            const active = visibleKeys[metric.key];
            return (
              <button
                key={metric.key}
                type="button"
                onClick={() => toggleMetric(metric.key)}
                style={{
                  fontSize: '0.7rem',
                  padding: '2px 6px',
                  borderRadius: '3px',
                  border: `1px solid ${metric.color}`,
                  backgroundColor: active ? metric.color : '#fff',
                  color: active ? '#fff' : metric.color,
                  cursor: 'pointer',
                }}
              >
                {metric.label}
              </button>
            );
          })}
        </div>
      </td>
      <td
        colSpan={Math.max(dateEntries.length, 1)}
        style={{ padding: 0, position: 'relative', height: `${rowHeight}px` }}
      >
        <div style={{ position: 'absolute', inset: 0, display: 'flex', zIndex: 2 }}>
          {dateEntries.map((entry, idx) => {
            const isToday = entry.isoDate === todayIso;
            return (
              <div
                key={entry.isoDate}
                onDoubleClick={() => onDoubleClickDate(entry.isoDate)}
                title={`${entry.label} のバイタルをダブルクリックで入力`}
                style={{
                  width: `${dayWidth}px`,
                  minWidth: `${dayWidth}px`,
                  height: '100%',
                  borderRight: idx !== dateEntries.length - 1 ? '1px solid #ddd' : 'none',
                  boxSizing: 'border-box',
                  cursor: 'pointer',
                  backgroundColor: isToday ? 'rgba(255, 253, 231, 0.55)' : 'transparent',
                }}
              />
            );
          })}
        </div>

        <svg
          width={svgWidth}
          height={rowHeight}
          style={{
            display: 'block',
            pointerEvents: 'none',
            position: 'relative',
            zIndex: 1,
          }}
        >
          {activeMetrics.map((metric) => {
            const points = buildMetricPoints(
              metric,
              dateEntries,
              vitals,
              dayWidth,
              rowHeight
            );
            const polylineAttr = points.map((pt) => `${pt.x},${pt.y}`).join(' ');

            return (
              <g key={metric.key}>
                {points.length >= 2 && (
                  <polyline
                    fill="none"
                    stroke={metric.color}
                    strokeWidth="2"
                    strokeDasharray={metric.dashed ? '4 3' : undefined}
                    points={polylineAttr}
                  />
                )}
                {points.map((pt) => (
                  <g key={pt.key}>
                    <circle cx={pt.x} cy={pt.y} r="3.5" fill={metric.color} />
                    <text
                      x={pt.x}
                      y={pt.y - 6}
                      textAnchor="middle"
                      fontSize="10"
                      fill={metric.color}
                    >
                      {pt.value}
                    </text>
                  </g>
                ))}
              </g>
            );
          })}
        </svg>
      </td>
    </tr>
  );
}