export const getExt = (url = '') => url.split('?')[0].split('.').pop()?.toLowerCase() ?? '';
export const isImage = (url?: string | null) => ['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(getExt(url ?? ''));
export const isPdf = (url?: string | null) => getExt(url ?? '') === 'pdf';


const S3_ORIGIN = 'https://allsoft-consulting.s3.ap-south-1.amazonaws.com';
const FILE_BASE = import.meta.env.VITE_FILE_BASE || window.location.origin;

/** URL to use when the app must READ the bytes (download, ZIP). */
export const resolveFileUrl = (u?: string | null) => {
  if (!u) return '';
  if (u.startsWith(S3_ORIGIN)) return '/files' + u.slice(S3_ORIGIN.length); // same-origin proxy
  if (/^(https?:|blob:|data:)/i.test(u)) return u;
  return new URL(u, FILE_BASE).href;
};

export async function downloadFile(url: string, name: string) {
  try {
    const res = await fetch(resolveFileUrl(url));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(await res.blob());
    a.download = name || 'Document';
    a.click();
    URL.revokeObjectURL(a.href);
  } catch {
    window.open(url, '_blank', 'noopener');   // fallback: let the browser handle the original link
  }
}