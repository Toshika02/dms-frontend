import { useOnline } from '../hooks/useOnline';
export default function OfflineBanner() {
  return useOnline() ? null : <div className="bg-warning text-center py-1 small">You are offline. Showing saved results.</div>;
}