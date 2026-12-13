export function extractVitalAlerts(responseData: unknown): string[] {
  if (!responseData || typeof responseData !== 'object') {
    return [];
  }

  const record = responseData as Record<string, unknown>;
  const rawAlerts = record.alerts;

  if (!Array.isArray(rawAlerts)) {
    return [];
  }

  return rawAlerts
    .map((item) => {
      if (typeof item === 'string') return item;
      if (item && typeof item === 'object' && 'message' in item) {
        return String((item as { message?: unknown }).message ?? '');
      }
      return '';
    })
    .filter((msg) => msg.trim().length > 0);
}