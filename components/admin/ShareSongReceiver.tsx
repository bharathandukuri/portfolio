"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMutation } from "@tanstack/react-query"
import { ArrowLeft, CheckCircle2, Music2, Save } from "lucide-react"
import { toast } from "sonner"

import { AdminAuthGate } from "@/components/admin/AdminAuthGate"
import { useAppForm } from "@/components/form/app-form"
import { FieldGroup } from "@/components/ui/field"
import {
  getApiErrorMessage,
  saveAdminSong,
} from "@/lib/api-client"
import { useSessionExpired } from "@/lib/api-client"
import type { DailySong } from "@/lib/songs-repo"
import { dailySongSchema } from "@/lib/schemas"
import type { YtMusicMetadata } from "@/lib/yt-music"

interface ShareSongReceiverProps {
  songs: DailySong[] | null
  initialConfigured: boolean
  initialAuthenticated: boolean
  initialManagedByEnv: boolean
  todayKey: string
  sharedMeta: YtMusicMetadata | null
  rawSharedUrl: string
  sharedNoteHint: string
}

export function ShareSongReceiver({
  songs,
  initialConfigured,
  initialAuthenticated,
  initialManagedByEnv,
  todayKey,
  sharedMeta,
  rawSharedUrl,
  sharedNoteHint,
}: ShareSongReceiverProps) {
  const router = useRouter()
  const [authenticated, setAuthenticated] = React.useState(initialAuthenticated)
  useSessionExpired(() => setAuthenticated(false))
  const [saved, setSaved] = React.useState(false)

  const saveMutation = useMutation({
    mutationFn: saveAdminSong,
    onSuccess: () => {
      setSaved(true)
      toast.success("Today’s Song of the Day updated!")
      router.refresh()
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "Failed to save song."))
    },
  })

  // Set once the user has seen which song will be replaced
  const [replaceDate, setReplaceDate] = React.useState<string | null>(null)

  const form = useAppForm({
    defaultValues: {
      songDate: todayKey,
      title: sharedMeta?.title ?? "",
      artist: sharedMeta?.artist ?? "",
      url: sharedMeta?.url ?? rawSharedUrl,
      thumbnailUrl: sharedMeta?.thumbnailUrl ?? "",
      note: sharedNoteHint,
    },
    validators: { onSubmit: dailySongSchema },
    onSubmit: async ({ value }) => {
      if (!songs) return
      const existing = songs.find((s) => s.songDate === value.songDate)
      if (existing && replaceDate !== value.songDate) {
        setReplaceDate(value.songDate)
        toast.warning(
          `"${existing.title}" is already posted for ${value.songDate}. Tap again to replace it.`
        )
        // Keep the old note unless a new one was typed
        if (!value.note) form.setFieldValue("note", existing.note)
        return
      }
      await saveMutation.mutateAsync(value).catch(() => {})
    },
  })

  if (saved) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-4 py-10 text-center">
        <div className="tg-card w-full space-y-4 p-6">
          <CheckCircle2 className="mx-auto h-10 w-10 text-tg-accent" />
          <h1 className="font-heading text-xl font-bold text-tg-strong">
            Song Updated!
          </h1>
          <p className="text-sm text-tg-muted">
            <strong>{form.state.values.title}</strong> is now live as your Song
            of the Day for {todayKey}.
          </p>
          <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-center">
            <Link
              href="/songs"
              className="tg-button tg-button-small bg-tg-accent text-tg-accent-text"
            >
              View Songs
            </Link>
            <Link href="/" className="tg-button tg-button-secondary tg-button-small">
              Go Home
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center px-4 py-8">
      <div className="mb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-tg-muted hover:text-tg-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Portfolio</span>
        </Link>
      </div>

      {/* Preview of shared YT Music track */}
      {sharedMeta && (
        <div className="tg-card mb-4 flex items-center gap-3.5 p-4">
          {sharedMeta.thumbnailUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={sharedMeta.thumbnailUrl}
              alt={sharedMeta.title}
              className="h-14 w-14 shrink-0 rounded-lg border border-tg-border object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-tg-border bg-tg-bg text-tg-accent">
              <Music2 className="h-6 w-6" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="font-mono text-[10px] font-semibold tracking-wider text-tg-accent uppercase">
              Shared from YT Music
            </div>
            <div className="truncate font-heading text-base font-bold text-tg-strong">
              {sharedMeta.title || "Title not found"}
            </div>
            {sharedMeta.artist && (
              <div className="truncate font-mono text-xs text-tg-muted">
                {sharedMeta.artist}
              </div>
            )}
          </div>
        </div>
      )}

      {!authenticated ? (
        <AdminAuthGate
          configured={initialConfigured}
          managedByEnv={initialManagedByEnv}
          onAuthenticated={() => {
            setAuthenticated(true)
            // Reload server data; anything typed in the form is kept
            router.refresh()
          }}
        />
      ) : (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            e.stopPropagation()
            void form.handleSubmit()
          }}
          className="tg-card p-5"
        >
          <h1 className="mb-1 font-heading text-xl font-bold text-tg-strong">
            Post Song of the Day
          </h1>
          <p className="mb-4 text-xs text-tg-muted">
            Saving for {todayKey} adds today’s song or updates it if one is
            already posted.
          </p>

          <FieldGroup>
            <form.AppField name="url">
              {(field) => (
                <field.TextField label="YouTube Music URL" required />
              )}
            </form.AppField>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <form.AppField name="title">
                {(field) => <field.TextField label="Track Title" required />}
              </form.AppField>
              <form.AppField name="artist">
                {(field) => <field.TextField label="Artist" />}
              </form.AppField>
            </div>
            <form.AppField name="songDate">
              {(field) => <field.TextField label="Date" type="date" required />}
            </form.AppField>
            <form.AppField name="note">
              {(field) => (
                <field.TextareaField
                  label="Short Note (optional)"
                  rows={2}
                  placeholder="Optional vibe note..."
                />
              )}
            </form.AppField>

            <form.AppForm>
              <form.SubmitButton
                size="lg"
                loadingLabel="Posting..."
                disabled={saveMutation.isPending || !songs}
                className="w-full"
              >
                <Save className="h-4 w-4" />
                <span>
                  {replaceDate ? "Replace existing song" : "Post as Song of the Day"}
                </span>
              </form.SubmitButton>
            </form.AppForm>
          </FieldGroup>
        </form>
      )}
    </main>
  )
}
