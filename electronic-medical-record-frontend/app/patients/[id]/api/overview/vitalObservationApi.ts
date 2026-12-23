const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || '';

export async function saveBatchVitalAndObservation(
  patientId: number,
  date: string,
  inputs: Record<string, { value: string; comment: string; itemName?: string }>,
  vitals?: {
    bodyTemperature?: number | null;
    pulseRate?: number | null;
    respiratoryRate?: number | null;
    bloodPressureHigh?: number | null;
    bloodPressureLow?: number | null;
    spO2?: number | null;
  },
  time = '00:00:00'
) {
  const normalizedTime = time.length === 5 ? `${time}:00` : time;
  const recordedAt = date.includes('T') ? date : `${date}T${normalizedTime}`;

  const observationItems = Object.entries(inputs).map(([itemCode, item]) => ({
    itemCode,
    optionValue: item.comment ? `${item.value} (${item.comment})` : item.value,
  }));
  const res = await fetch(`${API_BASE_URL}/api/patients/${patientId}/records`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      patientId,
      recordedAt,
      bodyTemperature: vitals?.bodyTemperature ?? null,
      pulseRate: vitals?.pulseRate ?? null,
      respiratoryRate: vitals?.respiratoryRate ?? null,
      bloodPressureHigh: vitals?.bloodPressureHigh ?? null,
      bloodPressureLow: vitals?.bloodPressureLow ?? null,
      spO2: vitals?.spO2 ?? null,
      observationItems,
    }),
  });

  // ↓ ここに入れる（既存の `if (!res.ok) throw new Error(...)` を置き換える）
  if (!res.ok) {
    const errorBody = await res.text().catch(() => '');
    console.error('一括保存レスポンスエラー:', {
      status: res.status,
      statusText: res.statusText,
      body: errorBody,
    });
    throw new Error(`一括記録の保存に失敗しました (status: ${res.status})`);
  }
  return res.json();
}

// 1. 指定した項目・日の1日分の時系列記録を取得
export async function getDailyObservations(patientId: number, targetDate: string, itemCode: string) {
  const res = await fetch(`${API_BASE_URL}/api/patients/${patientId}/observations?date=${targetDate}&itemCode=${itemCode}`);
  if (!res.ok) {
     return []; 
  }
   return res.json();    
}

// 2. 個別の新規記録を保存
export async function saveDailyObservation(
  patientId: number, 
  targetDate: string, 
  payload: { itemCode: string; time: string; optionValue: string; comment?: string; }
) {
  const normalizedTime = payload.time.length === 5 ? `${payload.time}:00` : payload.time;
  const recordedAt = targetDate.includes('T') ? targetDate : `${targetDate}T${normalizedTime}`;
  const mergedValue = payload.comment
    ? `${payload.optionValue} (${payload.comment})`
    : payload.optionValue;

  const res = await fetch(`${API_BASE_URL}/api/patients/${patientId}/observations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      recordedAt,
      itemCode: payload.itemCode,
      optionValue: mergedValue, 
    }),
  });
  if (!res.ok) throw new Error('個別記録の保存に失敗しました');

  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

// 3. 個別の記録を削除
export async function deleteDailyObservation(
  patientId: number,
  recordId: string | number
) {
  const res = await fetch(`${API_BASE_URL}/api/patients/${patientId}/observations/${recordId}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('個別記録の削除に失敗しました');
  return true;
}


// 4. 対象日1日分のバッチ記録を取得（startDate / endDate に同じ日を指定）
export async function getSingleDayBatchRecord(
  patientId: number,
  targetDate: string
) {
  const params = new URLSearchParams({
    startDate: targetDate,
    endDate: targetDate,
  });

  const res = await fetch(
    `${API_BASE_URL}/api/patients/${patientId}/records?${params.toString()}`
  );
  if (!res.ok) {
    throw new Error('対象日の記録取得に失敗しました');
  }

  const text = await res.text();
  return text ? JSON.parse(text) : null;
}