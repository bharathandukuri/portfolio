import { NextResponse } from "next/server"

import { requireAdminRequest } from "@/lib/admin-auth"
import {
  deleteResume,
  getResumeMeta,
  MAX_RESUME_BYTES,
  saveExternalResume,
  saveUploadedResume,
} from "@/lib/resume-repo"
import { resumeExternalUrlSchema } from "@/lib/schemas"

export async function GET() {
  const unauthorized = await requireAdminRequest()
  if (unauthorized) return unauthorized

  return NextResponse.json({ resume: await getResumeMeta() })
}

export async function POST(request: Request) {
  const unauthorized = await requireAdminRequest()
  if (unauthorized) return unauthorized

  try {
    const contentType = request.headers.get("content-type") ?? ""

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData()
      const file = formData.get("file")

      if (!(file instanceof File)) {
        return NextResponse.json(
          { error: "Choose a PDF file to upload." },
          { status: 400 }
        )
      }

      if (file.size > MAX_RESUME_BYTES) {
        return NextResponse.json(
          { error: "PDF exceeds the 4 MB size limit." },
          { status: 400 }
        )
      }

      const arrayBuffer = await file.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)
      const resume = await saveUploadedResume({
        filename: file.name || "resume.pdf",
        buffer,
      })

      return NextResponse.json({ resume })
    }

    const raw = await request.json()
    const parsed = resumeExternalUrlSchema.safeParse(raw)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid resume link." },
        { status: 400 }
      )
    }

    const resume = await saveExternalResume(parsed.data)
    return NextResponse.json({ resume })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save resume." },
      { status: 400 }
    )
  }
}

export async function DELETE() {
  const unauthorized = await requireAdminRequest()
  if (unauthorized) return unauthorized

  try {
    await deleteResume()
    return NextResponse.json({ resume: null })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete resume." },
      { status: 400 }
    )
  }
}
