import { NextResponse } from "next/server"

import { getCurrentDailySong, getPublishedSongs } from "@/lib/songs-repo"

export const revalidate = 60

export async function GET() {
  const [current, songs] = await Promise.all([
    getCurrentDailySong(),
    getPublishedSongs(),
  ])
  return NextResponse.json(
    { current, songs },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    }
  )
}
