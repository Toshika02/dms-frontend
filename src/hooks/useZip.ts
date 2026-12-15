import { useState } from 'react';
import type { Failure, ZipMessage } from '../workers/zip.worker';
import { getExt, resolveFileUrl } from '../utils/files';
import type { DocumentItem } from '../schemas';

export function useZip() {
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [failed, setFailed] = useState<Failure[]>([]);

  const downloadZip = (docs: DocumentItem[]) =>
    new Promise<void>((resolve, reject) => {
      setFailed([]);
      const files = docs
        .filter((d) => !d._optimistic)
        .map((d) => ({ d, url: resolveFileUrl(d.file_url) }))
        .filter((x) => x.url)
        .map(({ d, url }) => ({
          name: `${d.row_id}_${d.minor_head ?? 'doc'}.${getExt(url) || 'bin'}`,
          url,
        }));

      if (!files.length) {
        return reject(new Error('These results have no file URL. Check the file field name in the search response.'));
      }

      const worker = new Worker(new URL('../workers/zip.worker.ts', import.meta.url), { type: 'module' });
      const cleanup = () => { worker.terminate(); setProgress(null); };

      worker.onmessage = (e: MessageEvent<ZipMessage>) => {
        const m = e.data;
        if (m.type === 'progress') return setProgress({ done: m.done, total: m.total });
        cleanup();
        if (m.type === 'error') return reject(new Error(m.message));
        setFailed(m.failed);
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([m.buffer], { type: 'application/zip' }));
        a.download = 'documents.zip';
        a.click();
        URL.revokeObjectURL(a.href);
        resolve();
      };
      worker.onerror = (ev) => { cleanup(); reject(new Error(ev.message || 'Worker crashed')); };
      worker.postMessage({ files });
    });

  return { downloadZip, progress, failed };
}