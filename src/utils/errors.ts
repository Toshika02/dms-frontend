import axios from 'axios';
import { ZodError } from 'zod';

export function errMsg(e: unknown): string {
  if (e instanceof ZodError) return e.issues[0]?.message ?? 'Invalid input';
  if (axios.isAxiosError(e)) {
    const d = e.response?.data;
    if (typeof d?.data === 'string') return d.data;      // e.g. "This Mobile Number is not yet Registered."
    if (typeof d?.message === 'string') return d.message;
    return e.message;
  }
  return e instanceof Error ? e.message : 'Something went wrong';
}