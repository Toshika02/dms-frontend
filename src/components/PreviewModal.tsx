import { isImage, isPdf } from "../utils/files";
import type { DocumentItem } from "../schemas";

export default function PreviewModal({
  doc,
  onClose,
}: {
  doc: DocumentItem | null;
  onClose: () => void;
}) {
  if (!doc) return null;
  const url = doc.file_url ?? "";
  return (
    <div
      className="modal d-block"
      style={{ background: "rgba(0,0,0,.6)" }}
      onClick={onClose}
    >
      <div
        className="modal-dialog modal-xl modal-dialog-centered modal-fullscreen-md-down"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="modal-content"
          style={{ borderRadius: 16, overflow: "hidden" }}
        >
          <div className="modal-header">
            <h6 className="modal-title">
              {doc.minor_head} · {doc.document_date}
            </h6>
            <button
              className="btn-close"
              onClick={onClose}
              aria-label="Close"
            />
          </div>
          <div className="modal-body text-center" style={{ minHeight: "60vh" }}>
            {isImage(url) ? (
              <img
                src={url}
                alt="preview"
                className="img-fluid"
                style={{ maxHeight: "70vh" }}
              />
            ) : isPdf(url) ? (
              <iframe
                src={url}
                title="pdf preview"
                width="100%"
                height="600"
                style={{ border: 0 }}
              />
            ) : (
              <div className="alert alert-warning">
                Preview is not available for this file type. Please download it.
              </div>
            )}
          </div>
          <div className="empty-state">
            <i className="bi bi-file-earmark-x" />
            <p className="mt-2">
              Preview isn't available for this file type.
              <br />
              Please download it to view.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
