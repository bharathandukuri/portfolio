export interface ParsedYtMusicLink {
  videoId: string
  canonicalUrl: string
  youtubeUrl: string
  thumbnailUrl: string
}

export interface YtMusicMetadata {
  title: string
  artist: string
  url: string
  thumbnailUrl: string
}

const YT_URL_REGEX =
  /https?:\/\/(?:music\.youtube\.com|www\.youtube\.com|m\.youtube\.com|youtube\.com|youtu\.be)[^\s"'<>)]+/i

const VIDEO_ID_PATTERNS = [
  /[?&]v=([A-Za-z0-9_-]{11})/,
  /youtu\.be\/([A-Za-z0-9_-]{11})/,
  /youtube\.com\/shorts\/([A-Za-z0-9_-]{11})/,
  /youtube\.com\/embed\/([A-Za-z0-9_-]{11})/,
]

export function extractYtMusicUrl(...inputs: Array<string | undefined | null>): string | null {
  for (const input of inputs) {
    if (!input) continue
    const match = input.match(YT_URL_REGEX)
    if (match?.[0]) {
      return match[0].replace(/[.,;!?]+$/, "")
    }
  }
  return null
}

export function parseYtMusicUrl(rawUrl: string): ParsedYtMusicLink | null {
  const cleaned = extractYtMusicUrl(rawUrl) ?? rawUrl.trim()
  if (!cleaned) return null

  let videoId: string | null = null
  for (const pattern of VIDEO_ID_PATTERNS) {
    const match = cleaned.match(pattern)
    if (match?.[1]) {
      videoId = match[1]
      break
    }
  }

  if (!videoId) {
    return null
  }

  return {
    videoId,
    canonicalUrl: `https://music.youtube.com/watch?v=${videoId}`,
    youtubeUrl: `https://www.youtube.com/watch?v=${videoId}`,
    thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
  }
}

function cleanArtistName(raw: string): string {
  return raw
    .replace(/\s*-\s*Topic$/i, "")
    .replace(/\s*VEVO$/i, "")
    .trim()
}

export async function lookupYtMusicMetadata(
  rawUrl: string
): Promise<YtMusicMetadata> {
  const parsed = parseYtMusicUrl(rawUrl)
  if (!parsed) {
    throw new Error(
      "Enter a valid YouTube Music or YouTube song link (e.g. https://music.youtube.com/watch?v=...)."
    )
  }

  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(parsed.youtubeUrl)}&format=json`
    const response = await fetch(oembedUrl, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(6000),
    })

    if (response.ok) {
      const data = (await response.json()) as {
        title?: string
        author_name?: string
        thumbnail_url?: string
      }

      const rawTitle = (data.title ?? "").trim()
      const rawAuthor = cleanArtistName(data.author_name ?? "")

      // Many YouTube titles are "Artist - Track Title"
      let title = rawTitle || "Untitled Track"
      let artist = rawAuthor

      if (!artist && rawTitle.includes(" - ")) {
        const [maybeArtist, ...rest] = rawTitle.split(" - ")
        artist = maybeArtist.trim()
        title = rest.join(" - ").trim()
      }

      return {
        title,
        artist,
        url: parsed.canonicalUrl,
        thumbnailUrl: data.thumbnail_url || parsed.thumbnailUrl,
      }
    }
  } catch {
    // Graceful fallback when oEmbed is unreachable
  }

  return {
    title: "Song of the Day",
    artist: "",
    url: parsed.canonicalUrl,
    thumbnailUrl: parsed.thumbnailUrl,
  }
}

export function getTodaySongDate(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date())
}
