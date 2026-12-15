import * as chrono from 'chrono-node';
import { MINOR_HEADS } from './constants';
import { toIso } from './dates';
import type { SearchFilters } from '../schemas';

export function parseQuery(q: string, now = new Date()): SearchFilters {
  const f: SearchFilters = { major_head: '', minor_head: '', from_date: '', to_date: '', tags: [] };

  // category / name / department
  for (const [major, list] of Object.entries(MINOR_HEADS)) {
    const hit = list.find((m) => new RegExp(`\\b${m}\\b`, 'i').test(q));
    if (hit) { f.major_head = major; f.minor_head = hit; }
  }
  if (!f.major_head) {
    if (/\bpersonal\b/i.test(q)) f.major_head = 'Personal';
    if (/\bprofessional\b/i.test(q)) f.major_head = 'Professional';
  }

  // dates ("last week" etc. handled explicitly, chrono for everything else)
  const daysAgo = (n: number) => { const d = new Date(now); d.setDate(d.getDate() - n); return d; };
  if (/last week/i.test(q)) { f.from_date = toIso(daysAgo(7)); f.to_date = toIso(now); }
  else if (/last month/i.test(q)) { f.from_date = toIso(daysAgo(30)); f.to_date = toIso(now); }
  else if (/yesterday/i.test(q)) { f.from_date = f.to_date = toIso(daysAgo(1)); }
  else {
    const r = chrono.parse(q, now)[0];
    if (r) { f.from_date = toIso(r.start.date()); f.to_date = toIso((r.end ?? r.start).date()); }
  }

  // tags: "tagged invoice", "tag:rmc", "#2024"
  for (const m of q.matchAll(/(?:tagged|tag:|#)\s*(\w+)/gi)) f.tags.push({ tag_name: m[1] });
  return f;
}