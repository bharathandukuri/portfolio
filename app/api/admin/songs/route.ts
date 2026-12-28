import { NextResponse } from "next/server"

import { requireAdminRequest } from "@/lib/admin-auth"
import { dailySongSchema, songLookupSchema } from "@/lib/schemas"
import {
  deleteDailySong,
  getDailySongs,
  upsertDailySong,
} from "@/lib/songs-repo"
import { lookupYtMusicMetadata } from "@/lib/yt-music"

export async function GET() {
  const unauthorized = await requireAdminRequest()
  if (unauthorized) {
    return unauthorized
  }
  return NextResponse.json({ songs: await getDailySongs() })
}

export async function POST(request: Request) {
  const unauthorized = await requireAdminRequest()
  if (unauthorized) {
    return unauthorized
  }

  try {
    const raw = (await request.json()) as Record<string, unknown>

    if (raw.action === "lookup") {
      const parsed = songLookupSchema.safeParse(raw)
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid URL." },
          { status: 400 }
        )
      }
      const metadata = await lookupYtMusicMetadata(parsed.data.url)
      return NextResponse.json({ metadata })
    }

    const parsedSong = dailySongSchema.safeParse(raw.song ?? raw)
    if (!parsedSong.success) {
      return NextResponse.json(
        { error: parsedSong.error.issues[0]?.message ?? "Invalid song data." },
        { status: 400 }
      )
    }

    const songs = await upsertDailySong(parsedSong.data)
    return NextResponse.json({ songs })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save song." },
      { status: 400 }
    )
  }
}

export async function DELETE(request: Request) {
  const unauthorized = await requireAdminRequest()
  if (unauthorized) {
    return unauthorized
  }

  try {
    const url = new URL(request.url)
    const id = Number(url.searchParams.get("id"))
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Valid song id is required." }, { status: 400 })
    }
    const songs = await deleteDailySong(id)
    return NextResponse.json({ songs })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete song." },
      { status: 400 }
    )
  }
}
