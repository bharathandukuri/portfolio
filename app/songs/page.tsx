import type { Metadata } from "next"

import { SongsHistoryView } from "@/components/portfolio/SongsHistoryView"
import { getPortfolioProfile } from "@/lib/portfolio-repo"
import { getPublishedSongs } from "@/lib/songs-repo"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getPortfolioProfile()
  return {
    title: `Song of the Day — ${profile.fullName}`,
    description: `Daily track picks from YouTube Music by ${profile.fullName}.`,
  }
}

export default async function SongsPage() {
  const songs = await getPublishedSongs()
  return <SongsHistoryView songs={songs} />
}
