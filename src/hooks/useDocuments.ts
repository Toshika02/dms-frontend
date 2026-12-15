import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { searchDocuments, uploadDocument, type SearchResult } from '../services/documents';
import { useAuth } from '../store/auth';
import { toApiDate } from '../utils/dates';
import type { DocumentItem, SearchFilters, UploadForm } from '../schemas';

export const useSearch = (filters: SearchFilters) => {
  const userId = useAuth((s) => s.userId) ?? '';
  return useQuery({
    queryKey: ['documents', filters],
    queryFn: () => searchDocuments(filters, userId),
  });
};

type Snapshot = [readonly unknown[], SearchResult | undefined][];

export function useUpload() {
  const qc = useQueryClient();
  const userId = useAuth((s) => s.userId) ?? '';

  return useMutation({
    mutationFn: (v: UploadForm) => uploadDocument(v, userId),

    onMutate: async (v) => {
      await qc.cancelQueries({ queryKey: ['documents'] });
      const snapshots = qc.getQueriesData<SearchResult>({ queryKey: ['documents'] }) as Snapshot;
      const temp: DocumentItem = {
        row_id: `tmp-${Date.now()}`,
        major_head: v.major_head,
        minor_head: v.minor_head,
        document_date: toApiDate(v.document_date),
        document_remarks: v.document_remarks,
        uploaded_by: userId,
        file_url: URL.createObjectURL(v.file), // local preview until the server responds
        tags: v.tags,
        _optimistic: true,
      };
      snapshots.forEach(([key, old]) => {
        if (old) qc.setQueryData(key, { ...old, data: [temp, ...old.data], total: old.total + 1 });
      });
      return { snapshots };
    },

    onError: (_err, _v, ctx) => {
      ctx?.snapshots.forEach(([key, data]) => qc.setQueryData(key, data)); // ROLLBACK
    },

    onSettled: () => {
      qc.invalidateQueries({ queryKey: ['documents'] });
      qc.invalidateQueries({ queryKey: ['tags'] }); // new tags now exist on the server
    },
  });
}

/** Same pattern for delete. The collection has no delete endpoint: ask nk@allsoft.co for the real one,
 *  or point `deleteFn` at a mock that randomly fails to demonstrate rollback. */
export function useDeleteDocument(deleteFn: (id: string) => Promise<unknown>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteFn,
    onMutate: async (id: string) => {
      await qc.cancelQueries({ queryKey: ['documents'] });
      const snapshots = qc.getQueriesData<SearchResult>({ queryKey: ['documents'] }) as Snapshot;
      snapshots.forEach(([key, old]) => old &&
        qc.setQueryData(key, { ...old, data: old.data.filter((d) => d.row_id !== id), total: old.total - 1 }));
      return { snapshots };
    },
    onError: (_e, _id, ctx) => ctx?.snapshots.forEach(([k, d]) => qc.setQueryData(k, d)),
    onSettled: () => qc.invalidateQueries({ queryKey: ['documents'] }),
  });
}