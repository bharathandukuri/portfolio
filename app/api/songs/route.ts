import { NextResponse } from "next/server"

import { getCurrentDailySong, getDailySongs } from "@/lib/songs-repo"

export const dynamic = "force-dynamic"

export async function GET() {
  const [current, songs] = await Promise.all([
    getCurrentDailySong(),
    getDailySongs(),
  ])
  return NextResponse.json({ current, songs })
}
