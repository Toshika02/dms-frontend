import { describe, it, expect } from 'vitest';
import { parseQuery } from './nlSearch';
import { uploadFormSchema } from '../schemas';

describe('parseQuery', () => {
  it('extracts HR + last week', () => {
    const f = parseQuery('Find HR files uploaded last week', new Date('2026-12-12'));
    expect(f.major_head).toBe('Professional');
    expect(f.minor_head).toBe('HR');
    expect(f.from_date).toBe('2026-12-05');
  });
});

describe('uploadFormSchema', () => {
  it('rejects non-pdf/image files', () => {
    const file = new File(['x'], 'a.exe', { type: 'application/x-msdownload' });
    const r = uploadFormSchema.safeParse({ document_date: '2026-01-01', major_head: 'Personal', minor_head: 'John', tags: [], file });
    expect(r.success).toBe(false);
  });
});