import { NextResponse } from "next/server"

import { getResumeFile } from "@/lib/resume-repo"

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  const resume = await getResumeFile()
  if (!resume) {
    return NextResponse.json(
      { error: "No resume has been uploaded yet." },
      { status: 404 }
    )
  }

  if (resume.sourceType === "url" && resume.externalUrl) {
    return NextResponse.redirect(resume.externalUrl, 302)
  }

  if (!resume.contentBase64) {
    return NextResponse.json(
      { error: "Resume file content is missing." },
      { status: 404 }
    )
  }

  const { searchParams } = new URL(request.url)
  const download = searchParams.get("download") === "1"
  const hasVersion = searchParams.has("v") && !download
  const buffer = Buffer.from(resume.contentBase64, "base64")
  const disposition = download ? "attachment" : "inline"

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": resume.mimeType || "application/pdf",
      "Content-Length": String(buffer.byteLength),
      "Content-Disposition": `${disposition}; filename="${resume.filename}"`,
      "Cache-Control": hasVersion
        ? "public, max-age=31536000, immutable"
        : "no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  })
}
