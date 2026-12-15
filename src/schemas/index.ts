import { z } from 'zod';
import { ALLOWED_TYPES, MAX_FILE_MB, MAJOR_HEADS } from '../utils/constants';

export const mobileSchema = z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number');

export const otpRequestSchema = z.object({ mobile_number: mobileSchema });
export const otpValidateSchema = otpRequestSchema.extend({
  otp: z.string().regex(/^\d{4,8}$/, 'Enter the OTP'),
});

export const tagSchema = z.object({ tag_name: z.string().trim().min(1).max(50) });
export type Tag = z.infer<typeof tagSchema>;

export const uploadFormSchema = z.object({
  document_date: z.string().min(1, 'Select a date'),
  major_head: z.enum(MAJOR_HEADS, { message: 'Select a category' }),
  minor_head: z.string().min(1, 'Select a name / department'),
  tags: z.array(tagSchema).max(20),
  document_remarks: z.string().max(500).default(''),
  file: z
    .instanceof(File, { message: 'Choose a file' })
    .refine((f) => ALLOWED_TYPES.includes(f.type), 'Only PDF and image files are allowed')
    .refine((f) => f.size <= MAX_FILE_MB * 1024 * 1024, `Max ${MAX_FILE_MB} MB`),
});
export type UploadForm = z.infer<typeof uploadFormSchema>;

export const searchFiltersSchema = z.object({
  major_head: z.string().default(''),
  minor_head: z.string().default(''),
  from_date: z.string().default(''), // YYYY-MM-DD
  to_date: z.string().default(''),
  tags: z.array(tagSchema).default([]),
});
export type SearchFilters = z.infer<typeof searchFiltersSchema>;

// ---- RESPONSE schemas (adjust field names after checking Postman output) ----
export const documentSchema = z
  .object({
    row_id: z.union([z.string(), z.number()]).transform(String),
    major_head: z.string().optional(),
    minor_head: z.string().optional(),
    document_date: z.string().optional(),
    document_remarks: z.string().optional().nullable(),
    uploaded_by: z.string().optional().nullable(),
    file_url: z.string().optional().nullable(),
    tags: z.array(tagSchema.passthrough()).optional().default([]),
    _optimistic: z.boolean().optional(), // client-only flag
  })
  .passthrough();
export type DocumentItem = z.infer<typeof documentSchema>;

export const searchResponseSchema = z.object({
  status: z.boolean().optional(),
  data: z.array(documentSchema),
  recordsTotal: z.coerce.number(),
  recordsFiltered: z.coerce.number().optional(),
});