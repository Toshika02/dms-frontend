// src/components/ResultsList.tsx
import { useRef, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import type { DocumentItem } from "../schemas";
import PreviewModal from "./PreviewModal";
import { downloadFile, getExt, isImage, isPdf } from "../utils/files";

const iconFor = (url?: string | null) =>
  isPdf(url)
    ? "bi-file-earmark-pdf text-danger"
    : isImage(url)
      ? "bi-file-earmark-image text-primary"
      : "bi-file-earmark text-secondary";

export default function ResultsList({ docs }: { docs: DocumentItem[] }) {
  const parentRef = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<DocumentItem | null>(null);

  const v = useVirtualizer({
    count: docs.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 104,
    overscan: 6,
    measureElement: (el) => el.getBoundingClientRect().height,
  });

  return (
    <>
      <div ref={parentRef} className="results-scroll">
        <div style={{ height: v.getTotalSize(), position: "relative" }}>
          {v.getVirtualItems().map((vi) => {
            const d = docs[vi.index];
            return (
              <div
                key={d.row_id}
                data-index={vi.index}
                ref={v.measureElement}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  transform: `translateY(${vi.start}px)`,
                  paddingBottom: "0.75rem",
                }}
              >
                <div className={`doc-row ${d._optimistic ? "saving" : ""}`}>
                  <div className="d-flex gap-3 align-items-center doc-main">
                    <div className="doc-icon">
                      <i className={`bi ${iconFor(d.file_url)}`} />
                    </div>
                    <div className="doc-main">
                      <div className="fw-semibold text-truncate">
                        {d.major_head}{" "}
                        <i className="bi bi-chevron-right small text-muted" />{" "}
                        {d.minor_head}
                        {d._optimistic && (
                          <span className="badge bg-warning text-dark ms-2">
                            Saving…
                          </span>
                        )}
                      </div>
                      <div className="small text-muted">
                        <i className="bi bi-calendar3 me-1" />
                        {d.document_date}
                      </div>
                      {d.document_remarks && (
                        <div className="doc-remarks text-truncate">
                          {d.document_remarks}
                        </div>
                      )}
                      <div className="mt-1 d-flex flex-wrap gap-1">
                        {d.tags?.map((t) => (
                          <span key={t.tag_name} className="tag-chip">
                            {t.tag_name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="doc-actions">
                    <button
                      className="btn btn-sm btn-outline-primary me-md-2"
                      onClick={() => setPreview(d)}
                    >
                      <i className="bi bi-eye me-1" />
                      Preview
                    </button>
                    <button
                      className="btn btn-sm btn-primary"
                      disabled={!d.file_url}
                      onClick={() =>
                        downloadFile(
                          d.file_url!,
                          `${d.minor_head || 'document'}.${getExt(d.file_url!) || 'pdf'}`
                        )
                      }
                    >
                      <i className="bi bi-download me-1" />
                      Download
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <PreviewModal doc={preview} onClose={() => setPreview(null)} />
    </>
  );
}
