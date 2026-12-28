"use client"

import * as React from "react"
import Link from "next/link"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  ExternalLink,
  Music2,
  Pencil,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import { useAppForm } from "@/components/form/app-form"
import { Button } from "@/components/ui/button"
import { FieldGroup } from "@/components/ui/field"
import {
  adminQueryKeys,
  deleteAdminSong,
  getApiErrorMessage,
  lookupYtMusicSong,
  saveAdminSong,
} from "@/lib/api-client"
import { dailySongSchema, type DailySongFormValues } from "@/lib/schemas"
import type { DailySong } from "@/lib/songs-repo"

interface SongsEditorTabProps {
  songs: DailySong[]
  todayKey: string
  onSongsUpdated: () => void
}

export function SongsEditorTab({
  songs,
  todayKey,
  onSongsUpdated,
}: SongsEditorTabProps) {
  const queryClient = useQueryClient()
  const toastIdRef = React.useRef<string | number | undefined>(undefined)

  const todaySong = React.useMemo(
    () => songs.find((s) => s.songDate === todayKey) ?? null,
    [songs, todayKey]
  )

  const lookupMutation = useMutation({
    mutationFn: lookupYtMusicSong,
    onMutate: () => {
      toastIdRef.current = toast.loading("Fetching song info...")
    },
    onSuccess: (meta) => {
      form.setFieldValue("url", meta.url)
      if (meta.title) form.setFieldValue("title", meta.title)
      form.setFieldValue("artist", meta.artist)
      form.setFieldValue("thumbnailUrl", meta.thumbnailUrl)
      if (meta.title) {
        toast.success(`Found "${meta.title}"`, { id: toastIdRef.current })
      } else {
        toast.error("Couldn’t fetch the title. Please type it in.", {
          id: toastIdRef.current,
        })
      }
    },
    onError: (err) => {
      toast.error(
        getApiErrorMessage(err, "Could not fetch YouTube Music details."),
        { id: toastIdRef.current }
      )
    },
  })

  const saveMutation = useMutation({
    mutationFn: saveAdminSong,
    onMutate: () => {
      toastIdRef.current = toast.loading("Saving song...")
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(adminQueryKeys.songs, updated)
      onSongsUpdated()
      toast.success("Song of the Day saved.", { id: toastIdRef.current })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "Failed to save song."), {
        id: toastIdRef.current,
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteAdminSong,
    onMutate: () => {
      toastIdRef.current = toast.loading("Removing song...")
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(adminQueryKeys.songs, updated)
      onSongsUpdated()
      toast.success("Song removed.", { id: toastIdRef.current })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "Failed to delete song."), {
        id: toastIdRef.current,
      })
    },
  })

  const blankValues = (): DailySongFormValues => ({
    id: undefined,
    songDate: todayKey,
    title: "",
    artist: "",
    url: "",
    thumbnailUrl: "",
    note: "",
  })
  // Loaded record lives in state so re-renders don't revert the form
  const [defaults, setDefaults] = React.useState(() =>
    todaySong ? { ...todaySong } : blankValues()
  )
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<number | null>(
    null
  )

  const form = useAppForm({
    defaultValues: defaults,
    validators: { onSubmit: dailySongSchema },
    onSubmit: async ({ value }) => {
      const updated = await saveMutation.mutateAsync(value).catch(() => null)
      const saved = updated?.find((s) => s.songDate === value.songDate)
      if (saved) loadValues(saved)
    },
    onSubmitInvalid: ({ formApi }) => {
      const firstErr = Object.values(formApi.state.fieldMeta)
        .flatMap((m) => m?.errors ?? [])
        .find(Boolean)
      const msg =
        typeof firstErr === "string"
          ? firstErr
          : firstErr && typeof firstErr === "object" && "message" in firstErr
            ? String((firstErr as { message?: unknown }).message)
            : "Please check the highlighted song fields."
      toast.error(msg)
    },
  })

  const loadValues = (values: DailySongFormValues) => {
    setDefaults(values)
    form.reset(values)
  }

  const handleLoadIntoForm = (song: DailySong) => loadValues({ ...song })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-tg-border pb-4">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-tg-strong">
            Song of the Day
          </h1>
          <p className="mt-1 text-xs text-tg-muted">
            Paste a YouTube Music link to auto-fill details. Saving for an
            existing date updates that day’s pick.
          </p>
        </div>

        <Link
          href="/songs"
          target="_blank"
          className="tg-button tg-button-secondary tg-button-small"
        >
          <span>View /songs</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Add / Update Form */}
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          e.stopPropagation()
          void form.handleSubmit()
        }}
        className="tg-card p-5"
      >
        <FieldGroup>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <form.AppField name="url">
                {(field) => (
                  <field.TextField
                    label="YouTube Music Link (or shared text)"
                    placeholder="https://music.youtube.com/watch?v=..."
                    required
                  />
                )}
              </form.AppField>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={lookupMutation.isPending}
              onClick={() => {
                const rawUrl = form.state.values.url.trim()
                if (!rawUrl) {
                  toast.error("Paste a YouTube Music link first.")
                  return
                }
                lookupMutation.mutate(rawUrl)
              }}
              className="h-8 shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                {lookupMutation.isPending ? "Fetching..." : "Fetch Info"}
              </span>
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[160px_1fr_1fr]">
            <form.AppField name="songDate">
              {(field) => <field.TextField label="Date" type="date" required />}
            </form.AppField>
            <form.AppField name="title">
              {(field) => (
                <field.TextField
                  label="Track Title"
                  placeholder="Midnight City"
                  required
                />
              )}
            </form.AppField>
            <form.AppField name="artist">
              {(field) => <field.TextField label="Artist" placeholder="M83" />}
            </form.AppField>
          </div>

          <div className="flex flex-wrap items-end gap-4">
            <form.Subscribe
              selector={(s) => ({
                thumb: s.values.thumbnailUrl,
                title: s.values.title,
              })}
            >
              {({ thumb, title }) =>
                thumb ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={thumb}
                    alt={title || "Album art"}
                    className="h-14 w-14 shrink-0 rounded-lg border border-tg-border object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-dashed border-tg-border bg-tg-bg text-tg-muted">
                    <Music2 className="h-5 w-5" />
                  </div>
                )
              }
            </form.Subscribe>

            <div className="min-w-[220px] flex-1">
              <form.AppField name="thumbnailUrl">
                {(field) => (
                  <field.TextField
                    label="Thumbnail URL (auto-filled)"
                    placeholder="https://i.ytimg.com/..."
                  />
                )}
              </form.AppField>
            </div>
          </div>

          <form.AppField name="note">
            {(field) => (
              <field.TextareaField
                label="Short Note (optional)"
                rows={2}
                placeholder="Why this track is on repeat today..."
              />
            )}
          </form.AppField>

          <div className="flex items-center justify-end">
            <form.AppForm>
              <form.SubmitButton
                loadingLabel="Saving..."
                disabled={saveMutation.isPending}
              >
                <span className="flex items-center justify-center gap-2">
                  <Save className="h-3.5 w-3.5" />
                  <span>Save Song</span>
                </span>
              </form.SubmitButton>
            </form.AppForm>
          </div>
        </FieldGroup>
      </form>

      {/* Previous Songs List */}
      <section className="tg-card space-y-3 p-5">
        <div className="flex items-center justify-between border-b border-tg-border pb-3">
          <h2 className="font-heading text-base font-bold text-tg-strong">
            History ({songs.length})
          </h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => loadValues(blankValues())}
          >
            New Entry
          </Button>
        </div>

        {songs.length === 0 ? (
          <p className="py-6 text-center text-sm text-tg-muted">
            No songs saved yet. Paste a YouTube Music link above to add today’s
            song.
          </p>
        ) : (
          <div className="space-y-2">
            {songs.map((song) => (
              <div
                key={song.id}
                className="flex items-center gap-3 rounded-lg border border-tg-border bg-tg-bg/60 p-2.5"
              >
                {song.thumbnailUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={song.thumbnailUrl}
                    alt={song.title}
                    className="h-10 w-10 shrink-0 rounded-md border border-tg-border object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-tg-border bg-tg-card text-tg-accent">
                    <Music2 className="h-4 w-4" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-tg-strong">
                    {song.title}
                  </div>
                  <div className="truncate font-mono text-[11px] text-tg-muted">
                    {song.songDate}
                    {song.artist ? ` · ${song.artist}` : ""}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => handleLoadIntoForm(song)}
                    title="Edit song"
                    aria-label={`Edit ${song.title}`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={deleteMutation.isPending}
                    onClick={() => {
                      if (confirmDeleteId !== song.id) {
                        setConfirmDeleteId(song.id)
                        return
                      }
                      setConfirmDeleteId(null)
                      // Drop the id so a later save doesn't target a deleted row
                      if (form.state.values.id === song.id) {
                        loadValues(blankValues())
                      }
                      deleteMutation.mutate(song.id)
                    }}
                    title="Delete song"
                    aria-label={`Delete ${song.title}`}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    {confirmDeleteId === song.id ? (
                      <span className="text-[10px] font-semibold text-destructive">
                        Sure?
                      </span>
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
