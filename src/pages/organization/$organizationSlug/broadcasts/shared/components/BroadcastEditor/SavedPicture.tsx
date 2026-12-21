import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { getUploadDownloadUrl } from '@/shared/api/uploads-api.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { ImageIcon } from '@/shared/icons/index.ts';

import {
  BROADCASTS_KEYS,
  BROADCASTS_NS,
  BROADCASTS_TEST_IDS,
} from '../../../broadcasts.constants.ts';
import type { EditorMessage } from '../../broadcast-editor-model.ts';

/** magnozy-be's read link lives 15 minutes; ask again before it lapses. */
const DOWNLOAD_URL_STALE_MS = 10 * 60_000;

/**
 * A saved broadcast picture, read through its upload's signed link (`GET /uploads/{upload_id}`
 * `download_url`). While it loads, when magnozy-be issues no link, or when the read fails, a
 * picture placeholder stands in. Its `alt` is "Picture" unless given (`""` where it is decoration).
 */
export function SavedPicture({
  uploadId,
  alt,
  className,
}: {
  uploadId: string;
  alt?: string;
  className?: string;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  // The placeholder is the failure's visible state; no toast.
  const link = useAppQuery({
    queryKey: ['uploads', 'download-url', uploadId],
    queryFn: () => getUploadDownloadUrl(uploadId),
    staleTime: DOWNLOAD_URL_STALE_MS,
    notifyOnError: false,
  });
  const label = t(BROADCASTS_KEYS.editor.messages.picture);
  if (link.data) {
    return (
      <img
        src={link.data}
        alt={alt ?? label}
        data-testid={BROADCASTS_TEST_IDS.savedPicture}
        className={cn('aspect-[4/3] object-cover', className)}
      />
    );
  }
  return (
    <output
      aria-label={label}
      aria-busy={link.isPending || undefined}
      data-testid={BROADCASTS_TEST_IDS.savedPicturePlaceholder}
      className={cn(
        'bg-muted text-muted-foreground flex aspect-[4/3] items-center justify-center',
        className,
      )}
    >
      <ImageIcon aria-hidden className="size-6" />
    </output>
  );
}

/**
 * A card's picture: the file picked on this device (its local `url`), or — on a reopened
 * Picture + Text card, which has no local `url` — its saved upload ({@link SavedPicture}).
 */
export function CardPicture({
  image,
  alt,
  className,
}: {
  image: NonNullable<EditorMessage['image']>;
  alt: string;
  className?: string;
}) {
  if (image.url === '' && image.uploadId) {
    return <SavedPicture uploadId={image.uploadId} alt={alt} className={className} />;
  }
  return (
    <img
      src={image.url}
      alt={alt}
      className={cn('aspect-[4/3] object-cover', className)}
    />
  );
}
