import { useEffect, useState } from 'react';

type FetchResult<T> = { url: string; data: T | null; error: string };

// `parse` must be the same function on every render. Results are keyed by URL
// and loading is derived during render, so the effect only sets state from
// async callbacks and a stale result is never shown for a new URL.
export function useRemote<T>(url: string | null, parse: (text: string) => T) {
  const [result, setResult] = useState<FetchResult<T> | null>(null);

  useEffect(() => {
    if (!url) return;

    let cancelled = false;
    const load = async () => {
      const res = await fetch(url, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return parse(await res.text());
    };
    load().then(
      (data) => {
        if (!cancelled) setResult({ url, data, error: '' });
      },
      (e) => {
        if (!cancelled) {
          setResult({
            url,
            data: null,
            error: e instanceof Error ? e.message : String(e),
          });
        }
      },
    );

    return () => {
      cancelled = true;
    };
  }, [url, parse]);

  const current = url && result?.url === url ? result : null;
  return {
    data: current?.data ?? null,
    loading: !!url && !current,
    error: current?.error ?? '',
  };
}
