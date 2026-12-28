"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeft, ExternalLink, Music2 } from "lucide-react"

import type { DailySong } from "@/lib/songs-repo"

interface SongsHistoryViewProps {
  songs: DailySong[]
}

function formatSongDate(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return dateStr
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export const SongsHistoryView = React.memo(function SongsHistoryView({
  songs,
}: SongsHistoryViewProps) {
  const { current, previous } = React.useMemo(
    () => ({
      current: songs[0] ?? null,
      previous: songs.slice(1),
    }),
    [songs]
  )

  return (
    <div className="pt-2 min-[800px]:pt-6">
      <header className="mb-7 border-b border-tg-border pb-6">
        <div className="mb-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-tg-muted transition-colors hover:text-tg-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to About</span>
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-[2.1rem] leading-tight font-bold tracking-[-0.03em] text-tg-strong min-[800px]:text-[2.75rem]">
            Song of the Day
          </h1>
          <span className="tg-chip">
            <span className="tg-chip-highlight">{songs.length}</span>
            <span>{songs.length === 1 ? "track" : "tracks"}</span>
          </span>
        </div>

        <p className="mt-2 max-w-[65ch] text-[1.02rem] text-tg-muted">
          What’s on repeat right now, plus an archive of previous picks from
          YouTube Music.
        </p>
      </header>

      {!current ? (
        <div className="tg-card flex flex-col items-center justify-center p-10 text-center">
          <Music2 className="mb-3 h-7 w-7 text-tg-accent" />
          <p className="font-heading text-lg font-semibold text-tg-strong">
            No songs posted yet
          </p>
          <p className="mt-1 text-sm text-tg-muted">
            Check back soon for the first track pick.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Featured Current Song */}
          <section aria-label="Current song of the day">
            <div className="mb-3 font-mono text-[11px] font-semibold tracking-wider text-tg-accent uppercase">
              Latest Pick · {formatSongDate(current.songDate)}
            </div>

            <div className="tg-card flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
              {current.thumbnailUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={current.thumbnailUrl}
                  alt={current.title}
                  className="h-28 w-28 shrink-0 rounded-xl border border-tg-border object-cover sm:h-32 sm:w-32"
                />
              ) : (
                <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-xl border border-tg-border bg-tg-bg text-tg-accent sm:h-32 sm:w-32">
                  <Music2 className="h-9 w-9" />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <h2 className="font-heading text-xl font-bold text-tg-strong sm:text-2xl">
                  {current.title}
                </h2>
                {current.artist && (
                  <p className="mt-1 font-mono text-sm text-tg-muted">
                    {current.artist}
                  </p>
                )}
                {current.note && (
                  <p className="mt-2.5 text-sm leading-relaxed text-tg-text">
                    {current.note}
                  </p>
                )}

                <div className="mt-4">
                  <a
                    href={current.url}
                    target="_blank"
                    rel="noreferrer"
                    className="tg-button tg-button-small bg-tg-accent text-tg-accent-text hover:opacity-90"
                  >
                    <Music2 className="h-3.5 w-3.5" />
                    <span>Listen on YT Music</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* Archive of Previous Songs */}
          {previous.length > 0 && (
            <section aria-label="Previous songs">
              <h3 className="mb-3 font-heading text-lg font-bold text-tg-strong">
                Previous Picks
              </h3>

              <ul className="m-0 list-none space-y-2.5 p-0">
                {previous.map((song) => (
                  <li key={song.id}>
                    <a
                      href={song.url}
                      target="_blank"
                      rel="noreferrer"
                      className="tg-card tg-card-highlight group flex items-center gap-3.5 p-3 sm:p-4"
                    >
                      {song.thumbnailUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={song.thumbnailUrl}
                          alt={song.title}
                          loading="lazy"
                          className="h-12 w-12 shrink-0 rounded-lg border border-tg-border object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-tg-border bg-tg-bg text-tg-accent">
                          <Music2 className="h-4 w-4" />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="truncate font-heading text-[1rem] font-semibold text-tg-strong group-hover:text-tg-accent">
                            {song.title}
                          </span>
                          <time className="shrink-0 font-mono text-[11px] text-tg-muted tabular-nums">
                            {formatSongDate(song.songDate)}
                          </time>
                        </div>
                        <div className="mt-0.5 truncate font-mono text-xs text-tg-muted">
                          {song.artist || "YouTube Music"}
                        </div>
                        {song.note && (
                          <p className="mt-1 mb-0 text-xs text-tg-text">
                            {song.note}
                          </p>
                        )}
                      </div>

                      <ExternalLink className="h-4 w-4 shrink-0 text-tg-muted transition-colors group-hover:text-tg-accent" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  )
})
