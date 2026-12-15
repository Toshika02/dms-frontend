
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchTags } from '../services/documents';
import { useDebounce } from '../hooks/useDebounce';
import type { Tag } from '../schemas';

interface Props {
  value: Tag[];
  onChange: (t: Tag[]) => void;
}

export default function TagInput({ value = [], onChange }: Props) {
  const [text, setText] = useState('');
  const term = useDebounce(text, 250);

  const { data: suggestions = [] } = useQuery({
    queryKey: ['tags', term],
    queryFn: () => fetchTags(term),
    staleTime: 60_000,
    enabled: !!term.trim(),
  });

  const add = (name: string) => {
    const t = name.trim();

    if (!t) return;

    if (value.some(
      (v) => v.tag_name.toLowerCase() === t.toLowerCase()
    )) {
      setText('');
      return;
    }

    onChange([...value, { tag_name: t }]);
    setText('');
  };

  const remove = (name: string) => {
    onChange(value.filter((v) => v.tag_name !== name));
  };

  const filtered = suggestions
    .filter(
      (s) =>
        !value.some(
          (v) => v.tag_name.toLowerCase() === s.tag_name.toLowerCase()
        )
    )
    .slice(0, 8);

  return (
    <div className="position-relative">
      <div className="tag-box d-flex flex-wrap gap-1 align-items-center">

        {value.map((t) => (
          <span key={t.tag_name} className="tag-chip">
            {t.tag_name}

            <button
              type="button"
              aria-label={`Remove ${t.tag_name}`}
              onClick={() => remove(t.tag_name)}
            >
              <i className="bi bi-x-lg" style={{ fontSize: 10 }} />
            </button>
          </span>
        ))}

        <input
          type="text"
          className="border-0 flex-grow-1"
          style={{ outline: 'none', minWidth: 120 }}
          placeholder="Type a tag and press Enter..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add(text);
            }
            if (e.key === 'Backspace' && !text && value.length > 0) {
              remove(value[value.length - 1].tag_name);
            }
          }}
        />
      </div>

      {text && filtered.length > 0 && (
        <ul
          className="list-group position-absolute w-100 shadow-sm"
          style={{ zIndex: 10 }}
        >
          {filtered.map((s) => (
            <li
              key={s.tag_name}
              className="list-group-item list-group-item-action py-1"
              style={{ cursor: 'pointer' }}
              onClick={() => add(s.tag_name)}
            >
              {s.tag_name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
