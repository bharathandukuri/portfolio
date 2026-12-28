import type { Metadata } from "next"

import { ShareSongReceiver } from "@/components/admin/ShareSongReceiver"
import { getAdminSessionStatus } from "@/lib/admin-auth"
import {
  extractYtMusicUrl,
  getTodaySongDate,
  lookupYtMusicMetadata,
  type YtMusicMetadata,
} from "@/lib/yt-music"
import { getDailySongs } from "@/lib/songs-repo"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Share Song of the Day",
  robots: { index: false, follow: false },
}

interface ShareSongPageProps {
  searchParams: Promise<{
    title?: string
    text?: string
    url?: string
  }>
}

export default async function ShareSongPage({
  searchParams,
}: ShareSongPageProps) {
  const params = await searchParams
  const session = await getAdminSessionStatus()
  const todayKey = getTodaySongDate()

  const extractedUrl =
    extractYtMusicUrl(params.url, params.text, params.title) ?? ""
  let sharedMeta: YtMusicMetadata | null = null

  if (extractedUrl) {
    try {
      sharedMeta = await lookupYtMusicMetadata(extractedUrl)
    } catch {
      sharedMeta = null
    }
  }

  // Includes future-dated picks, so only a signed-in admin receives it
  const songs = session.authenticated ? await getDailySongs() : null

  return (
    <ShareSongReceiver
      songs={songs}
      initialConfigured={session.configured}
      initialAuthenticated={session.authenticated}
      initialManagedByEnv={session.managedByEnv}
      todayKey={todayKey}
      sharedMeta={sharedMeta}
      rawSharedUrl={extractedUrl}
      sharedNoteHint=""
    />
  )
}
