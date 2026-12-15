export const toApiDate = (iso?: string) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}-${m}-${y}`;
};
export const toIso = (d: Date) => d.toLocaleDateString('en-CA'); // YYYY-MM-DD, local time

export const toApiDateTime = (iso?: string, endOfDay = false) =>
  iso ? `${iso}T${endOfDay ? '23:59:59' : '00:00:00'}` : '';