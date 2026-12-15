import { useState } from "react";
import SearchForm from "../components/SearchForm";
import ResultsList from "../components/ResultsList";
import { useSearch } from "../hooks/useDocuments";
import { useZip } from "../hooks/useZip";
import type { SearchFilters } from "../schemas";
import { errMsg } from "../utils/errors";
import NLSearchBar from "../components/NLSearchBar";

const initial: SearchFilters = {
  major_head: "",
  minor_head: "",
  from_date: "",
  to_date: "",
  tags: [],
};

export default function SearchPage() {
  const [filters, setFilters] = useState<SearchFilters>(initial);
  const { data, isLoading } = useSearch(filters);

  const { downloadZip, progress, failed } = useZip();
  const [zipError, setZipError] = useState("");

  const handleZip = async () => {
    setZipError("");
    try {
      await downloadZip(data!.data);
    } catch (e) {
      setZipError(errMsg(e));
    }
  };

  console.log("SearchPage data:", data);
  return (
    <>
      <h1 className="page-title">Search documents</h1>
      <p className="page-sub">Filter by category, tags and date range.</p>

      <NLSearchBar onSearch={setFilters} />
      <SearchForm onSearch={setFilters} />

      {/*data?.fromCache && (
        <div className="alert alert-warning py-2 small">
          <i className="bi bi-wifi-off me-1" />
          Showing cached results from{" "}
          {new Date(data.cachedAt!).toLocaleString()}.
        </div>
      )*/}

      <div className="surface p-0">
        <div className="d-flex flex-wrap gap-2 justify-content-between align-items-center p-3 border-bottom">
          <span className="fw-semibold">
            {data?.total ?? 0}{" "}
            <span className="text-muted fw-normal">documents</span>
          </span>
          <button
            className="btn btn-dark btn-sm"
            disabled={!data?.data.length || !!progress}
            onClick={() => downloadZip(data!.data)}
          >
            {progress ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" />
                Zipping {progress.done}/{progress.total}
              </>
            ) : (
              <>
                <i className="bi bi-file-earmark-zip me-2" />
                Download all (ZIP)
              </>
            )}
          </button>
        </div>

        <div className="px-3 pb-3">
          {isLoading &&
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="skeleton" />
            ))}
          {/*isError && (
            <div className="alert alert-danger mt-3">
              Could not load documents: {errMsg(error)}
            </div>
          )*/}
          {data && data.data.length === 0 && (
            <div className="empty-state">
              <i className="bi bi-inbox" />
              <p className="mt-2 mb-0">
                No documents found. Try different filters.
              </p>
            </div>
          )}
          {data && data.data.length > 0 && <ResultsList docs={data.data} />}
        </div>
        {zipError && (
          <div className="alert alert-danger py-2 small">{zipError}</div>
        )}
        {failed.length > 0 && (
          <div className="alert alert-warning py-2 small">
            {failed.length} file(s) could not be added:{" "}
            {failed
              .slice(0, 3)
              .map((f) => `${f.name} (${f.reason})`)
              .join(", ")}
          </div>
        )}
      </div>
    </>
  );
}
