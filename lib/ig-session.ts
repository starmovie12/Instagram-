/**
 * The optional Instagram Session ID (Settings → Advanced) lives only in this HttpOnly cookie,
 * scoped to /api, so no script on the page — third-party ad scripts included — can read it.
 */
export const IG_SESSION_COOKIE = "ig_sid";
export const SESSION_ID_RE = /^[A-Za-z0-9%._:-]{1,512}$/;
const REMEMBER_DAYS = 30;

export function sessionCookie(value: string, remember: boolean) {
  return {
    name: IG_SESSION_COOKIE, value, httpOnly: true, secure: true, sameSite: "strict" as const, path: "/api",
    ...(remember ? { maxAge: REMEMBER_DAYS * 86_400 } : {}), // no maxAge → cleared when the browser closes
  };
}

/** The cookie value if it is well-formed, else null. */
export function sessionFromCookies(cookies: { get(name: string): { value: string } | undefined }): string | null {
  const v = cookies.get(IG_SESSION_COOKIE)?.value;
  return v && SESSION_ID_RE.test(v) ? v : null;
}
