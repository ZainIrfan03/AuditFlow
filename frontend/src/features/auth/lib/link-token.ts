/** Email links carry their token after "#", so it never reaches server logs. */
export function readLinkToken(hash: string) {
  return new URLSearchParams(hash.replace(/^#/, '')).get('token') ?? '';
}
