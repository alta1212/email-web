export type Media = { kind: "image" | "video"; type: string };

// Only formats browsers can play. SVG is left out because it can hold scripts.
const BY_EXTENSION: Record<string, Media> = {
  png: { kind: "image", type: "image/png" },
  jpg: { kind: "image", type: "image/jpeg" },
  jpeg: { kind: "image", type: "image/jpeg" },
  gif: { kind: "image", type: "image/gif" },
  webp: { kind: "image", type: "image/webp" },
  avif: { kind: "image", type: "image/avif" },
  bmp: { kind: "image", type: "image/bmp" },
  mp4: { kind: "video", type: "video/mp4" },
  m4v: { kind: "video", type: "video/mp4" },
  // Browsers refuse the QuickTime type but play most .mov files as MP4.
  mov: { kind: "video", type: "video/mp4" },
  webm: { kind: "video", type: "video/webm" },
  ogv: { kind: "video", type: "video/ogg" },
};

/** How to preview a file, or null when it can only be downloaded. */
export function mediaOf(filename: string, mimeType: string): Media | null {
  const extension = filename.split(".").pop()?.toLowerCase() ?? "";
  return (
    Object.values(BY_EXTENSION).find(
      ({ type }) => type === mimeType.toLowerCase(),
    ) ??
    BY_EXTENSION[extension] ??
    null
  );
}
