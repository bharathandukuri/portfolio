import { cache } from "react"
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache"

import { getDb } from "./db"
import { getTodaySongDate, parseYtMusicUrl } from "./yt-music"

export interface DailySong {
  id: number
  songDate: string
  title: string
  artist: string
  url: string
  thumbnailUrl: string
  note: string
}

interface DailySongRow {
  id: number
  song_date: string
  title: string
  artist: string
  url: string
  thumbnail_url: string
  note: string
}

function mapSongRow(row: DailySongRow): DailySong {
  return {
    id: Number(row.id),
    songDate: row.song_date,
    title: row.title,
    artist: row.artist,
    url: row.url,
    thumbnailUrl: row.thumbnail_url,
    note: row.note,
  }
}

function revalidateSongRoutes() {
  revalidateTag("songs", { expire: 0 })
  revalidatePath("/", "layout")
  revalidatePath("/")
  revalidatePath("/songs")
}

export async function getDailySongs(): Promise<DailySong[]> {
  const sql = await getDb()
  const rows = (await sql`
    SELECT id, song_date, title, artist, url, thumbnail_url, note
    FROM daily_songs
    ORDER BY song_date DESC, id DESC
  `) as unknown as DailySongRow[]

  return rows.map(mapSongRow)
}

const getCachedDailySongs = unstable_cache(
  () => getDailySongs(),
  ["daily-songs-v1"],
  { tags: ["songs"], revalidate: 300 }
)

/** Songs dated today or earlier (IST); future ones stay hidden. */
export const getPublishedSongs = cache(async (): Promise<DailySong[]> => {
  const today = getTodaySongDate()
  return (await getCachedDailySongs()).filter((song) => song.songDate <= today)
})

export const getCurrentDailySong = cache(async (): Promise<DailySong | null> => {
  return (await getPublishedSongs())[0] ?? null
})

export async function upsertDailySong(input: {
  id?: number
  songDate?: string
  title: string
  artist?: string
  url: string
  thumbnailUrl?: string
  note?: string
}): Promise<DailySong[]> {
  const sql = await getDb()
  const songDate = input.songDate?.trim() || getTodaySongDate()
  const parsed = parseYtMusicUrl(input.url)
  const finalUrl = parsed?.canonicalUrl ?? input.url.trim()
  const finalThumb =
    input.thumbnailUrl?.trim() || parsed?.thumbnailUrl || ""

  if (input.id) {
    // Editing: change this row, including its date
    const taken = await sql`
      SELECT id FROM daily_songs
      WHERE song_date = ${songDate} AND id <> ${input.id}
    `
    if (taken.length > 0) {
      throw new Error(`Another song already uses ${songDate}.`)
    }
    const updated = await sql`
      UPDATE daily_songs SET
        song_date = ${songDate},
        title = ${input.title.trim()},
        artist = ${input.artist?.trim() ?? ""},
        url = ${finalUrl},
        thumbnail_url = ${finalThumb},
        note = ${input.note?.trim() ?? ""}
      WHERE id = ${input.id}
      RETURNING id
    `
    if (updated.length === 0) {
      throw new Error("That song no longer exists.")
    }
    revalidateSongRoutes()
    return getDailySongs()
  }

  await sql`
    INSERT INTO daily_songs (song_date, title, artist, url, thumbnail_url, note)
    VALUES (
      ${songDate},
      ${input.title.trim()},
      ${input.artist?.trim() ?? ""},
      ${finalUrl},
      ${finalThumb},
      ${input.note?.trim() ?? ""}
    )
    ON CONFLICT (song_date) DO UPDATE SET
      title = EXCLUDED.title,
      artist = EXCLUDED.artist,
      url = EXCLUDED.url,
      thumbnail_url = EXCLUDED.thumbnail_url,
      note = EXCLUDED.note
  `

  revalidateSongRoutes()
  return getDailySongs()
}

export async function deleteDailySong(id: number): Promise<DailySong[]> {
  const sql = await getDb()
  await sql`DELETE FROM daily_songs WHERE id = ${id}`
  revalidateSongRoutes()
  return getDailySongs()
}
