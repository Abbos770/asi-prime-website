import { useEffect, useState } from 'react';

export function useMediaQuery(query: string): boolean {
  const get = () => (typeof window !== 'undefined' && 'matchMedia' in window ? window.matchMedia(query).matches : false);
  const [matches, setMatches] = useState(get);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const on = () => setMatches(mql.matches);
    on();
    mql.addEventListener('change', on);
    return () => mql.removeEventListener('change', on);
  }, [query]);
  return matches;
}

/** Lighter animations on small screens, low-core devices or data-saver mode. */
export function useLiteMode(): boolean {
  const small = useMediaQuery('(max-width: 767px)');
  const lowPower =
    typeof navigator !== 'undefined' &&
    ((navigator.hardwareConcurrency ?? 8) <= 4 ||
      Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData));
  return small || lowPower;
}

export const useFinePointer = () => useMediaQuery('(hover: hover) and (pointer: fine)');
