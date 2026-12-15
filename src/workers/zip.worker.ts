import { zipSync } from 'fflate';

export interface ZipRequest { files: { name: string; url: string }[] }
export type ZipMessage =
  | { type: 'progress'; done: number; total: number }
  | { type: 'done'; buffer: ArrayBuffer; failed: string[] };

self.onmessage = async (e: MessageEvent<ZipRequest>) => {
  const { files } = e.data;
  const out: Record<string, Uint8Array> = {};
  const failed: string[] = [];
  const used = new Set<string>();
  let done = 0;

  const unique = (name: string) => {           // avoid overwriting same-named files
    let n = name, i = 1;
    while (used.has(n)) n = name.replace(/(\.[^.]*)?$/, `_${i++}$1`);
    used.add(n);
    return n;
  };

  for (const f of files) {
    try {
      const res = await fetch(f.url);
      if (!res.ok) throw new Error(String(res.status));
      out[unique(f.name)] = new Uint8Array(await res.arrayBuffer());
    } catch { failed.push(f.name); }
    (self as unknown as Worker).postMessage({ type: 'progress', done: ++done, total: files.length } satisfies ZipMessage);
  }

  const zipped = zipSync(out, { level: 0 }); // PDFs/images are already compressed, so store only (fast)
  (self as unknown as Worker).postMessage(
    { type: 'done', buffer: zipped.buffer, failed } satisfies ZipMessage,
    [zipped.buffer as ArrayBuffer]
  );
};