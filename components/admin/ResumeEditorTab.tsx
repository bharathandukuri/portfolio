"use client"

import * as React from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  Download,
  ExternalLink,
  FileText,
  Link2,
  Trash2,
  Upload,
} from "lucide-react"
import { toast } from "sonner"

import { useAppForm } from "@/components/form/app-form"
import { Button } from "@/components/ui/button"
import { FieldGroup } from "@/components/ui/field"
import {
  adminQueryKeys,
  deleteAdminResume,
  getApiErrorMessage,
  saveAdminResumeLink,
  uploadAdminResume,
} from "@/lib/api-client"
import type { ResumeMeta } from "@/lib/resume-repo"
import { resumeExternalUrlSchema } from "@/lib/schemas"

const MAX_BYTES = 4 * 1024 * 1024

interface ResumeEditorTabProps {
  resume: ResumeMeta | null
  onResumeUpdated: () => void
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "—"
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function formatUpdatedAt(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

export function ResumeEditorTab({
  resume,
  onResumeUpdated,
}: ResumeEditorTabProps) {
  const queryClient = useQueryClient()
  const [dragging, setDragging] = React.useState(false)
  const toastIdRef = React.useRef<string | number | undefined>(undefined)

  const syncAfterChange = (next: ResumeMeta | null) => {
    queryClient.setQueryData(adminQueryKeys.resume, next)
    void queryClient.invalidateQueries({ queryKey: adminQueryKeys.profile })
    onResumeUpdated()
  }

  const uploadMutation = useMutation({
    mutationFn: uploadAdminResume,
    onMutate: () => {
      toastIdRef.current = toast.loading("Uploading PDF...")
    },
    onSuccess: (next) => {
      syncAfterChange(next)
      toast.success(`Uploaded ${next.filename}.`, { id: toastIdRef.current })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "Failed to upload resume PDF."), {
        id: toastIdRef.current,
      })
    },
  })

  const linkMutation = useMutation({
    mutationFn: saveAdminResumeLink,
    onMutate: () => {
      toastIdRef.current = toast.loading("Saving resume link...")
    },
    onSuccess: (next) => {
      syncAfterChange(next)
      toast.success("Resume link saved.", { id: toastIdRef.current })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "Failed to save resume link."), {
        id: toastIdRef.current,
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteAdminResume,
    onMutate: () => {
      toastIdRef.current = toast.loading("Removing resume...")
    },
    onSuccess: () => {
      syncAfterChange(null)
      toast.success("Resume removed.", { id: toastIdRef.current })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "Failed to remove resume."), {
        id: toastIdRef.current,
      })
    },
  })

  const linkForm = useAppForm({
    defaultValues: {
      url: resume?.sourceType === "url" ? resume.externalUrl : "",
      label: resume?.sourceType === "url" ? resume.filename : "Bharath_CV.pdf",
    },
    validators: { onSubmit: resumeExternalUrlSchema },
    onSubmit: async ({ value }) => {
      await linkMutation.mutateAsync(value).catch(() => null)
    },
    onSubmitInvalid: ({ formApi }) => {
      const firstError = Object.values(formApi.state.fieldMeta)
        .flatMap((meta) => meta?.errors ?? [])
        .find(Boolean)
      const msg =
        typeof firstError === "string"
          ? firstError
          : firstError &&
              typeof firstError === "object" &&
              "message" in firstError
            ? String((firstError as { message?: unknown }).message)
            : "Enter a valid resume URL."
      toast.error(msg)
    },
  })

  const validateAndUpload = (file: File | undefined) => {
    if (!file) return
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf")
    if (!isPdf) {
      toast.error("Please select a PDF file (.pdf).")
      return
    }
    if (file.size === 0) {
      toast.error("The selected PDF file is empty.")
      return
    }
    if (file.size > MAX_BYTES) {
      toast.error("PDF exceeds the 4 MB size limit.")
      return
    }
    uploadMutation.mutate(file)
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    validateAndUpload(file)
  }

  const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault()
    setDragging(false)
    const file = event.dataTransfer.files?.[0]
    validateAndUpload(file)
  }

  const isBusy =
    uploadMutation.isPending ||
    linkMutation.isPending ||
    deleteMutation.isPending

  const previewUrl = resume
    ? `/api/resume?v=${encodeURIComponent(resume.updatedAt)}`
    : ""

  return (
    <div className="space-y-6">
      <div className="border-b border-tg-border pb-4">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-tg-strong">
          CV / Resume
        </h1>
        <p className="mt-1 text-xs text-tg-muted">
          Upload a PDF (max 4 MB) or attach an external link. Visitors can open
          it directly from your sidebar, hero card, and command search.
        </p>
      </div>

      {/* Current Attached Resume */}
      <section className="tg-card space-y-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-tg-border bg-tg-bg text-tg-accent">
              <FileText className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <h2 className="truncate font-heading text-base font-bold text-tg-strong">
                {resume ? resume.filename : "No resume attached"}
              </h2>
              {resume ? (
                <p className="mt-0.5 font-mono text-[11px] text-tg-muted">
                  {resume.sourceType === "upload"
                    ? `Uploaded PDF · ${formatBytes(resume.sizeBytes)}`
                    : "External link"}{" "}
                  · Updated {formatUpdatedAt(resume.updatedAt)}
                </p>
              ) : (
                <p className="mt-0.5 text-xs text-tg-muted">
                  Resume buttons stay hidden on your public site until you
                  upload a PDF or attach a link.
                </p>
              )}
            </div>
          </div>

          {resume && (
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={previewUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-tg-border bg-tg-bg px-3 text-xs font-medium text-tg-strong transition-colors hover:border-tg-accent hover:text-tg-accent"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Open</span>
              </a>

              {resume.sourceType === "upload" && (
                <a
                  href="/api/resume?download=1"
                  download={resume.filename}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-tg-border bg-tg-bg px-3 text-xs font-medium text-tg-strong transition-colors hover:border-tg-accent hover:text-tg-accent"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download</span>
                </a>
              )}

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isBusy}
                onClick={() => deleteMutation.mutate()}
                className="text-muted-foreground hover:border-destructive hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove</span>
              </Button>
            </div>
          )}
        </div>

        {resume?.sourceType === "url" && resume.externalUrl && (
          <div className="rounded-lg border border-tg-border bg-tg-bg/60 px-3 py-2 font-mono text-xs break-all text-tg-muted">
            {resume.externalUrl}
          </div>
        )}
      </section>

      {/* Upload & External Link Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="tg-card space-y-3 p-5">
          <div>
            <h2 className="font-heading text-base font-bold text-tg-strong">
              Upload PDF File
            </h2>
            <p className="mt-0.5 text-xs text-tg-muted">
              Stored securely in your database and served at{" "}
              <code className="font-mono text-tg-accent">/api/resume</code>.
            </p>
          </div>

          <label
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`flex min-h-[168px] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
              dragging
                ? "border-tg-accent bg-tg-accent/10"
                : "border-tg-border bg-tg-bg/50 hover:border-tg-accent/70"
            } ${isBusy ? "pointer-events-none opacity-60" : ""}`}
          >
            <Upload className="h-6 w-6 text-tg-accent" />
            <span className="text-sm font-medium text-tg-strong">
              {uploadMutation.isPending
                ? "Uploading PDF..."
                : "Drop your PDF here, or click to browse"}
            </span>
            <span className="font-mono text-[11px] text-tg-muted">
              PDF only · max 4 MB
            </span>
            <input
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              disabled={isBusy}
              onChange={handleFileChange}
            />
          </label>
        </section>

        <section className="tg-card space-y-4 p-5">
          <div>
            <h2 className="font-heading text-base font-bold text-tg-strong">
              Or Attach External Link
            </h2>
            <p className="mt-0.5 text-xs text-tg-muted">
              Link to a Google Drive, Dropbox, or hosted PDF instead of
              uploading.
            </p>
          </div>

          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              e.stopPropagation()
              void linkForm.handleSubmit()
            }}
          >
            <FieldGroup>
              <linkForm.AppField name="url">
                {(field) => (
                  <field.InputGroupField
                    label="Resume URL"
                    placeholder="https://drive.google.com/file/d/..."
                    startAddon={<Link2 className="size-4" />}
                    required
                  />
                )}
              </linkForm.AppField>

              <linkForm.AppField name="label">
                {(field) => (
                  <field.TextField
                    label="Display Label"
                    placeholder="Bharath_CV.pdf"
                  />
                )}
              </linkForm.AppField>

              <linkForm.AppForm>
                <linkForm.SubmitButton
                  loadingLabel="Saving..."
                  disabled={isBusy}
                >
                  Save Resume Link
                </linkForm.SubmitButton>
              </linkForm.AppForm>
            </FieldGroup>
          </form>
        </section>
      </div>

      {/* Inline PDF Preview (Uploaded PDFs) */}
      {resume?.sourceType === "upload" && (
        <section className="tg-card hidden space-y-3 p-5 md:block">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-base font-bold text-tg-strong">
              Preview
            </h2>
            <span className="font-mono text-[11px] text-tg-muted">
              {resume.filename}
            </span>
          </div>
          <div className="overflow-hidden rounded-lg border border-tg-border bg-tg-bg">
            <iframe
              key={previewUrl}
              src={previewUrl}
              title="Resume PDF preview"
              className="h-[680px] w-full"
            />
          </div>
        </section>
      )}
    </div>
  )
}
