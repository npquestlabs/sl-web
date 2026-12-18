import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useDebounce } from '@repo/hooks/useDebounce';

export const PAGE_SIZE = 10;

/** Search text and page number, kept in the address so Back and sharing work */
export function useListParams() {
  const [params, setParams] = useSearchParams();
  const inUrl = params.get('search') ?? '';
  const [search, setSearch] = useState(inUrl);
  const settled = useDebounce(search, 300);

  useEffect(() => {
    if (settled === inUrl) return;
    setParams(
      (p) => {
        if (settled) p.set('search', settled);
        else p.delete('search');
        p.delete('page'); // a new search starts at its first page
        return p;
      },
      { replace: true },
    );
    // Only when typing settles: not when the address changes by itself
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settled]);

  return {
    /** What is in the box */
    search,
    setSearch,
    /** What to ask the server for */
    filter: inUrl,
    page: Math.max(1, Number(params.get('page')) || 1),
    setPage: (page: number) =>
      setParams((p) => {
        p.set('page', String(page));
        return p;
      }),
  };
}
