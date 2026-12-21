/** True for an absolute http: or https: URL (the only links the site renders from data files). */
export function isHttpUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Returns `value` when it is an http(s) URL, or empty and `optional`; else throws `<where>: <field> "<value>"
 * is not an http(s) URL`, so a bad link in a data file stops the build naming its file and entry.
 */
export function checkLink(value: string, where: string, field: string, optional: boolean): string {
  if ((optional && value === '') || isHttpUrl(value)) return value;
  throw new Error(`${where}: ${field} ${JSON.stringify(value)} is not an http(s) URL`);
}
