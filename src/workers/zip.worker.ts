import { zipSync } from 'fflate';

export interface ZipRequest { files: { name: string; url: string }[] }
export type Failure = { name: string; reason: string };
export type ZipMessage =
  | { type: 'progress'; done: number; total: number }
  | { type: 'done'; buffer: ArrayBuffer; failed: Failure[] }
  | { type: 'error'; message: string };

const post = (m: ZipMessage, transfer: Transferable[] = []) =>
  (self as unknown as Worker).postMessage(m, transfer);

const EXT: Record<string, string> = {
  'application/pdf': 'pdf', 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif',
};

self.onmessage = async (e: MessageEvent<ZipRequest>) => {
  const { files } = e.data;
  const out: Record<string, Uint8Array> = {};
  const failed: Failure[] = [];
  const used = new Set<string>();
  const queue = [...files];
  let done = 0;

  const unique = (name: string) => {
    let n = name, i = 1;
    while (used.has(n)) n = name.replace(/(\.[^.]*)?$/, `_${i++}$1`);
    used.add(n);
    return n;
  };

  // 5 downloads at a time
  await Promise.all(Array.from({ length: 5 }, async () => {
    while (queue.length) {
      const f = queue.shift()!;
      try {
        const res = await fetch(f.url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        let name = f.name;
        if (name.endsWith('.bin')) {                       // URL had no extension
          const ext = EXT[res.headers.get('content-type')?.split(';')[0] ?? ''];
          if (ext) name = name.replace(/\.bin$/, `.${ext}`);
        }
        out[unique(name)] = new Uint8Array(await res.arrayBuffer());
      } catch (err) {
        failed.push({ name: f.name, reason: err instanceof Error ? err.message : 'failed' });
      }
      post({ type: 'progress', done: ++done, total: files.length });
    }
  }));

  if (Object.keys(out).length === 0) {
    return post({
      type: 'error',
      message: `No files could be downloaded. First error: ${failed[0]?.reason ?? 'unknown'} (see browser Network tab; "Failed to fetch" usually means CORS).`,
    });
  }

  const zipped = zipSync(out, { level: 0 }); // PDFs/images are already compressed
  post({ type: 'done', buffer: zipped.buffer as ArrayBuffer, failed }, [zipped.buffer as ArrayBuffer]);
};