export function getReconnectDelay(attempt) {
  return Math.min(1000 * 2 ** attempt, 10000);
}