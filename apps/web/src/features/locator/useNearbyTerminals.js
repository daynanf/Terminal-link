/**
 * React hook that MapPage uses. Keeps React state here and the logic in locatorController.js.
 *
 * status: 'loading' (directory and position on their way) | 'located' | 'fallback'
 *         | 'error' (the directory could not be downloaded)
 */
import { useCallback, useEffect, useState } from 'react';
import { locateNearby, relocate } from './locatorController.js';

const INITIAL = { status: 'loading', directory: null, position: null, result: null, reason: null };

function fromOutcome(outcome) {
  return {
    status: outcome.state,
    directory: outcome.directory,
    position: outcome.position ?? null,
    result: outcome.result ?? null,
    reason: outcome.reason ?? null,
  };
}

export function useNearbyTerminals(dependencies = {}) {
  const [state, setState] = useState(INITIAL);
  const [attempt, setAttempt] = useState(0);
  const { fetchDirectoryFn, getPositionFn } = dependencies;

  useEffect(() => {
    let cancelled = false;
    locateNearby({ fetchDirectoryFn, getPositionFn }).then(
      (outcome) => !cancelled && setState(fromOutcome(outcome)),
      (error) => !cancelled && setState({ ...INITIAL, status: 'error', error }),
    );
    return () => {
      cancelled = true;
    };
  }, [attempt, fetchDirectoryFn, getPositionFn]);

  /** Retry after a failed directory download. */
  const reload = useCallback(() => {
    setState(INITIAL);
    setAttempt((n) => n + 1);
  }, []);

  /** Ask for the position again without downloading the directory again. */
  const retryLocation = useCallback(async () => {
    if (!state.directory) return;
    setState((current) => ({ ...current, status: 'loading' }));
    setState(fromOutcome(await relocate(state.directory, { getPositionFn })));
  }, [state.directory, getPositionFn]);

  return { ...state, reload, retryLocation };
}
