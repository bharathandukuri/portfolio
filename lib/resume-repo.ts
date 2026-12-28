import { revalidatePath, revalidateTag } from "next/cache"

import { getDb } from "./db"

export const MAX_RESUME_BYTES = 4 * 1024 * 1024 // 4 MB

export interface ResumeMeta {
  sourceType: "upload" | "url"
  filename: string
  mimeType: string
  sizeBytes: number
  externalUrl: string
  updatedAt: string
}

export interface ResumeFileRecord extends ResumeMeta {
  contentBase64: string
}

interface ResumeMetaRow {
  source_type: string
  filename: string
  mime_type: string
  size_bytes: number
  external_url: string
  updated_at: string | Date
}

interface ResumeFileRow extends ResumeMetaRow {
  content_base64: string
}

export function sanitizeResumeFilename(raw: string): string {
  const base = raw.split(/[/\\]/).pop() ?? "resume.pdf"
  const cleaned = base
    .replace(/[\r\n"]/g, "")
    .replace(/[^a-zA-Z0-9._\-() ]+/g, "-")
    .replace(/\s+/g, " ")
    .trim()
  if (!cleaned) return "resume.pdf"
  return cleaned.toLowerCase().endsWith(".pdf") ? cleaned : `${cleaned}.pdf`
}

function toResumeMeta(row: ResumeMetaRow): ResumeMeta {
  return {
    sourceType: row.source_type === "url" ? "url" : "upload",
    filename: row.filename,
    mimeType: row.mime_type || "application/pdf",
    sizeBytes: Number(row.size_bytes ?? 0),
    externalUrl: row.external_url || "",
    updatedAt:
      row.updated_at instanceof Date
        ? row.updated_at.toISOString()
        : String(row.updated_at),
  }
}

export function isPdfBuffer(buffer: Buffer): boolean {
  return buffer.length >= 5 && buffer.subarray(0, 5).toString("ascii") === "%PDF-"
}

function revalidateResumeRoutes() {
  revalidateTag("portfolio", { expire: 0 })
  revalidatePath("/", "layout")
  revalidatePath("/")
  revalidatePath("/api/resume")
}

export async function getResumeMeta(): Promise<ResumeMeta | null> {
  const sql = await getDb()
  const rows = (await sql`
    SELECT source_type, filename, mime_type, size_bytes, external_url, updated_at
    FROM resume_file
    WHERE id = 1
  `) as unknown as ResumeMetaRow[]

  const row = rows[0]
  if (!row) return null
  return toResumeMeta(row)
}

export async function getResumeFile(): Promise<ResumeFileRecord | null> {
  const sql = await getDb()
  const rows = (await sql`
    SELECT source_type, filename, mime_type, size_bytes, content_base64, external_url, updated_at
    FROM resume_file
    WHERE id = 1
  `) as unknown as ResumeFileRow[]

  const row = rows[0]
  if (!row) return null
  return {
    ...toResumeMeta(row),
    contentBase64: row.content_base64 || "",
  }
}

export async function saveUploadedResume(input: {
  filename: string
  buffer: Buffer
}): Promise<ResumeMeta> {
  if (input.buffer.length === 0) {
    throw new Error("The selected PDF file is empty.")
  }
  if (input.buffer.length > MAX_RESUME_BYTES) {
    throw new Error("PDF exceeds the 4 MB size limit.")
  }
  if (!isPdfBuffer(input.buffer)) {
    throw new Error("Only valid PDF files are supported.")
  }

  const sql = await getDb()
  const filename = sanitizeResumeFilename(input.filename)
  const contentBase64 = input.buffer.toString("base64")

  await sql`
    INSERT INTO resume_file (
      id, source_type, filename, mime_type, size_bytes,
      content_base64, external_url, updated_at
    ) VALUES (
      1, 'upload', ${filename}, 'application/pdf', ${input.buffer.length},
      ${contentBase64}, '', NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      source_type = 'upload',
      filename = EXCLUDED.filename,
      mime_type = 'application/pdf',
      size_bytes = EXCLUDED.size_bytes,
      content_base64 = EXCLUDED.content_base64,
      external_url = '',
      updated_at = NOW()
  `

  revalidateResumeRoutes()
  const meta = await getResumeMeta()
  if (!meta) {
    throw new Error("Failed to save resume metadata.")
  }
  return meta
}

export async function saveExternalResume(input: {
  url: string
  label?: string
}): Promise<ResumeMeta> {
  const url = input.url.trim()
  const filename = input.label?.trim() || "Resume (External Link)"
  const sql = await getDb()

  await sql`
    INSERT INTO resume_file (
      id, source_type, filename, mime_type, size_bytes,
      content_base64, external_url, updated_at
    ) VALUES (
      1, 'url', ${filename}, 'application/pdf', 0,
      '', ${url}, NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      source_type = 'url',
      filename = EXCLUDED.filename,
      mime_type = 'application/pdf',
      size_bytes = 0,
      content_base64 = '',
      external_url = EXCLUDED.external_url,
      updated_at = NOW()
  `

  revalidateResumeRoutes()
  const meta = await getResumeMeta()
  if (!meta) {
    throw new Error("Failed to save resume link.")
  }
  return meta
}

export async function deleteResume(): Promise<void> {
  const sql = await getDb()
  await sql`DELETE FROM resume_file WHERE id = 1`
  revalidateResumeRoutes()
}
