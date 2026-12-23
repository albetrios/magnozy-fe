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

/** The room between a larger view and what it shows (px). */
export const PREVIEW_GAP_PX = 12;

/** Which side a larger view opens on, and how far from its trigger. */
export interface PreviewPlacement {
  side: 'left' | 'right';
  sideOffset: number;
}

/** Where a larger view opens by default: to the right, the gap away (it flips where there is no room). */
export const DEFAULT_PREVIEW_PLACEMENT: PreviewPlacement = {
  side: 'right',
  sideOffset: PREVIEW_GAP_PX,
};

/** A box's horizontal edges, as `getBoundingClientRect` gives them. */
interface HorizontalEdges {
  left: number;
  right: number;
}

/**
 * Where a grid tile's larger view opens (lane 12 #5): beside the whole grid, never over another
 * tile — on the side of the grid with more room in the viewport, offset from the tile past the
 * grid's edge on that side. Over a neighbour, the open card would catch the pointer on its way
 * to that tile, whose own view would never open.
 */
export function previewPlacementBeside({
  tile,
  area,
  viewportWidth,
}: {
  tile: HorizontalEdges;
  area: HorizontalEdges;
  viewportWidth: number;
}): PreviewPlacement {
  const roomRight = viewportWidth - area.right;
  const roomLeft = area.left;
  return roomRight >= roomLeft
    ? { side: 'right', sideOffset: area.right - tile.right + PREVIEW_GAP_PX }
    : { side: 'left', sideOffset: tile.left - area.left + PREVIEW_GAP_PX };
}
