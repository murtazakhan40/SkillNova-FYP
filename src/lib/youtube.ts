export interface ParsedYouTubeVideo {
  videoId: string;
  embedUrl: string;
  watchUrl: string;
  thumbnailUrl: string;
  startSeconds: number;
}

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Parses YouTube timestamp strings like "90", "90s", "1m30s", "1h2m3s" into seconds.
 */
export function parseYouTubeStartTime(raw: string | null | undefined): number {
  if (!raw) return 0;
  const trimmed = raw.trim().toLowerCase();
  if (/^\d+$/.test(trimmed)) {
    return parseInt(trimmed, 10);
  }
  let total = 0;
  const match = trimmed.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  if (match) {
    const hours = match[1] ? parseInt(match[1], 10) : 0;
    const mins = match[2] ? parseInt(match[2], 10) : 0;
    const secs = match[3] ? parseInt(match[3], 10) : 0;
    total = hours * 3600 + mins * 60 + secs;
  }
  return total;
}

/**
 * Extracts a valid 11-character YouTube video ID from common YouTube link formats:
 * - https://www.youtube.com/watch?v=VIDEO_ID
 * - https://youtu.be/VIDEO_ID
 * - https://www.youtube.com/shorts/VIDEO_ID
 * - https://www.youtube.com/live/VIDEO_ID
 * - https://www.youtube.com/embed/VIDEO_ID
 * - https://www.youtube-nocookie.com/embed/VIDEO_ID
 * - https://m.youtube.com/watch?v=VIDEO_ID
 */
export function extractYouTubeVideoId(rawUrl: string | null | undefined): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  const pathParts = parsed.pathname.split("/").filter(Boolean);

  let candidate: string | null = null;

  if (host === "youtu.be") {
    candidate = pathParts[0] || null;
  } else if (
    host === "youtube.com" ||
    host === "m.youtube.com" ||
    host === "youtube-nocookie.com"
  ) {
    if (parsed.pathname === "/watch") {
      candidate = parsed.searchParams.get("v");
    } else if (
      pathParts[0] === "embed" ||
      pathParts[0] === "shorts" ||
      pathParts[0] === "live" ||
      pathParts[0] === "v"
    ) {
      candidate = pathParts[1] || null;
    }
  }

  if (!candidate || !YOUTUBE_ID_REGEX.test(candidate)) {
    return null;
  }
  return candidate;
}

/**
 * Parses a YouTube URL into a privacy-enhanced embed URL (`youtube-nocookie.com`),
 * canonical watch URL for creator attribution, thumbnail URL, and optional start offset.
 */
export function parseYouTubeUrl(rawUrl: string | null | undefined): ParsedYouTubeVideo | null {
  const videoId = extractYouTubeVideoId(rawUrl);
  if (!videoId || !rawUrl) return null;

  let startSeconds = 0;
  try {
    const parsed = new URL(rawUrl.trim());
    startSeconds = parseYouTubeStartTime(
      parsed.searchParams.get("t") || parsed.searchParams.get("start")
    );
  } catch {
    startSeconds = 0;
  }

  const embedParams = new URLSearchParams({
    rel: "0",
    modestbranding: "1",
  });
  if (startSeconds > 0) {
    embedParams.set("start", String(startSeconds));
  }

  const watchUrl =
    startSeconds > 0
      ? `https://www.youtube.com/watch?v=${videoId}&t=${startSeconds}s`
      : `https://www.youtube.com/watch?v=${videoId}`;

  return {
    videoId,
    embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?${embedParams.toString()}`,
    watchUrl,
    thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    startSeconds,
  };
}

export function isYouTubeUrl(rawUrl: string | null | undefined): boolean {
  return extractYouTubeVideoId(rawUrl) !== null;
}

export function isSafeEmbedUrl(rawUrl: string | null | undefined): boolean {
  if (!rawUrl) return false;
  if (isYouTubeUrl(rawUrl)) return true;
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}
