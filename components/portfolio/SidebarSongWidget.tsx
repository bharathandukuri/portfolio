"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowUpRight, History, Music2 } from "lucide-react"

import type { DailySong } from "@/lib/songs-repo"

interface SidebarSongWidgetProps {
  song: DailySong | null
}

export const SidebarSongWidget = React.memo(function SidebarSongWidget({
  song,
}: SidebarSongWidgetProps) {
  if (!song) {
    return null
  }

  return (
    <section className="mx-4 mb-5 border-b border-tg-border pb-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-tg-muted uppercase">
          <Music2 className="h-3 w-3 text-tg-accent" />
          <span>Song of the Day</span>
        </span>

        <Link
          href="/songs"
          className="inline-flex items-center gap-1 font-mono text-[10px] font-medium text-tg-muted transition-colors hover:text-tg-accent"
        >
          <History className="h-3 w-3" />
          <span>Previous</span>
        </Link>
      </div>

      <a
        href={song.url}
        target="_blank"
        rel="noreferrer"
        data-cursor="card"
        data-cursor-label="Play"
        className="group flex items-center gap-2.5 rounded-xl border border-tg-border bg-tg-card/85 p-2 transition-colors hover:border-tg-accent/60 hover:bg-tg-card"
      >
        {song.thumbnailUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={song.thumbnailUrl}
            alt={song.title}
            className="h-10 w-10 shrink-0 rounded-lg border border-tg-border object-cover"
          />
        ) : (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-tg-border bg-tg-bg text-tg-accent">
            <Music2 className="h-4 w-4" />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-semibold leading-tight text-tg-strong group-hover:text-tg-accent">
            {song.title}
          </div>
          <div className="mt-0.5 truncate font-mono text-[11px] text-tg-muted">
            {song.artist || "YouTube Music"}
          </div>
        </div>

        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-tg-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-tg-accent" />
      </a>
    </section>
  )
})
