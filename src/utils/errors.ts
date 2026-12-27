/** Returns the message of a caught error, or the fallback when it carries none. */
export function getErrorMessage(error: unknown, fallback: string): string {
  if (typeof error !== 'object' || error === null || !('message' in error)) return fallback;
  return typeof error.message === 'string' && error.message ? error.message : fallback;
}
