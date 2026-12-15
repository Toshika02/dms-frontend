export const getExt = (url = '') => url.split('?')[0].split('.').pop()?.toLowerCase() ?? '';
export const isImage = (url?: string | null) => ['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(getExt(url ?? ''));
export const isPdf = (url?: string | null) => getExt(url ?? '') === 'pdf';

export async function downloadFile(url: string, name: string) {
  const a = document.createElement("a");

  a.href = url;
  a.download = name;
  a.target = "_blank";
  a.rel = "noopener noreferrer";

  document.body.appendChild(a);
  a.click();
  a.remove();
}