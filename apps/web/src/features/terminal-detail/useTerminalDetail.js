/**
 * Loads the public detail of one terminal:
 * { status: 'loading' | 'loaded' | 'notFound' | 'error', detail, retry }.
 * A result is kept with the request it answers, so switching terminals shows 'loading' at once
 * instead of the previous terminal's data.
 */
import { useCallback, useEffect, useState } from 'react';
import { fetchTerminalDetail } from '../../services/directoryApi.js';

export function useTerminalDetail(terminalId, fetchDetailFn = fetchTerminalDetail) {
  const [attempt, setAttempt] = useState(0);
  const [outcome, setOutcome] = useState(null);
  const request = `${terminalId}#${attempt}`;

  useEffect(() => {
    let cancelled = false;
    fetchDetailFn(terminalId).then(
      (detail) => !cancelled && setOutcome({ request, status: 'loaded', detail }),
      (error) =>
        !cancelled &&
        setOutcome({ request, status: error?.status === 404 ? 'notFound' : 'error', detail: null }),
    );
    return () => {
      cancelled = true;
    };
  }, [terminalId, fetchDetailFn, request]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  const current = outcome?.request === request ? outcome : { status: 'loading', detail: null };
  return { status: current.status, detail: current.detail, retry };
}
