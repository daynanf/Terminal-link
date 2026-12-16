/**
 * React hook that MapPage uses: { status, directory, position, nearby, fallbackReason, error }.
 * Keeps React state here and the logic in locatorController.js.
 * Owner: T-2.3 (Fikiretsion Tasew).
 */
export function useNearbyTerminals() {
  // TODO(T-2.3): fetchDirectory() once, then locateNearby(); expose the result as state.
  return { status: 'idle', directory: null, position: null, nearby: [], fallbackReason: null };
}
