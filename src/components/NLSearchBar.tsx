import { useState } from 'react';
import { parseQuery } from '../utils/nlSearch';
import type { SearchFilters } from '../schemas';

export default function NLSearchBar({ onSearch }: { onSearch: (f: SearchFilters) => void }) {
  const [text, setText] = useState('');
  const [parsed, setParsed] = useState<SearchFilters | null>(null);

  const run = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const f = parseQuery(text);
    setParsed(f);
    onSearch(f);
  };

  return (
    <div className="surface mb-3">
      <form onSubmit={run} className="input-group">
        <span className="input-group-text bg-white"><i className="bi bi-stars text-brand" /></span>
        <input className="form-control" value={text} onChange={(e) => setText(e.target.value)}
               placeholder='Try: "Find HR files uploaded last week"' />
        <button className="btn btn-primary">Ask</button>
      </form>

      {parsed && (
        <div className="d-flex flex-wrap gap-1 mt-2 align-items-center">
          <small className="text-muted me-1">Understood as:</small>
          {parsed.major_head && <span className="tag-chip">{parsed.major_head}</span>}
          {parsed.minor_head && <span className="tag-chip">{parsed.minor_head}</span>}
          {(parsed.from_date || parsed.to_date) && (
            <span className="tag-chip"><i className="bi bi-calendar3" /> {parsed.from_date} → {parsed.to_date}</span>
          )}
          {parsed.tags.map((t) => <span key={t.tag_name} className="tag-chip">#{t.tag_name}</span>)}
          {!parsed.major_head && !parsed.from_date && !parsed.tags.length && (
            <small className="text-muted">no filters found, showing everything</small>
          )}
        </div>
      )}
    </div>
  );
}