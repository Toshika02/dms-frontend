import { useState } from 'react';
import type { ZipMessage } from '../workers/zip.worker';
import { getExt } from '../utils/files';
import type { DocumentItem } from '../schemas';

export function useZip() {
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);

  const downloadZip = (docs: DocumentItem[]) =>
    new Promise<void>((resolve, reject) => {
      const files = docs.filter((d) => d.file_url && !d._optimistic).map((d) => ({
        name: `${d.row_id}_${d.minor_head ?? 'doc'}.${getExt(d.file_url!) || 'bin'}`,
        url: d.file_url!,
      }));
      const worker = new Worker(new URL('../workers/zip.worker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = (e: MessageEvent<ZipMessage>) => {
        if (e.data.type === 'progress') return setProgress(e.data);
        const blob = new Blob([e.data.buffer], { type: 'application/zip' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'documents.zip';
        a.click();
        URL.revokeObjectURL(a.href);
        worker.terminate();
        setProgress(null);
        resolve();
      };
      worker.onerror = (err) => { worker.terminate(); setProgress(null); reject(err); };
      worker.postMessage({ files });
    });

  return { downloadZip, progress };
}