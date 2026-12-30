import type { PickableMedia } from '../../../../shared/account-media.ts';

/**
 * Pure: the picked item for the top of the picker — the loaded row, or (when the post is
 * older than the pages loaded so far) a picture-less stand-in with its ID; `null` when
 * nothing is picked.
 */
export function pickedMedia(
  rows: readonly PickableMedia[],
  value: string,
): PickableMedia | null {
  if (!value) return null;
  return (
    rows.find((row) => row.id === value) ?? {
      id: value,
      kind: 'photo',
      picture: null,
      caption: null,
      videoUrl: null,
      permalink: null,
      publishedAt: null,
      likes: null,
      comments: null,
      isVideo: false,
      isLinkExpired: false,
    }
  );
}

/** The label builders: per kind ("Post 3", "Reel 2", "Story 1"), and a not-yet-loaded post. */
export interface MediaLabels {
  post: (n: number) => string;
  reel: (n: number) => string;
  story: (n: number) => string;
  unloaded: () => string;
}

type LabelGroup = 'post' | 'reel' | 'story';

function labelGroup(row: PickableMedia): LabelGroup {
  if (row.kind === 'reel' || row.kind === 'story') return row.kind;
  return 'post';
}

/**
 * Pure: an item's label, numbered newest first within its kind ("Reel 2" is the second
 * newest reel), so a label stays the same whichever filter is on.
 */
export function mediaLabel(
  item: PickableMedia,
  rows: readonly PickableMedia[],
  labels: MediaLabels,
): string {
  const group = labelGroup(item);
  const n =
    rows
      .filter((row) => labelGroup(row) === group)
      .findIndex((row) => row.id === item.id) + 1;
  return n === 0 ? labels.unloaded() : labels[group](n);
}
