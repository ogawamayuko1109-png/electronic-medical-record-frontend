'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import PatientHeader from './components/PatientHeader';
import SettingModal, { ObservationItem } from './components/01_SettingModal';
import BatchInputModal from './components/02_BatchInputModal';
import ObservationDetailModal from './components/03_ObservationDetailModal';
import VitalDetailModal, { VitalRecordPayload, VitalDetailRecord } from './components/04_VitalDetailModal';
import VitalChartRow, { DateEntry, VitalChartRecord } from './components/05_VitalChartRow';
import { DEFAULT_DISPLAY_DAYS, useFluidDayWidth } from './hooks/useFluidDayWidth';
import { getSingleDayBatchRecord } from './api/overview/vitalObservationApi';
import { extractVitalAlerts } from './api/overview/alertApi';
import { DISPLAY_GROUP_ORDER } from './components/01_SettingObservationMaster';

// 初期表示の固定項目
const INITIAL_FIXED_ITEMS: ObservationItem[] = [
  { id: 'fix_weight', group: '体重', category: '体重', name: '体重', unit: 'kg', inputType: 'number', isFixed: true },
  { id: 'fix_diet', group: '食事', category: '食事', name: '食種', unit: '', inputType: 'text', isFixed: true },
  { id: 'fix_urine', group: '排泄', category: '排泄', name: '尿回数', unit: '回', inputType: 'number', isFixed: true },
  { id: 'fix_stool', group: '排泄', category: '排泄', name: '便回数', unit: '回', inputType: 'number', isFixed: true },
  { id: 'fix_lab', group: '検査', category: '検査', name: '採血・XP等', unit: '', inputType: 'text', isFixed: true },
  { id: 'fix_sign', group: 'サイン', category: 'サイン', name: '記載者名', unit: '', inputType: 'text', isFixed: true },
];

const getGroupRank = (item: ObservationItem) => {
  const key = item.group ?? item.category;
  const index = DISPLAY_GROUP_ORDER.indexOf(key);
  return index === -1 ? DISPLAY_GROUP_ORDER.length : index;
};

const sortObservationItems = (items: ObservationItem[]) => {
  return [...items].sort((a, b) => {
    const diff = getGroupRank(a) - getGroupRank(b);
    if (diff !== 0) return diff;
    return 0;
  });
};

type ObservationRecordDto = {
  id?: number | string;
  patientId?: number;
  recordedAt?: string;
  itemCode?: string;
  optionValue?: string;
};

// ローカル日付から 'YYYY-MM-DD' を作るヘルパー
const formatLocalIsoDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// 表示用の 'MM/DD (曜)' を作るヘルパー
const formatShortDateLabel = (date: Date) => {
  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const weekday = weekdays[date.getDay()];
  return `${month}/${day} (${weekday})`;
};

const getLocalTodayIsoDate = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const getItemCode = (item: ObservationItem) =>
  (item as ObservationItem & { itemCode?: string }).itemCode ?? item.id;

export default function PatientOverviewPage() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [todayIso, setTodayIso] = useState<string>('');
  const [targetDate, setTargetDate] = useState<string>('');
  const [dateEntries, setDateEntries] = useState<DateEntry[]>([]);
  const [observations, setObservations] = useState<ObservationRecordDto[]>([]);
  const [vitals, setVitals] = useState<VitalChartRecord[]>([]);
  const [vitalAlerts, setVitalAlerts] = useState<string[]>([]);

  const tableWrapperRef = useRef<HTMLDivElement | null>(null);
  const dayWidth = useFluidDayWidth(tableWrapperRef, dateEntries.length || DEFAULT_DISPLAY_DAYS);

  const [activeItems, setActiveItems] = useState<ObservationItem[]>(INITIAL_FIXED_ITEMS);
  const [isSettingModalOpen, setIsSettingModalOpen] = useState(false);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState<{ x: number; y: number } | null>(null);

  // 個別詳細モーダル（観察項目）
  const [selectedItemForDetail, setSelectedItemForDetail] = useState<ObservationItem | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState<boolean>(false);

  // 個別詳細モーダル（バイタル）
  const [isVitalModalOpen, setIsVitalModalOpen] = useState<boolean>(false);

  const fetchOverviewSetting = useCallback(async (patientId = 1) => {
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
    if (!apiBaseUrl) {
      console.error('NEXT_PUBLIC_API_BASE_URL が未設定です');
      return;
    }

    try {
      const response = await fetch(`${apiBaseUrl}/api/patients/${patientId}/overview/setting`);
      if (response.status === 404) {
        return;
      }
      if (!response.ok) {
        throw new Error(`セット取得に失敗しました (status: ${response.status})`);
      }

      const text = await response.text();
      if (!text) return;

      const data = JSON.parse(text) as { itemsJson?: string };
      if (!data.itemsJson) return;

      const parsedItems = JSON.parse(data.itemsJson) as ObservationItem[];
      if (Array.isArray(parsedItems) && parsedItems.length > 0) {
        setActiveItems(sortObservationItems(parsedItems));
      }
    } catch (error) {
      console.error('セット取得エラー:', error);
    }
  }, []);

  const handleRegisterSet = async () => {
    if (activeItems.length === 0 || isRegistering) return;

    setIsRegistering(true);
    try {
      const payload = {
        patientId: 1,
        itemsJson: JSON.stringify(
          activeItems.map((item, index) => ({
            itemId: item.id,
            itemCode: getItemCode(item),
            group: item.group,
            category: item.category,
            name: item.name,
            sortOrder: index,
            isFixed: Boolean(item.isFixed),
          }))
        ),
      };
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

      if (!apiBaseUrl) {
        throw new Error('NEXT_PUBLIC_API_BASE_URL が未設定です');
      }

      const response = await fetch(`${apiBaseUrl}/api/patients/overview/setting`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('セット登録に失敗しました');
      }

      alert('セットを登録しました');
    } catch (error) {
      console.error(error);
      alert('セット登録中にエラーが発生しました');
    } finally {
      setIsRegistering(false);
    }
  };

  const refreshSingleDayRecord = useCallback(async (dateStr: string, patientId = 1) => {
    if (!dateStr) return;
    try {
      const data = await getSingleDayBatchRecord(patientId, dateStr);
      const nextDayObs: ObservationRecordDto[] = Array.isArray(data?.observations)
        ? data.observations
        : [];
      const nextDayVitals: VitalChartRecord[] = Array.isArray(data?.vitals)
        ? data.vitals
        : [];

      setObservations((prev) => {
        const filtered = prev.filter((obs) => !obs.recordedAt?.startsWith(dateStr));
        return [...filtered, ...nextDayObs];
      });
      setVitals((prev) => {
        const filtered = prev.filter((v) => !v.recordedAt?.startsWith(dateStr));
        return [...filtered, ...nextDayVitals];
      });
    } catch (error) {
      console.error('1日分の記録の再取得に失敗しました', error);
    }
  }, []);

  const refreshRangeRecord = useCallback(
    async (startDateStr: string, endDateStr: string, patientId = 1) => {
      if (!startDateStr || !endDateStr) return;
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
      if (!apiBaseUrl) return;

      try {
        const params = new URLSearchParams({
          startDate: startDateStr,
          endDate: endDateStr,
        });
        const response = await fetch(
          `${apiBaseUrl}/api/patients/${patientId}/records?${params.toString()}`
        );
        if (!response.ok) {
          throw new Error(`期間記録の取得に失敗しました (status: ${response.status})`);
        }

        const data = await response.json();
        const nextObs: ObservationRecordDto[] = Array.isArray(data?.observations)
          ? data.observations
          : [];
        const nextVitals: VitalChartRecord[] = Array.isArray(data?.vitals)
          ? data.vitals
          : [];

        setObservations(nextObs);
        setVitals(nextVitals);
      } catch (error) {
        console.error('期間記録の取得に失敗しました', error);
      }
    },
    []
  );

  useEffect(() => {
    const today = new Date();
    const todayIsoValue = formatLocalIsoDate(today);
    setTodayIso(todayIsoValue);
    setTargetDate(todayIsoValue);

    const entries = [-4, -3, -2, -1, 0, 1, 2].map((offset) => {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
      return {
        isoDate: formatLocalIsoDate(d),
        label: formatShortDateLabel(d),
      };
    });
    setDateEntries(entries);

    fetchOverviewSetting(1);
    if (entries.length > 0) {
      refreshRangeRecord(entries[0].isoDate, entries[entries.length - 1].isoDate, 1);
    }
  }, [fetchOverviewSetting, refreshRangeRecord]);

  // セルがクリックされたときのハンドラ
  const handleCellClick = (item: ObservationItem, clickedIsoDate?: string) => {
    if (clickedIsoDate) {
      setTargetDate(clickedIsoDate);
    }
    setSelectedItemForDetail(item);
    setIsDetailModalOpen(true);
  };

  const handleVitalDoubleClick = (clickedIsoDate: string) => {
    setTargetDate(clickedIsoDate);
    setIsVitalModalOpen(true);
  };

  const handleContextMenu = (e: React.MouseEvent, clickedIsoDate: string) => {
    e.preventDefault();
    setTargetDate(clickedIsoDate);
    setMenuPosition({ x: e.clientX, y: e.clientY });
  };

  const formatTimeHHMM = (recordedAt?: string) => {
    if (!recordedAt) return '--:--';
    const timePart = recordedAt.includes('T') ? recordedAt.split('T')[1] : recordedAt;
    return timePart.slice(0, 5);
  };

  const handleFetchVitals = useCallback(
    async (patientId: number, dateStr: string): Promise<VitalDetailRecord[]> => {
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
      if (!apiBaseUrl) {
        throw new Error('NEXT_PUBLIC_API_BASE_URL が未設定です');
      }

      const params = new URLSearchParams({ date: dateStr });
      const response = await fetch(
        `${apiBaseUrl}/api/patients/${patientId}/vitals?${params.toString()}`
      );
      if (!response.ok) {
        throw new Error(`バイタル一覧の取得に失敗しました (status: ${response.status})`);
      }

      type VitalApiDto = {
        id?: number | string;
        recordedAt?: string;
        time?: string;
        bodyTemperature?: number | null;
        pulseRate?: number | null;
        respiratoryRate?: number | null;
        bloodPressureHigh?: number | null;
        bloodPressureLow?: number | null;
        spO2?: number | null;
        comment?: string;
        recordedBy?: string;
      };

      const rawList = (await response.json()) as VitalApiDto[];
      if (!Array.isArray(rawList)) return [];

      // recordedAt（なければ time）の降順＝一番上が最新になるように並べる
      const sorted = [...rawList].sort((a, b) => {
        const keyA = a.recordedAt ?? a.time ?? '';
        const keyB = b.recordedAt ?? b.time ?? '';
        return keyB.localeCompare(keyA);
      });

      return sorted.map((item, idx) => ({
        id: item.id !== undefined ? String(item.id) : `vital-${dateStr}-${idx}`,
        time: item.time ? item.time.slice(0, 5) : formatTimeHHMM(item.recordedAt),
        bodyTemperature: item.bodyTemperature ?? null,
        pulseRate: item.pulseRate ?? null,
        respiratoryRate: item.respiratoryRate ?? null,
        bloodPressureHigh: item.bloodPressureHigh ?? null,
        bloodPressureLow: item.bloodPressureLow ?? null,
        spO2: item.spO2 ?? null,
        comment: item.comment ?? '',
        recordedBy: item.recordedBy,
      }));
    },
    []
  );

  // バイタル保存ハンドラ
  const handleSaveVital = async (
    patientId: number,
    dateStr: string,
    payload: VitalRecordPayload
  ) => {
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

    if (!apiBaseUrl) {
      throw new Error('NEXT_PUBLIC_API_BASE_URL が未設定です');
    }

    const rawTime = (payload as VitalRecordPayload & { time?: string }).time ?? '00:00:00';
    const normalizedTime = rawTime.length === 5 ? `${rawTime}:00` : rawTime;
    const recordedAt = dateStr.includes('T') ? dateStr : `${dateStr}T${normalizedTime}`;

    const response = await fetch(`${apiBaseUrl}/api/patients/${patientId}/vitals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        patientId,
        recordedAt,
        ...payload,
      }),
    });
    if (!response.ok) {
      throw new Error('Failed to save vital record');
    }

    const data = await response.json().catch(() => null);
    setVitalAlerts(extractVitalAlerts(data));
  };

  return (
    <div
      style={{ minHeight: '100vh', backgroundColor: '#fff', position: 'relative' }}
      onClick={() => menuPosition && setMenuPosition(null)}
    >
      <PatientHeader />

      <main style={{ padding: '16px' }}>
        {/* ドクターコールライン超過アラートバナー */}
        {vitalAlerts.length > 0 && (
          <div
            role="alert"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              padding: '12px 16px',
              marginBottom: '12px',
              backgroundColor: '#fef2f2',
              border: '1px solid #f87171',
              borderLeft: '6px solid #dc2626',
              borderRadius: '4px',
              color: '#991b1b',
              fontWeight: 'bold',
            }}
          >
            <div>
              {vitalAlerts.map((msg, idx) => (
                <div key={idx}>⚠ {msg}</div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setVitalAlerts([])}
              style={{
                background: 'transparent',
                border: '1px solid #f87171',
                color: '#991b1b',
                borderRadius: '4px',
                padding: '2px 8px',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontWeight: 'bold',
              }}
            >
              閉じる
            </button>
          </div>
        )}

        {/* 操作ボタン */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginBottom: '12px' }}>
          <button
            type="button"
            onClick={() => setIsSettingModalOpen(true)}
            style={{
              padding: '6px 14px',
              backgroundColor: '#fff',
              border: '1px solid #0070f3',
              color: '#0070f3',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            セット編集
          </button>

          <button
            type="button"
            onClick={handleRegisterSet}
            disabled={isRegistering}
            style={{
              padding: '6px 14px',
              backgroundColor: isRegistering ? '#9bbcf2' : '#0070f3',
              border: 'none',
              color: '#fff',
              borderRadius: '4px',
              cursor: isRegistering ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
            }}
          >
            {isRegistering ? '登録中...' : 'セット登録'}
          </button>
        </div>

        {/* 日付ヘッダー・バイタル折れ線グラフ・観察項目を統合した表 */}
        <div
          ref={tableWrapperRef}
          style={{ overflowX: 'auto', border: '1px solid #ccc', borderRadius: '4px' }}
        >
          <table
            style={{
              width: 'max-content',
              minWidth: '100%',
              borderCollapse: 'collapse',
              textAlign: 'left',
              fontSize: '0.9rem',
            }}
          >
            <thead>
              <tr style={{ backgroundColor: '#f0f4f8', borderBottom: '2px solid #ccc' }}>
                <th style={{ padding: '8px 12px', borderRight: '1px solid #ddd', width: '120px' }}>
                  大分類グループ
                </th>
                <th style={{ padding: '8px 12px', borderRight: '1px solid #ddd', width: '180px' }}>
                  観察項目
                </th>
                {dateEntries.map((entry, idx) => {
                  const isToday = entry.isoDate === todayIso;
                  return (
                    <th
                      key={entry.isoDate}
                      onContextMenu={(e) => handleContextMenu(e, entry.isoDate)}
                      style={{
                        padding: '8px 12px',
                        borderRight: idx !== dateEntries.length - 1 ? '1px solid #ddd' : 'none',
                        width: `${dayWidth}px`,
                        minWidth: `${dayWidth}px`,
                        cursor: 'context-menu',
                        backgroundColor: isToday ? '#fffde7' : '#f0f4f8',
                      }}
                      title="右クリックで一括入力"
                    >
                      {entry.label}{' '}
                      <span style={{ fontSize: '0.7rem', color: '#888' }}>(右クリック)</span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {/* 日付ヘッダー直下・観察項目（体重など）の上に配置するバイタル行 */}
              <VitalChartRow
                dateEntries={dateEntries}
                vitals={vitals}
                dayWidth={dayWidth}
                todayIso={todayIso}
                rowHeight={160}
                onDoubleClickDate={handleVitalDoubleClick}
              />

              {/* 観察項目行（体重・食種・尿回数・便回数など） */}
              {activeItems.map((item, index) => {
                const code = getItemCode(item);
                return (
                  <tr
                    key={item.id ? `${item.id}-${index}` : `${code ?? 'item'}-${index}`}
                    style={{ borderBottom: '1px solid #eee' }}
                  >
                    <td
                      style={{
                        padding: '8px 12px',
                        borderRight: '1px solid #ddd',
                        fontWeight: 'bold',
                        backgroundColor: '#f9f9f9',
                      }}
                    >
                      {item.group}
                    </td>
                    <td style={{ padding: '8px 12px', borderRight: '1px solid #ddd' }}>
                      {item.name}{' '}
                      {item.unit && (
                        <span style={{ color: '#666', fontSize: '0.8rem' }}>({item.unit})</span>
                      )}
                    </td>

                    {dateEntries.map((entry, valIdx) => {
                      const isToday = entry.isoDate === todayIso;
                      const baseBgColor = isToday ? '#fffde7' : '#fff';

                      const isInOut =
                        item.group === 'IN-OUT' ||
                        item.category === 'IN-OUT' ||
                        item.category === 'IN' ||
                        item.category === 'OUT' ||
                        /^io_(in|out)_/i.test(code);

                      const dayMatchedList = observations.filter(
                        (obs) => obs.itemCode === code && obs.recordedAt?.startsWith(entry.isoDate)
                      );

                      const inOutSum = dayMatchedList.reduce((acc, obs) => {
                        const numMatch = String(obs.optionValue ?? '').match(/-?\d+(\.\d+)?/);
                        if (!numMatch) return acc;
                        const num = Number(numMatch[0]);
                        return Number.isFinite(num) ? acc + num : acc;
                      }, 0);

                      const hasInOutValues = dayMatchedList.some((obs) => {
                        const numMatch = String(obs.optionValue ?? '').match(/-?\d+(\.\d+)?/);
                        return numMatch !== null && Number.isFinite(Number(numMatch[0]));
                      });

                      const matched = dayMatchedList[0];
                      const isDiet = item.id === 'fix_diet' || item.name === '食種';
                      const isLab = item.id === 'fix_lab' || item.name === '採血・XP等';

                      const cellValue = isInOut
                        ? hasInOutValues
                          ? String(inOutSum)
                          : '-'
                        : isDiet
                          ? matched?.optionValue || '常食1'
                          : isLab
                            ? matched?.optionValue || ' '
                            : matched?.optionValue || '-';

                      return (
                        <td
                          key={entry.isoDate}
                          onClick={() => handleCellClick(item, entry.isoDate)}
                          style={{
                            padding: '8px 12px',
                            borderRight: valIdx !== dateEntries.length - 1 ? '1px solid #ddd' : 'none',
                            width: `${dayWidth}px`,
                            minWidth: `${dayWidth}px`,
                            cursor: 'pointer',
                            backgroundColor: baseBgColor,
                            transition: 'background 0.15s',
                          }}
                          title="クリックして詳細・個別記録を開く"
                        >
                          {cellValue}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </main>

      {/* 右クリックメニュー */}
      {menuPosition && (
        <div
          style={{
            position: 'absolute',
            top: menuPosition.y,
            left: menuPosition.x,
            backgroundColor: '#fff',
            border: '1px solid #ccc',
            borderRadius: '4px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: 1100,
            padding: '4px 0',
          }}
        >
          <div
            onClick={() => {
              setIsBatchModalOpen(true);
              setMenuPosition(null);
            }}
            style={{
              padding: '8px 16px',
              fontSize: '0.9rem',
              cursor: 'pointer',
              color: '#0070f3',
              fontWeight: 'bold',
            }}
          >
            一括入力を開く
          </div>
        </div>
      )}

      {/* モーダル群 */}
      {isSettingModalOpen && (
        <SettingModal
          onClose={() => setIsSettingModalOpen(false)}
          currentActiveItems={activeItems}
          onSave={(nextItems) => setActiveItems(sortObservationItems(nextItems))}
        />
      )}

      {isBatchModalOpen && targetDate && (
        <BatchInputModal
          onClose={() => {
            setIsBatchModalOpen(false);
            refreshSingleDayRecord(targetDate, 1);
          }}
          activeItems={activeItems}
          targetDate={targetDate}
        />
      )}

      {isDetailModalOpen && selectedItemForDetail && (
        <ObservationDetailModal
          onClose={() => setIsDetailModalOpen(false)}
          item={selectedItemForDetail}
          patientId={1}
          targetDate={targetDate}
          onSaved={() => refreshSingleDayRecord(targetDate, 1)}
        />
      )}

      {isVitalModalOpen && (
        <VitalDetailModal
          onClose={() => setIsVitalModalOpen(false)}
          patientId={1}
          targetDate={targetDate}
          onFetchVitals={handleFetchVitals}
          onSaveVital={handleSaveVital}
          onSaved={() => refreshSingleDayRecord(targetDate, 1)}
        />
      )}
    </div>
  );
}