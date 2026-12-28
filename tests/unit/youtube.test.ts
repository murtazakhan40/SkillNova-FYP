import { describe, it, expect } from "vitest";
import {
  extractYouTubeVideoId,
  isSafeEmbedUrl,
  isYouTubeUrl,
  parseYouTubeStartTime,
  parseYouTubeUrl,
} from "@/lib/youtube";

describe("youtube helper", () => {
  it("extracts video ID from standard, short, mobile, shorts, live, and embed links", () => {
    expect(extractYouTubeVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeVideoId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeVideoId("https://m.youtube.com/watch?v=dQw4w9WgXcQ&list=PL123")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeVideoId("https://www.youtube.com/shorts/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeVideoId("https://www.youtube.com/live/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeVideoId("https://www.youtube.com/embed/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeVideoId("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
  });

  it("rejects non-YouTube URLs and invalid IDs", () => {
    expect(extractYouTubeVideoId("https://vimeo.com/123456789")).toBeNull();
    expect(extractYouTubeVideoId("https://www.youtube.com/watch?v=short")).toBeNull();
    expect(extractYouTubeVideoId("javascript:alert(1)")).toBeNull();
    expect(extractYouTubeVideoId("")).toBeNull();
    expect(extractYouTubeVideoId(null)).toBeNull();
  });

  it("parses start timestamps into seconds", () => {
    expect(parseYouTubeStartTime("90")).toBe(90);
    expect(parseYouTubeStartTime("90s")).toBe(90);
    expect(parseYouTubeStartTime("2m30s")).toBe(150);
    expect(parseYouTubeStartTime("1h2m3s")).toBe(3723);
    expect(parseYouTubeStartTime(null)).toBe(0);
  });

  it("builds privacy-enhanced embedUrl and creator attribution watchUrl", () => {
    const parsed = parseYouTubeUrl("https://youtu.be/dQw4w9WgXcQ?t=1m30s");
    expect(parsed).not.toBeNull();
    expect(parsed?.videoId).toBe("dQw4w9WgXcQ");
    expect(parsed?.startSeconds).toBe(90);
    expect(parsed?.embedUrl).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1&start=90"
    );
    expect(parsed?.watchUrl).toBe("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=90s");
    expect(parsed?.thumbnailUrl).toBe("https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg");
  });

  it("checks safe embed URLs properly", () => {
    expect(isYouTubeUrl("https://youtu.be/dQw4w9WgXcQ")).toBe(true);
    expect(isSafeEmbedUrl("https://youtu.be/dQw4w9WgXcQ")).toBe(true);
    expect(isSafeEmbedUrl("https://player.vimeo.com/video/123")).toBe(true);
    expect(isSafeEmbedUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeEmbedUrl("http://insecure.example.com/v")).toBe(false);
  });
});
