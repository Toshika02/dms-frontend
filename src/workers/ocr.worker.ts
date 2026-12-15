self.onmessage = async (e: MessageEvent<{ name: string; type: string }>) => {
  await new Promise((r) => setTimeout(r, 800)); // simulate processing
  const base = e.data.name.replace(/\.[^.]+$/, '').split(/[\s_-]+/).filter((w) => w.length > 2);
  const extra = e.data.type === 'application/pdf' ? ['pdf', 'document'] : ['image', 'scan'];
  (self as unknown as Worker).postMessage([...new Set([...base, ...extra])].slice(0, 5));
};