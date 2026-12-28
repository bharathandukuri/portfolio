import { NextResponse } from "next/server"

import { requireAdminRequest } from "@/lib/admin-auth"
import {
  getPortfolioProfileForAdmin,
  savePortfolioProfile,
} from "@/lib/portfolio-repo"
import { profileSchema } from "@/lib/schemas"

export async function GET() {
  const unauthorized = await requireAdminRequest()
  if (unauthorized) {
    return unauthorized
  }
  return NextResponse.json({ profile: await getPortfolioProfileForAdmin() })
}

export async function PUT(request: Request) {
  const unauthorized = await requireAdminRequest()
  if (unauthorized) {
    return unauthorized
  }

  try {
    const raw = await request.json()
    const parsed = profileSchema.safeParse(raw)
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]
      return NextResponse.json(
        { error: firstIssue?.message ?? "Invalid profile data." },
        { status: 400 }
      )
    }

    const updated = await savePortfolioProfile(parsed.data)
    return NextResponse.json({ profile: updated })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save profile." },
      { status: 400 }
    )
  }
}
