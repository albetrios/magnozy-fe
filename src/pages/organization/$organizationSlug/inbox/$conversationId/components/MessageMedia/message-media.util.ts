/** Meta's attachment types that are a video before anything is loaded. */
const VIDEO_TYPES = new Set(['video', 'ig_reel', 'reel']);

/** Whether Meta's attachment type (or the link itself) says video. */
export function isVideoMedia({
  type,
  url,
}: {
  type: string;
  url: string | null;
}): boolean {
  if (VIDEO_TYPES.has(type)) return true;
  return url !== null && /\.(mp4|mov|webm)(\?|$)/i.test(url);
}
