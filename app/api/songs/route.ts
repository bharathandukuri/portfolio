import { NextResponse } from "next/server"

import { getCurrentDailySong, getPublishedSongs } from "@/lib/songs-repo"

export const dynamic = "force-dynamic"

export async function GET() {
  const [current, songs] = await Promise.all([
    getCurrentDailySong(),
    getPublishedSongs(),
  ])
  return NextResponse.json({ current, songs })
}
