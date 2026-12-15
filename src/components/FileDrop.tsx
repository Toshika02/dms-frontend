import { useRef, useState } from 'react';

interface Props { file?: File; onChange: (f?: File) => void }

export default function FileDrop({ file, onChange }: Props) {
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className={`dropzone ${drag ? 'drag' : ''}`} role="button" tabIndex={0}
         onClick={() => inputRef.current?.click()}
         onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
         onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
         onDragLeave={() => setDrag(false)}
         onDrop={(e) => { e.preventDefault(); setDrag(false); onChange(e.dataTransfer.files?.[0]); }}>
      <input ref={inputRef} type="file" hidden accept="application/pdf,image/*"
             onChange={(e) => onChange(e.target.files?.[0])} />
      {file ? (
        <>
          <i className="bi bi-file-earmark-check fs-1 text-success" />
          <div className="fw-semibold text-break">{file.name}</div>
          <small className="text-muted">{(file.size / 1024).toFixed(0)} KB · click to change</small>
        </>
      ) : (
        <>
          <i className="bi bi-cloud-arrow-up fs-1" />
          <div>Drag & drop a file or <span className="text-brand fw-semibold">browse</span></div>
          <small className="text-muted">PDF or image, max 10 MB</small>
        </>
      )}
    </div>
  );
}