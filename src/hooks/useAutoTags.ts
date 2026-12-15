import { useEffect, useState } from 'react';

export function useAutoTags(file?: File) {
  const [tags, setTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!file) { setTags([]); return; }
    setLoading(true);
    const worker = new Worker(new URL('../workers/ocr.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e: MessageEvent<string[]>) => { setTags(e.data); setLoading(false); worker.terminate(); };
    worker.onerror = () => { setLoading(false); worker.terminate(); };
    worker.postMessage({ name: file.name, type: file.type });
    return () => worker.terminate();
  }, [file]);

  return { tags, loading };
}