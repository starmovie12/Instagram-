import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withGuard } from "@/lib/security/guard";
import { SESSION_ID_RE, sessionCookie, sessionFromCookies } from "@/lib/ig-session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET → whether a Session ID is saved (the value itself is never sent back to the page). */
function handleGET(req: NextRequest) {
  return NextResponse.json({ saved: Boolean(sessionFromCookies(req.cookies)) });
}

const Body = z.object({ sessionId: z.string().trim().regex(SESSION_ID_RE), remember: z.boolean() });

/** POST { sessionId, remember } → store it in the HttpOnly cookie. */
async function handlePOST(req: NextRequest) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "That doesn't look like a Session ID." }, { status: 400 });
  const res = NextResponse.json({ saved: true });
  res.cookies.set(sessionCookie(parsed.data.sessionId, parsed.data.remember));
  return res;
}

/** DELETE → forget it. */
function handleDELETE() {
  const res = NextResponse.json({ saved: false });
  res.cookies.set({ ...sessionCookie("", false), maxAge: 0 });
  return res;
}

const opts = { profile: "light" as const, methods: ["GET", "POST", "DELETE"] };
export const GET = withGuard("/api/session", opts, handleGET);
export const POST = withGuard("/api/session", opts, handlePOST);
export const DELETE = withGuard("/api/session", opts, handleDELETE);
