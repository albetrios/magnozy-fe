import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { type ChangeEvent, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { queryClient } from '@/core/http/queryClient.ts';
import { cn } from '@/lib/utils.ts';
import { authApi } from '@/shared/api/auth-api.ts';
import {
  UPLOAD_IMAGE_CONTENT_TYPES,
  UPLOAD_MAX_BYTES,
  type UploadImageContentType,
} from '@/shared/api/uploads-api.ts';
import { getAccessToken } from '@/shared/auth/token.ts';
import { personLetter } from '@/shared/components/Cells/PersonAvatar/person-name.ts';
import {
  SettingsField,
  SettingsPageBody,
  SettingsPageSection,
  SettingsSaveBar,
  settingsTileTone,
} from '@/shared/components/SettingsModal/parts/index.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { useRegisterSettingsDirty } from '@/shared/components/SettingsModal/settings-dirty.tsx';
import { SettingsSectionHeader } from '@/shared/components/SettingsModal/SettingsPanelShell.tsx';
import { Input } from '@/shared/components/ui/input.tsx';
import { Progress } from '@/shared/components/ui/progress.tsx';
import { mapFrontendError } from '@/shared/errors/map-frontend-error.ts';
import { resetFormInPlace } from '@/shared/hooks/useEditingRecord/index.ts';
import { useMeContext } from '@/shared/hooks/useMeContext/index.ts';
import {
  useRemoveUserAvatar,
  useUploadUserAvatar,
} from '@/shared/hooks/useUserAvatar/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { meContextQueryKey } from '@/shared/tenancy/me-context.ts';

import {
  type AboutYouInput,
  aboutYouSchema,
  NAME_MAX,
  profileCompleteness,
  TITLE_MAX,
} from './account-profile.ts';

const P = SETTINGS_KEYS.panels.profile;

/** The form's values from the signed-in user. */
function seedFrom(user: { name?: string; jobTitle?: string } | null): AboutYouInput {
  return { name: user?.name ?? '', title: user?.jobTitle ?? '' };
}

/**
 * Settings › Profile (L38; H:2512–2529, H:7566–7570, H:7880–7889): the identity hero —
 * the avatar tile, name, what you do, photo actions and the completeness meter — over
 * the "About you" fields with an inline save bar (D55). Saves straight away, no
 * confirm, with a "Profile saved" toast.
 */
export function AccountProfilePanel() {
  const { t } = useTranslation(SETTINGS_NS);
  const user = useAuthStore((s) => s.user);
  const { data: meContext } = useMeContext();
  const avatarUrl = meContext?.user.avatarUrl ?? null;

  const form = useForm<AboutYouInput>({
    resolver: zodResolver(aboutYouSchema),
    defaultValues: seedFrom(user),
    mode: 'onChange',
  });
  const {
    register,
    handleSubmit,
    watch,
    formState: { isDirty },
  } = form;
  useRegisterSettingsDirty('profile', isDirty);

  // A late store write fills an untouched form and leaves an edit alone (SET-18).
  const seed = seedFrom(user);
  const seededKey = `${seed.name}|${seed.title}`;
  const lastSeed = useRef(seededKey);
  useEffect(() => {
    if (lastSeed.current === seededKey) return;
    lastSeed.current = seededKey;
    if (!form.formState.isDirty)
      resetFormInPlace(form, seedFrom(useAuthStore.getState().user));
  }, [seededKey, form]);

  // eslint-disable-next-line react-hooks/incompatible-library -- RHF watch drives the live hero
  const { name, title } = watch();
  const nameEmpty = !name.trim();

  const save = useMutation({
    mutationFn: async (values: AboutYouInput) => {
      const token = getAccessToken();
      if (!token) throw new Error('Not authenticated');
      await authApi.updateProfile({ name: values.name, jobTitle: values.title }, token);
      return values;
    },
    onSuccess: async (values) => {
      const current = useAuthStore.getState().user;
      if (current) {
        useAuthStore
          .getState()
          .setUser({ ...current, name: values.name, jobTitle: values.title });
      }
      resetFormInPlace(form, values);
      notify.success(t(P.saved));
      await queryClient.invalidateQueries({ queryKey: meContextQueryKey });
    },
    onError: (error) => notify.error(mapFrontendError(error)),
  });

  // An account that never had a name opens with an empty field: say so only once the
  // person edits, not as an error at rest (the design opens with no hint).
  let hint = '';
  if (nameEmpty && isDirty) hint = t(P.nameEmpty);
  else if (isDirty) hint = t(P.unsaved);

  return (
    <div data-testid="settings-section-profile">
      <SettingsSectionHeader section="profile" />
      <ProfileHero name={name} title={title} avatarUrl={avatarUrl} />
      <SettingsPageBody>
        <SettingsPageSection title={t(P.aboutTitle)}>
          <form
            noValidate
            className="flex flex-col gap-3.5"
            onSubmit={handleSubmit((values) => save.mutate(values))}
            data-testid="profile-form"
          >
            <SettingsField label={t(P.nameLabel)} htmlFor="profile-name">
              <Input
                id="profile-name"
                maxLength={NAME_MAX}
                placeholder={t(P.namePlaceholder)}
                autoComplete="name"
                data-testid="profile-name"
                {...register('name')}
              />
            </SettingsField>
            <SettingsField
              label={t(P.jobTitleLabel)}
              htmlFor="profile-title"
              hint={t(P.jobTitleHint)}
            >
              <Input
                id="profile-title"
                maxLength={TITLE_MAX}
                placeholder={t(P.jobTitlePlaceholder)}
                data-testid="profile-title"
                {...register('title')}
              />
            </SettingsField>
            <SettingsField
              label={t(P.emailLabel)}
              htmlFor="profile-email"
              hint={t(P.emailHint)}
            >
              <Input
                id="profile-email"
                type="email"
                value={user?.email ?? ''}
                readOnly
                aria-readonly="true"
                className="bg-muted text-muted-foreground cursor-not-allowed"
                data-testid="profile-email"
              />
            </SettingsField>
            <SettingsSaveBar
              label={t(P.save)}
              enabled={isDirty && !nameEmpty}
              pending={save.isPending}
              hint={hint}
              testId="profile-save"
              stickyOnPhone
            />
          </form>
        </SettingsPageSection>
      </SettingsPageBody>
    </div>
  );
}

/**
 * The identity hero (H:2512–2529): the ink card with its two soft glows, the 84px
 * avatar tile tilted −6°, the name (20px at settings density, H:498), what you do,
 * Upload / Replace and Remove photo, the file rule, and the 10px completeness meter.
 */
function ProfileHero({
  name,
  title,
  avatarUrl,
}: {
  name: string;
  title: string;
  avatarUrl: string | null;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const fileRef = useRef<HTMLInputElement>(null);
  const uploadAvatar = useUploadUserAvatar();
  const removeAvatar = useRemoveUserAvatar();
  const busy = uploadAvatar.isPending || removeAvatar.isPending;
  const hasPhoto = !!avatarUrl;
  const pct = profileCompleteness({ name, title, hasPhoto });
  const initial = personLetter(name) || '?';

  function onAvatarFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!UPLOAD_IMAGE_CONTENT_TYPES.includes(file.type as UploadImageContentType)) {
      notify.error(t(P.photoType));
      return;
    }
    if (file.size > UPLOAD_MAX_BYTES.avatar) {
      notify.error(t(P.photoSize));
      return;
    }
    uploadAvatar.mutate(file, { onSuccess: () => notify.success(t(P.photoUpdated)) });
  }

  let nudge = t(P.nudgePhoto);
  if (pct >= 100) nudge = t(P.nudgeDone);
  else if (!title.trim()) nudge = t(P.nudgeTitle, { percent: pct + 30 });

  return (
    <div
      className="bg-foreground text-background relative mt-3.5 flex flex-wrap items-center gap-x-6.5 gap-y-5 overflow-hidden rounded-xl border px-4 py-3"
      data-testid="profile-hero"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_96%_-30%,color-mix(in_oklab,var(--color-tone-lavender)_42%,transparent),transparent_46%),radial-gradient(circle_at_0%_140%,color-mix(in_oklab,var(--color-tone-blush)_28%,transparent),transparent_42%)] rtl:-scale-x-100"
      />
      <div // NOSONAR(S6819): frames a photo OR its initial — a native <img> cannot hold the initial
        role="img"
        aria-label={name ? t(P.avatarAlt, { name }) : t(P.avatarAltFallback)}
        data-testid="user-avatar-preview"
        className={cn(
          'font-heading relative inline-flex size-21 shrink-0 -rotate-6 items-center justify-center overflow-hidden rounded-3xl text-4xl font-extrabold transition-colors duration-250',
          settingsTileTone(0),
        )}
      >
        {hasPhoto ? (
          <img src={avatarUrl} alt="" className="size-full object-cover" />
        ) : (
          initial
        )}
      </div>
      <div className="relative min-w-0 flex-[1_1_15rem]">
        <div className="font-heading truncate text-xl leading-tight font-extrabold tracking-[-0.04em]">
          {name.trim() || t(P.heroNameFallback)}
        </div>
        <div className="text-background/72 mt-1 text-sm">
          {title.trim() || t(P.heroTitleFallback)}
        </div>
        <div className="mt-3.5 flex flex-wrap gap-2">
          <input
            ref={fileRef}
            type="file"
            accept={UPLOAD_IMAGE_CONTENT_TYPES.join(',')}
            className="hidden"
            onChange={onAvatarFile}
            aria-label={t(P.uploadAria)}
            data-testid="user-avatar-input"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={busy}
            data-testid="user-avatar-upload"
            className="border-background/30 bg-background/10 min-h-8 rounded-sm border px-3 text-[0.8125rem] font-semibold disabled:opacity-60 max-md:min-h-11"
          >
            {hasPhoto ? t(P.replacePhoto) : t(P.uploadAvatar)}
          </button>
          {hasPhoto ? (
            <button
              type="button"
              onClick={() =>
                removeAvatar.mutate(undefined, {
                  onSuccess: () => notify.success(t(P.photoRemoved)),
                })
              }
              disabled={busy}
              data-testid="user-avatar-remove"
              className="border-background/30 min-h-8 rounded-sm border px-3 text-[0.8125rem] font-semibold disabled:opacity-60 max-md:min-h-11"
            >
              {t(P.removeAvatar)}
            </button>
          ) : null}
        </div>
        <p className="text-background/60 mt-1.5 text-xs">{t(P.photoRule)}</p>
      </div>
      <div className="relative min-w-45 flex-[0_1_14.375rem]">
        <div className="flex justify-between gap-2.5 text-[0.8125rem]">
          <span className="text-background/72">{t(P.meterLabel)}</span>
          <span className="font-bold">{t(P.completeness, { percent: pct })}</span>
        </div>
        <Progress
          value={pct}
          aria-label={t(P.meterAria)}
          data-testid="profile-meter"
          className={cn(
            'bg-background/16 mt-2 h-2.5 rounded-xs',
            '[&>[data-slot=progress-indicator]]:duration-500 [&>[data-slot=progress-indicator]]:ease-(--ease-pastel)',
            pct >= 100
              ? '[&>[data-slot=progress-indicator]]:bg-tone-mint'
              : '[&>[data-slot=progress-indicator]]:bg-tone-butter',
          )}
        />
        <p className="text-background/66 mt-2 text-[0.78125rem]">{nudge}</p>
      </div>
    </div>
  );
}
