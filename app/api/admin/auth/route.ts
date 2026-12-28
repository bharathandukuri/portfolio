import { NextResponse } from "next/server"

import {
  ADMIN_COOKIE_NAME,
  attachAdminSessionCookie,
  changeAdminPasscode,
  clearLoginAttempts,
  getAdminSessionStatus,
  initializeFirstPasscode,
  registerLoginAttempt,
  requireAdminRequest,
  verifyPasscode,
} from "@/lib/admin-auth"

export async function GET() {
  const status = await getAdminSessionStatus()
  return NextResponse.json(status)
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      action?: string
      passcode?: string
      currentPasscode?: string
      nextPasscode?: string
    }

    if (body.action === "logout") {
      const response = NextResponse.json({
        configured: (await getAdminSessionStatus()).configured,
        authenticated: false,
      })
      response.cookies.set(ADMIN_COOKIE_NAME, "", {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 0,
      })
      return response
    }

    if (body.action === "setup") {
      const status = await getAdminSessionStatus()
      if (status.configured) {
        return NextResponse.json(
          { error: "Admin passcode is already configured." },
          { status: 400 }
        )
      }
      if (process.env.NODE_ENV === "production") {
        return NextResponse.json(
          { error: "Set ADMIN_PASSWORD in the server environment first." },
          { status: 403 }
        )
      }
      const passcode = String(body.passcode ?? "").trim()
      if (passcode.length < 4) {
        return NextResponse.json(
          { error: "Passcode must be at least 4 characters." },
          { status: 400 }
        )
      }
      if (!(await initializeFirstPasscode(passcode))) {
        return NextResponse.json(
          { error: "Admin passcode is already configured." },
          { status: 400 }
        )
      }
      const response = NextResponse.json({
        configured: true,
        authenticated: true,
        managedByEnv: false,
      })
      return attachAdminSessionCookie(response)
    }

    if (body.action === "login") {
      const passcode = String(body.passcode ?? "")
      if (!(await registerLoginAttempt())) {
        return NextResponse.json(
          { error: "Too many attempts. Try again in 15 minutes." },
          { status: 429 }
        )
      }
      if (!(await verifyPasscode(passcode))) {
        return NextResponse.json(
          { error: "Incorrect admin passcode." },
          { status: 401 }
        )
      }
      await clearLoginAttempts()
      const status = await getAdminSessionStatus()
      const response = NextResponse.json({
        configured: true,
        authenticated: true,
        managedByEnv: status.managedByEnv,
      })
      return attachAdminSessionCookie(response)
    }

    if (body.action === "change-passcode") {
      const unauthorized = await requireAdminRequest()
      if (unauthorized) {
        return unauthorized
      }
      const result = await changeAdminPasscode(
        String(body.currentPasscode ?? ""),
        String(body.nextPasscode ?? "")
      )
      if (!result.ok) {
        return NextResponse.json(
          { error: result.error ?? "Unable to update passcode." },
          { status: 400 }
        )
      }
      // Old tokens are now invalid, so give this browser a new one.
      return attachAdminSessionCookie(NextResponse.json({ ok: true }))
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Auth request failed." },
      { status: 400 }
    )
  }
}
