import { revalidatePath } from "next/cache"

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

export async function getCurrentDailySong(): Promise<DailySong | null> {
  const sql = await getDb()
  const rows = (await sql`
    SELECT id, song_date, title, artist, url, thumbnail_url, note
    FROM daily_songs
    ORDER BY song_date DESC, id DESC
    LIMIT 1
  `) as unknown as DailySongRow[]

  return rows[0] ? mapSongRow(rows[0]) : null
}

export async function upsertDailySong(input: {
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
