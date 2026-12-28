import crypto from "node:crypto"
import { NextResponse } from "next/server"

import { getDb } from "@/lib/db"

const ALLOWED_KINDS = new Set(["education", "experience", "hero"])

function parseDataUrl(
  dataUrl: string
): { mime: string; buffer: Buffer } | null {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/)
  if (!match) return null
  const [, mime, b64] = match
  return {
    mime,
    buffer: Buffer.from(b64, "base64"),
  }
}

export async function GET(
  request: Request,
  context: { params: Promise<{ kind: string; id: string }> }
) {
  const { kind, id } = await context.params
  if (!ALLOWED_KINDS.has(kind)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  const numericId = Number(id)
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Invalid media id" }, { status: 400 })
  }

  const sql = await getDb()
  let rawUrl = ""

  if (kind === "education") {
    const rows = (await sql`
      SELECT logo_url FROM education WHERE id = ${numericId}
    `) as Array<{ logo_url: string }>
    rawUrl = rows[0]?.logo_url ?? ""
  } else if (kind === "experience") {
    const rows = (await sql`
      SELECT logo_url FROM experience WHERE id = ${numericId}
    `) as Array<{ logo_url: string }>
    rawUrl = rows[0]?.logo_url ?? ""
  } else {
    const rows = (await sql`
      SELECT hero_illustration_url FROM profile_settings WHERE id = 1
    `) as Array<{ hero_illustration_url: string }>
    rawUrl = rows[0]?.hero_illustration_url ?? ""
  }

  if (!rawUrl) {
    return NextResponse.json({ error: "Media not found" }, { status: 404 })
  }

  if (rawUrl.startsWith("http://") || rawUrl.startsWith("https://")) {
    return NextResponse.redirect(rawUrl, 302)
  }

  const parsed = parseDataUrl(rawUrl)
  if (!parsed) {
    return NextResponse.json({ error: "Unsupported media" }, { status: 404 })
  }

  const etag = `"${crypto.createHash("sha256").update(parsed.buffer).digest("hex").slice(0, 16)}"`
  if (request.headers.get("if-none-match") === etag) {
    return new NextResponse(null, { status: 304, headers: { ETag: etag } })
  }

  const hasVersion = new URL(request.url).searchParams.has("v")

  return new NextResponse(new Uint8Array(parsed.buffer), {
    status: 200,
    headers: {
      "Content-Type": parsed.mime,
      "Content-Length": String(parsed.buffer.byteLength),
      "Cache-Control": hasVersion
        ? "public, max-age=31536000, immutable"
        : "public, s-maxage=3600, stale-while-revalidate=86400",
      ETag: etag,
      "X-Content-Type-Options": "nosniff",
    },
  })
}
