const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || '';

export async function fetchOverviewSettings(patientId: number) {
  const res = await fetch(`${API_BASE_URL}/api/patients/${patientId}/overview/settings`);
  if (!res.ok) throw new Error('設定の取得に失敗しました');
  return res.json();
}

export async function saveOverviewSettings(patientId: number, settings: any) {
  const res = await fetch(`${API_BASE_URL}/api/patients/${patientId}/overview/settings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings),
  });
  if (!res.ok) throw new Error('設定の保存に失敗しました');
  return res.json();
}