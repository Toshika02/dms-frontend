import { api } from "./api";
import {
  otpRequestSchema,
  otpValidateSchema,
  uploadFormSchema,
  //searchResponseSchema,
  tagSchema,
  type UploadForm,
  type SearchFilters,
  type DocumentItem,
} from "../schemas";
import { toApiDate, toApiDateTime } from "../utils/dates";
import { saveSearch, loadSearch } from "./cache";
import { makeMockDocs } from "../utils/mock";
0;
const MOCK = import.meta.env.VITE_MOCK === "true";
const wait = (ms = 400) => new Promise((r) => setTimeout(r, ms));

export const generateOtp = async (mobile_number: string) => {
  if (MOCK) {
    await wait();
    return "otp-sent";
  }
  api
    .post("/generateOTP", otpRequestSchema.parse({ mobile_number }))
    .then((r) => r.data);
};

export const validateOtp = async (mobile_number: string, otp: string) => {
  if (MOCK) {
    await wait();
    return "dev-token";
  }
  const { data } = await api.post(
    "/validateOTP",
    otpValidateSchema.parse({ mobile_number, otp }),
  );
  // ⚠ Check the real response in Postman: token may be data.token or data.data.token
  const token: string | undefined = data?.token ?? data?.data?.token;
  //if (!token) throw new Error(data?.message ?? 'Invalid OTP');
  return token;
};

export async function fetchTags(term: string) {
  if (MOCK) {
    const all = ["RMC", "2024", "work_order", "invoice", "salary", "passport"];
    return all
      .filter((t) => t.toLowerCase().includes(term.toLowerCase()))
      .map((tag_name) => ({ tag_name }));
  }
  const { data } = await api.post("/documentTags", { term });
  const arr = Array.isArray(data) ? data : (data?.data ?? []);
  return tagSchema.passthrough().array().catch([]).parse(arr);
}

export async function uploadDocument(input: UploadForm, userId: string) {
  if (MOCK) {
    await wait(1200);
    // simulate random failure so you can test the optimistic rollback
    if (Math.random() < 0.3) throw new Error("Mock network failure");
    return { status: true };
  }
  const v = uploadFormSchema.parse(input); // runtime validation before sending
  const fd = new FormData();
  fd.append("file", v.file);
  fd.append(
    "data",
    JSON.stringify({
      major_head: v.major_head,
      minor_head: v.minor_head,
      document_date: toApiDate(v.document_date),
      document_remarks: v.document_remarks,
      tags: v.tags,
      user_id: userId,
    }),
  );
  // Don't set Content-Type manually, the browser adds the multipart boundary
  return (await api.post("/saveDocumentEntry", fd)).data;
}

export interface SearchResult {
  data: DocumentItem[];
  total: number;
  fromCache?: boolean;
  cachedAt?: number;
}

export async function searchDocuments(
  f: SearchFilters,
  userId = "",
): Promise<SearchResult> {
  if (MOCK) {
    await wait();
    let docs = makeMockDocs(5000);
    if (f.major_head) docs = docs.filter((d) => d.major_head === f.major_head);
    if (f.minor_head) docs = docs.filter((d) => d.minor_head === f.minor_head);
    return { data: docs, total: docs.length };
  }
  const cacheKey = JSON.stringify(f);
  try {
    if (!navigator.onLine) throw new Error("offline");
    const { data } = await api.post("/searchDocumentEntry", {
      major_head: f.major_head,
      minor_head: f.minor_head,
      from_date: toApiDateTime(f.from_date), // 2026-12-01T00:00:00
      to_date: toApiDateTime(f.to_date, true),
      tags: f.tags.filter((tag) => tag.tag_name.trim() !== ""),
      uploaded_by: userId, // or '' to search everyone's, depending on the requirement
      start: 0,
      length: 1000, // load many rows; the virtualized list handles it
      filterId: "",
      search: { value: "" },
    });
    //const parsed = searchResponseSchema.safeParse(data);

    /*if (!parsed.success) {
      console.error("ZOD VALIDATION ERROR:", parsed.error.issues);
      console.log("BACKEND RESPONSE:", data);
      throw new Error("Document response validation failed");
    }*/

    const result: SearchResult = {
      data: data.data,
      total: data.recordsFiltered ?? data.data.length,
    };

    await saveSearch(cacheKey, result);
    return result;
  } catch (err) {
    console.error("searchDocuments failed:", err);
    const cached = await loadSearch<SearchResult>(cacheKey);
    if (cached)
      return { ...cached.value, fromCache: true, cachedAt: cached.at };
    throw err;
  }
}
