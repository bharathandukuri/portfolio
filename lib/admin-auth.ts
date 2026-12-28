import crypto from "node:crypto"
import { cookies, headers } from "next/headers"
import { NextResponse } from "next/server"

import { getDb } from "./db"

export const ADMIN_COOKIE_NAME = "portfolio_admin_session"
const SESSION_TTL_MS = 1000 * 60 * 60

interface AdminConfigRow {
  password_hash: string | null
  session_secret: string
}

async function getAdminConfigRow(): Promise<AdminConfigRow> {
  const sql = await getDb()
  const rows = (await sql`
    SELECT password_hash, session_secret FROM admin_config WHERE id = 1
  `) as AdminConfigRow[]
  return rows[0]
}

// The signing key includes the current passcode, so changing the passcode
// invalidates every session issued before it.
async function getSessionSecret(): Promise<string> {
  const row = await getAdminConfigRow()
  const secret =
    process.env.ADMIN_SESSION_SECRET?.trim() || row.session_secret
  const passcode = process.env.ADMIN_PASSWORD?.trim() || row.password_hash || ""
  return `${secret}:${passcode}`
}

const MAX_LOGIN_ATTEMPTS = 5

async function clientKey(): Promise<string> {
  const forwarded = (await headers()).get("x-forwarded-for")
  return forwarded?.split(",")[0]?.trim() || "unknown"
}

/** Counts this attempt first, so parallel guesses cannot slip past the limit. */
export async function registerLoginAttempt(): Promise<boolean> {
  const sql = await getDb()
  const key = await clientKey()
  const rows = (await sql`
    INSERT INTO login_attempts (ip, attempts, window_start)
    VALUES (${key}, 1, NOW())
    ON CONFLICT (ip) DO UPDATE SET
      attempts = CASE
        WHEN login_attempts.window_start < NOW() - INTERVAL '15 minutes' THEN 1
        ELSE login_attempts.attempts + 1
      END,
      window_start = CASE
        WHEN login_attempts.window_start < NOW() - INTERVAL '15 minutes' THEN NOW()
        ELSE login_attempts.window_start
      END
    RETURNING attempts
  `) as Array<{ attempts: number }>
  return Number(rows[0].attempts) <= MAX_LOGIN_ATTEMPTS
}

export async function clearLoginAttempts(): Promise<void> {
  const sql = await getDb()
  await sql`DELETE FROM login_attempts WHERE ip = ${await clientKey()}`
}

export async function hasConfiguredPasscode(): Promise<boolean> {
  if (process.env.ADMIN_PASSWORD?.trim()) {
    return true
  }
  const row = await getAdminConfigRow()
  return Boolean(row.password_hash)
}

export function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString("hex")
  const derived = crypto.scryptSync(passcode, salt, 64).toString("hex")
  return `${salt}:${derived}`
}

function verifyScryptHash(passcode: string, stored: string): boolean {
  const [salt, hashHex] = stored.split(":")
  if (!salt || !hashHex) {
    return false
  }
  const actual = crypto.scryptSync(passcode, salt, 64)
  const expected = Buffer.from(hashHex, "hex")
  if (actual.length !== expected.length) {
    return false
  }
  return crypto.timingSafeEqual(actual, expected)
}

export async function verifyPasscode(passcode: string): Promise<boolean> {
  const envPassword = process.env.ADMIN_PASSWORD?.trim()
  if (envPassword) {
    const a = crypto.createHash("sha256").update(passcode).digest()
    const b = crypto.createHash("sha256").update(envPassword).digest()
    return crypto.timingSafeEqual(a, b)
  }

  const row = await getAdminConfigRow()
  if (!row.password_hash) {
    return false
  }
  return verifyScryptHash(passcode, row.password_hash)
}

export async function initializeFirstPasscode(
  passcode: string
): Promise<boolean> {
  if (await hasConfiguredPasscode()) {
    return false
  }
  const sql = await getDb()
  const hashed = hashPasscode(passcode)
  const rows = await sql`
    UPDATE admin_config SET password_hash = ${hashed}
    WHERE id = 1 AND password_hash IS NULL
    RETURNING id
  `
  return rows.length > 0
}

export async function changeAdminPasscode(
  currentPasscode: string,
  nextPasscode: string
): Promise<{ ok: boolean; error?: string }> {
  if (process.env.ADMIN_PASSWORD?.trim()) {
    return {
      ok: false,
      error: "ADMIN_PASSWORD is managed by environment variables.",
    }
  }
  if (!(await verifyPasscode(currentPasscode))) {
    return { ok: false, error: "Current passcode is incorrect." }
  }
  if (nextPasscode.trim().length < 4) {
    return {
      ok: false,
      error: "New passcode must be at least 4 characters.",
    }
  }
  const sql = await getDb()
  const hashed = hashPasscode(nextPasscode)
  await sql`UPDATE admin_config SET password_hash = ${hashed} WHERE id = 1`
  return { ok: true }
}

export async function createSessionToken(): Promise<string> {
  const secret = await getSessionSecret()
  const exp = Date.now() + SESSION_TTL_MS
  const payload = Buffer.from(JSON.stringify({ role: "admin", exp })).toString(
    "base64url"
  )
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url")
  return `${payload}.${sig}`
}

export async function verifySessionToken(
  token: string | undefined
): Promise<boolean> {
  if (!token) {
    return false
  }
  const dotIdx = token.indexOf(".")
  if (dotIdx <= 0) {
    return false
  }
  const payload = token.slice(0, dotIdx)
  const providedSig = token.slice(dotIdx + 1)
  const secret = await getSessionSecret()
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url")

  const providedBuf = Buffer.from(providedSig)
  const expectedBuf = Buffer.from(expectedSig)
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return false
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { role?: string; exp?: number }
    return parsed.role === "admin" && Number(parsed.exp) > Date.now()
  } catch {
    return false
  }
}

export async function getAdminSessionStatus(): Promise<{
  configured: boolean
  authenticated: boolean
  managedByEnv: boolean
}> {
  const configured = await hasConfiguredPasscode()
  const managedByEnv = Boolean(process.env.ADMIN_PASSWORD?.trim())
  if (!configured) {
    return { configured: false, authenticated: false, managedByEnv }
  }
  const cookieStore = await cookies()
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value
  return {
    configured: true,
    authenticated: await verifySessionToken(token),
    managedByEnv,
  }
}

export async function attachAdminSessionCookie(
  response: NextResponse
): Promise<NextResponse> {
  const token = await createSessionToken()
  response.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    // Session-only cookie (no maxAge/expires): cleared when browser closes
  })
  return response
}

export async function requireAdminRequest(): Promise<NextResponse | null> {
  const status = await getAdminSessionStatus()
  if (!status.configured || !status.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  return null
}
