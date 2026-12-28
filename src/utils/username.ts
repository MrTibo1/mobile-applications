const MIN_USERNAME_LENGTH = 5;

/** Returns the username without surrounding spaces, or throws when it is too short. */
export function parseUsername(input: string): string {
  const username = input.trim();
  if (username.length < MIN_USERNAME_LENGTH) {
    throw new Error(`Username must be at least ${MIN_USERNAME_LENGTH} characters.`);
  }
  return username;
}
