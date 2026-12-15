import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { prefersReducedMotion } from '@/lib/animations/index.ts';
import { AUTH_KEYS, AUTH_NS } from '@/shared/auth/auth-shell.constants.ts';
import { MEDIA_QUERIES, useMediaQuery } from '@/shared/hooks/useMediaQuery/index.ts';
import { PauseGlyph, Play } from '@/shared/icons/index.ts';

import { AUTH_LAYOUT_TEST_IDS } from '../../auth-layout.constants.ts';
import { BrandHeadline, BrandMark } from '../BrandPanel/BrandPanel.tsx';
import {
  BRAND_FEATURES,
  BRAND_GOT_ICON,
  BRAND_SCENE_MS,
  BRAND_SCENES,
  type BrandScene,
  canAdvanceScene,
  nextSceneIndex,
} from './brand-carousel-model.ts';

const KEYS = AUTH_KEYS.brand;

/** One scene: the trigger chip, the visitor's bubble, magnozy's reply, the extras. */
function Scene({ scene, index, on }: { scene: BrandScene; index: number; on: boolean }) {
  const { t } = useTranslation(AUTH_NS);
  const copy = KEYS.scenes[scene.id];
  const Icon = scene.icon;
  const ButtonIcon = scene.buttonIcon;
  const GotIcon = BRAND_GOT_ICON;
  const trigger = t(copy.trigger);
  const them = (
    <div
      className="auth-scene-them"
      data-tone={scene.tone}
      data-mono={scene.monoThem ? '' : undefined}
      data-bubble={scene.replyFirst ? 'third' : 'second'}
    >
      {scene.monoThem ? t(copy.them) : `“${t(copy.them)}”`}
    </div>
  );
  return (
    <fieldset
      className="auth-scene m-0 min-w-0 border-0 p-0"
      data-on={on}
      aria-hidden={!on}
      aria-roledescription={t(KEYS.slideRole)}
      aria-label={t(KEYS.slideAria, {
        index: index + 1,
        count: BRAND_SCENES.length,
        trigger,
      })}
      data-testid={AUTH_LAYOUT_TEST_IDS.scene}
    >
      <span className="auth-chip auth-scene-trigger">
        <Icon aria-hidden="true" />
        {trigger}
      </span>
      {scene.replyFirst ? null : them}
      <div
        className="auth-scene-reply"
        data-bubble={scene.replyFirst ? 'second' : 'third'}
      >
        <span className="auth-scene-eyebrow">{t(KEYS.replyEyebrow)}</span>
        <span className="block">{t(copy.reply)}</span>
        {scene.hasProduct && 'product' in copy ? (
          <span className="auth-scene-product">
            <span aria-hidden="true" className="auth-scene-product-tile">
              <ButtonIcon className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold">{t(copy.product)}</span>
              <span className="auth-scene-price">{t(copy.price)}</span>
            </span>
          </span>
        ) : null}
        <span className="auth-chip auth-scene-button">
          <ButtonIcon aria-hidden="true" />
          {t(copy.button)}
        </span>
      </div>
      {scene.replyFirst ? them : null}
      {scene.hasGot && 'got' in copy ? (
        <span className="auth-chip auth-scene-got" data-bubble="fourth">
          <GotIcon aria-hidden="true" />
          {t(copy.got)}
        </span>
      ) : null}
    </fieldset>
  );
}

/**
 * The sign-in story (sign-in.md "Brand panel detail"): the headline, four
 * scenes that turn every 4000ms (450ms cross-fade, 400ms bubbles at
 * 250 / 900 / 1500ms), the dots and pause, the four features.
 *
 * Rotation runs only with `autoplay`, while the tab is visible, at ≥ 900px and
 * not paused; under reduced motion (the OS or the in-app switch) it starts
 * paused (H:5406–5407). Scene and pause are component state — never a store.
 */
export function BrandCarousel({ autoplay = true }: { autoplay?: boolean }) {
  const { t } = useTranslation(AUTH_NS);
  const wide = useMediaQuery(MEDIA_QUERIES.wide, true);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (!canAdvanceScene({ autoplay, paused, hidden: false, wide })) return undefined;
    const timer = window.setInterval(() => {
      if (!canAdvanceScene({ autoplay, paused, hidden: document.hidden, wide })) return;
      setCurrent((index) => nextSceneIndex(index, BRAND_SCENES.length));
    }, BRAND_SCENE_MS);
    return () => window.clearInterval(timer);
  }, [autoplay, paused, wide]);

  const pauseLabel = t(paused ? KEYS.play : KEYS.pause);
  const PauseIcon = paused ? Play : PauseGlyph;

  return (
    <div className="auth-brand-body" data-testid={AUTH_LAYOUT_TEST_IDS.carousel}>
      <BrandHeadline>
        {t(KEYS.headline.before)}{' '}
        <span className="auth-brand-nowrap">
          <BrandMark tone="lilac">{t(KEYS.headline.comment)}</BrandMark>,
        </span>{' '}
        {/* The prototype's measure breaks here at every desktop width (H:3163). */}
        <br />
        <BrandMark tone="blush">{t(KEYS.headline.story)}</BrandMark>{' '}
        {t(KEYS.headline.and)}{' '}
        <span className="auth-brand-nowrap">
          <BrandMark tone="mint">{t(KEYS.headline.dm)}</BrandMark>,{' '}
          {t(KEYS.headline.after)}
        </span>
      </BrandHeadline>
      <fieldset
        className="auth-brand-stage m-0 min-w-0 border-0 p-0"
        aria-roledescription={t(KEYS.carouselRole)}
        aria-label={t(KEYS.carouselLabel)}
      >
        {BRAND_SCENES.map((scene, index) => (
          <Scene key={scene.id} scene={scene} index={index} on={index === current} />
        ))}
      </fieldset>
      <div className="auth-brand-controls">
        {BRAND_SCENES.map((scene, index) => {
          const trigger = t(KEYS.scenes[scene.id].trigger);
          return (
            <button
              key={scene.id}
              type="button"
              className="auth-brand-dot"
              aria-pressed={index === current}
              aria-label={t(KEYS.dotAria, {
                index: index + 1,
                count: BRAND_SCENES.length,
                trigger,
              })}
              title={trigger}
              onClick={() => setCurrent(index)}
              data-testid={AUTH_LAYOUT_TEST_IDS.dot}
            />
          );
        })}
        <button
          type="button"
          className="auth-brand-pause"
          aria-label={pauseLabel}
          title={pauseLabel}
          onClick={() => setPaused((value) => !value)}
          data-testid={AUTH_LAYOUT_TEST_IDS.pause}
        >
          <PauseIcon aria-hidden="true" />
        </button>
      </div>
      <ul className="auth-brand-features">
        {BRAND_FEATURES.map((feature) => {
          const Icon = feature.icon;
          return (
            <li key={feature.id}>
              <span
                aria-hidden="true"
                className="auth-brand-feature-tile"
                data-tone={feature.tone}
              >
                <Icon />
              </span>
              <span>{t(KEYS.features[feature.id])}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
