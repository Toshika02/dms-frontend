import { useState } from "react";
import { MAJOR_HEADS, MINOR_HEADS, type MajorHead } from "../utils/constants";
import TagInput from "./TagInput";
import type { SearchFilters } from "../schemas";

export default function SearchForm({
  onSearch,
}: {
  onSearch: (f: SearchFilters) => void;
}) {
  const empty: SearchFilters = {
    major_head: "",
    minor_head: "",
    from_date: "",
    to_date: "",
    tags: [],
  };
  const [f, setF] = useState<SearchFilters>(empty);
  const minors = f.major_head ? MINOR_HEADS[f.major_head as MajorHead] : [];

  return (
    <form
      className="surface mb-3"
      onSubmit={(e) => {
        e.preventDefault();
        onSearch({
          ...f,
          tags: f.tags.filter((t) => t.tag_name.trim() !== ""), // drop empty tags
        });
      }}
    >
      <div className="row g-2 align-items-end">
        <div className="col-lg-2 col-6">
          <label className="form-label">Category</label>
          <select
            className="form-select"
            value={f.major_head}
            onChange={(e) =>
              setF({ ...f, major_head: e.target.value, minor_head: "" })
            }
          >
            <option value="">All</option>
            {MAJOR_HEADS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </div>
        <div className="col-lg-2 col-6">
          <label className="form-label">
            {f.major_head === "Professional" ? "Department" : "Name"}
          </label>
          <select
            className="form-select"
            value={f.minor_head}
            disabled={!f.major_head}
            onChange={(e) => setF({ ...f, minor_head: e.target.value })}
          >
            <option value="">All</option>
            {minors.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </div>
        <div className="col-lg-2 col-6">
          <label className="form-label">From</label>
          <input
            type="date"
            className="form-control"
            value={f.from_date}
            onChange={(e) => setF({ ...f, from_date: e.target.value })}
          />
        </div>
        <div className="col-lg-2 col-6">
          <label className="form-label">To</label>
          <input
            type="date"
            className="form-control"
            value={f.to_date}
            onChange={(e) => setF({ ...f, to_date: e.target.value })}
          />
        </div>
        <div className="col-lg-3">
          <label className="form-label">
            Tags{" "}
            <span style={{ fontSize: "0.8em", color: "#666" }}>
              (Type a tag and press enter)
            </span>
          </label>
          <TagInput value={f.tags} onChange={(tags) => setF({ ...f, tags })} />
        </div>
        <div className="col-lg-1 d-grid">
          <button className="btn btn-primary">
            <i className="bi bi-search" />
            <span className="d-lg-none ms-2">Search</span>
          </button>
        </div>
      </div>
    </form>
  );
}
