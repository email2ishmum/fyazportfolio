import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, ExternalLink } from 'lucide-react';
import {
  buildGalleryImageAlt,
  formatStationIndex,
  resolveGalleryImageUrl,
  type ShowcasePhoto,
  type StationItem,
} from '../data/stations';
import {
  computeTextFocusOpacity,
  getAlternatingLayout,
} from '../utils/pathwayMath';
import type { ThemeMode } from '../utils/themeTransition';
import { ArchitecturalFallback } from './ArchitecturalFallback';

gsap.registerPlugin(ScrollTrigger);

interface SneakPeekThumbProps {
  stationTitle: string;
  photo: ShowcasePhoto;
  photoIndex: number;
  onClick: () => void;
}

function SneakPeekThumb({
  stationTitle,
  photo,
  photoIndex,
  onClick,
}: SneakPeekThumbProps) {
  const imageUrl = resolveGalleryImageUrl(photo);
  const altText = buildGalleryImageAlt(stationTitle, photo.caption);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const isBroken = !imageUrl || failedUrl === imageUrl;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Open snapshot: ${altText}`}
      title={photo.caption}
      className="group relative w-12 h-9 sm:w-14 sm:h-10 shrink-0 rounded-md border border-[#D8D3CA] dark:border-[#2B2926] bg-[#E5DFD5] dark:bg-[#1E1D1B] overflow-hidden cursor-pointer transition-all duration-150 hover:-translate-y-0.5 hover:border-[#181818]/65 dark:hover:border-[#F2EFE9]/55 hover:shadow-[0_6px_14px_-6px_rgba(24,24,24,0.22)] dark:hover:shadow-[0_8px_18px_-6px_rgba(0,0,0,0.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47]"
    >
      {!isBroken ? (
        <img
          key={imageUrl}
          src={imageUrl}
          alt={altText}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailedUrl(imageUrl)}
          className="w-full h-full object-cover block transition-transform duration-200 group-hover:scale-105"
        />
      ) : (
        <span
          aria-hidden="true"
          data-testid={`sneak-peek-fallback-${formatStationIndex(photoIndex)}`}
          className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#E6E0D6] to-[#DAD2C5] dark:from-[#22201D] dark:to-[#191816] text-[#5C5852]/80 dark:text-[#A39E95]/80"
        >
          <svg
            className="w-3.5 h-3.5 sm:w-4 sm:h-4"
            viewBox="0 0 24 24"
            fill="none"
          >
            <rect
              x="3"
              y="5"
              width="18"
              height="14"
              rx="2"
              stroke="currentColor"
              strokeWidth="1.4"
            />
            <circle cx="8.5" cy="10" r="1.4" fill="var(--accent)" />
            <path
              d="M5 17L10 12.5L14 16L16.5 13.5L19 17"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="font-mono text-[7px] leading-none tracking-wider text-[#5C5852]/75 dark:text-[#A39E95]/75 mt-0.5">
            {formatStationIndex(photoIndex)}
          </span>
        </span>
      )}
    </button>
  );
}

interface StationBlockProps {
  station: StationItem;
  stationIndex: number;
  theme: ThemeMode;
  videoPreload?: 'auto' | 'metadata';
  onOpenShowcase: (station: StationItem, initialPhotoIndex?: number) => void;
  onScrollToNext?: () => void;
  mediaAnchorRef: (el: HTMLDivElement | null) => void;
}

export function StationBlock({
  station,
  stationIndex,
  theme,
  videoPreload = 'metadata',
  onOpenShowcase,
  onScrollToNext,
  mediaAnchorRef,
}: StationBlockProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const textFocusRef = useRef<HTMLDivElement | null>(null);
  const textColumnRef = useRef<HTMLDivElement | null>(null);

  const [mediaReady, setMediaReady] = useState(false);
  const [mediaFailed, setMediaFailed] = useState(false);

  const isDark = theme === 'dark';
  const indexStr = formatStationIndex(stationIndex);
  const microLabel = `${indexStr} / ${station.category}`;
  const layout = getAlternatingLayout(stationIndex);
  const isMediaLeft = layout === 'media-left';
  const isHero = stationIndex === 0;
  const isPhotoPortal = station.mediaType === 'photo-portal';
  const isStudioBlend = station.mediaType === 'video-studio';

  // Smart video handling: Studio videos blend borderlessly in Light Mode,
  // and switch cleanly to crisp rounded architectural portals in Dark Mode.
  const useBorderlessStudioMask = isStudioBlend && !isDark;

  const mediaSrc = station.mediaSrc;
  const showcase = station.showcase;
  const sneakPeekPhotos = showcase?.gallery?.slice(0, 3) ?? [];

  // Reset readiness whenever bound source URL changes
  useEffect(() => {
    setMediaReady(false);
    setMediaFailed(false);
  }, [mediaSrc, station.mediaType]);

  // Apply custom playbackRate and viewport-only playback for video stations
  useEffect(() => {
    if (isPhotoPortal) return;

    const videoEl = videoRef.current;
    const containerEl = containerRef.current;
    if (!videoEl || !containerEl) return;

    const applyRate = () => {
      if (station.playbackRate && videoEl) {
        videoEl.playbackRate = station.playbackRate;
      }
    };

    applyRate();
    videoEl.addEventListener('loadedmetadata', applyRate);
    videoEl.addEventListener('play', applyRate);

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry || mediaFailed) return;
        if (entry.isIntersecting) {
          applyRate();
          const playPromise = videoEl.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => {});
          }
        } else {
          videoEl.pause();
        }
      },
      { threshold: 0.18 },
    );

    observer.observe(containerEl);

    return () => {
      observer.disconnect();
      videoEl.removeEventListener('loadedmetadata', applyRate);
      videoEl.removeEventListener('play', applyRate);
    };
  }, [isPhotoPortal, station.playbackRate, mediaSrc, mediaFailed]);

  // Subtle GSAP entrance animation (20px upward slide + opacity fade-in) on viewport entry
  useEffect(() => {
    const textEl = textColumnRef.current;
    if (!textEl) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      textEl.setAttribute('data-reveal-state', 'revealed');
      return;
    }

    const targets = textEl.querySelectorAll<HTMLElement>('[data-station-reveal]');
    if (targets.length === 0) return;

    textEl.setAttribute('data-reveal-state', 'pending');

    const ctx = gsap.context(() => {
      const baseVars: gsap.TweenVars = {
        y: 20,
        opacity: 0,
        duration: 0.65,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        onComplete: () => {
          textEl.setAttribute('data-reveal-state', 'revealed');
        },
      };

      if (isHero) {
        gsap.from(targets, {
          ...baseVars,
          delay: 0.06,
        });
      } else {
        gsap.from(targets, {
          ...baseVars,
          scrollTrigger: {
            trigger: textEl,
            start: 'top 84%',
            once: true,
          },
        });
      }
    }, textEl);

    return () => ctx.revert();
  }, [isHero]);

  // Subtle GSAP ScrollTrigger focus fade on the text column wrapper as the viewer
  // scrolls along the S-curve, keeping visual prominence on the central media portals
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const focusEl = textFocusRef.current;
    if (!sectionEl || !focusEl) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      gsap.set(focusEl, { opacity: 1 });
      focusEl.setAttribute('data-focus-opacity', '1');
      return;
    }

    const setOpacitySmooth = gsap.quickTo(focusEl, 'opacity', {
      duration: 0.3,
      ease: 'power2.out',
    });

    const ctx = gsap.context(() => {
      const trigger = ScrollTrigger.create({
        trigger: sectionEl,
        start: isHero ? 'top top' : 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const targetOpacity = computeTextFocusOpacity(self.progress, isHero);
          setOpacitySmooth(targetOpacity);
          focusEl.setAttribute('data-focus-opacity', String(targetOpacity));
        },
        onRefresh: (self) => {
          const targetOpacity = computeTextFocusOpacity(self.progress, isHero);
          gsap.set(focusEl, { opacity: targetOpacity });
          focusEl.setAttribute('data-focus-opacity', String(targetOpacity));
        },
      });

      const initialOpacity = computeTextFocusOpacity(trigger.progress, isHero);
      gsap.set(focusEl, { opacity: initialOpacity });
      focusEl.setAttribute('data-focus-opacity', String(initialOpacity));
    }, sectionEl);

    return () => ctx.revert();
  }, [isHero]);

  const mediaColumn = (
    <div
      ref={mediaAnchorRef}
      data-testid={`station-media-${indexStr}`}
      className="relative w-full flex items-center justify-center"
    >
      <div
        ref={containerRef}
        data-portal-mode={useBorderlessStudioMask ? 'studio-blend' : 'architectural-portal'}
        className={`relative w-full max-w-[520px] aspect-[4/3.6] sm:aspect-[4/3.4] ${
          !useBorderlessStudioMask
            ? 'rounded-[18px] sm:rounded-[26px] md:rounded-[32px] overflow-hidden border border-transparent dark:border-[#2B2926] shadow-[0_24px_60px_-15px_rgba(24,24,24,0.12)] dark:shadow-[0_28px_70px_-18px_rgba(0,0,0,0.65)] bg-[#E5DFD5] dark:bg-[#1E1D1B]'
            : 'overflow-visible bg-transparent'
        }`}
      >
        {/* High-Res Photo Portal OR Unobstructed 3D Video Layer */}
        {isPhotoPortal ? (
          !mediaFailed && (
            <img
              key={mediaSrc}
              src={mediaSrc}
              alt={`${station.heading} — ${station.subtitle}`}
              referrerPolicy="no-referrer"
              onLoad={() => setMediaReady(true)}
              onError={() => {
                setMediaFailed(true);
                setMediaReady(false);
              }}
              className={`w-full h-full object-cover transition-opacity duration-300 ${
                mediaReady ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )
        ) : (
          !mediaFailed && (
            <video
              key={mediaSrc}
              ref={videoRef}
              src={mediaSrc}
              crossOrigin="anonymous"
              autoPlay
              loop
              muted
              playsInline
              preload={videoPreload}
              data-video-preload={videoPreload}
              onCanPlay={() => {
                setMediaReady(true);
                if (station.playbackRate && videoRef.current) {
                  videoRef.current.playbackRate = station.playbackRate;
                }
              }}
              onError={() => {
                setMediaFailed(true);
                setMediaReady(false);
              }}
              className={`w-full h-full object-cover transition-opacity duration-300 ${
                useBorderlessStudioMask
                  ? 'studio-video-mask'
                  : isStudioBlend && isDark
                    ? 'brightness-95'
                    : ''
              } ${mediaReady ? 'opacity-100' : 'opacity-0'}`}
            />
          )
        )}

        {/* Fallback Architectural Blueprint Stage when local video/photo isn't present yet */}
        {(!mediaReady || mediaFailed) && (
          <div
            className={`absolute inset-0 ${
              useBorderlessStudioMask ? 'studio-video-mask' : ''
            }`}
          >
            <ArchitecturalFallback
              visual={station.fallbackVisual}
              expectedPath={station.mediaSrc}
              mediaType={station.mediaType}
              isDark={isDark}
              playbackRate={station.playbackRate}
            />
          </div>
        )}
      </div>
    </div>
  );

  const textColumn = (
    <div
      ref={textFocusRef}
      data-testid={`station-text-focus-${indexStr}`}
      data-focus-opacity="1"
      className="w-full will-change-[opacity]"
    >
      <div
        ref={textColumnRef}
        data-testid={`station-text-${indexStr}`}
        data-reveal-state="pending"
        className={`w-full max-w-[490px] min-w-0 ${
          isMediaLeft ? 'pl-1 sm:pl-3 md:pl-4 lg:pl-8' : 'pr-1 sm:pr-3 md:pr-4 lg:pr-8'
        }`}
      >
        <p
          data-station-reveal
          className="text-[9px] sm:text-[11px] md:text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.16em] text-[#D95D39] dark:text-[#E66C47]"
        >
          {microLabel}
        </p>

        {isHero ? (
          <h1
            data-station-reveal
            className="mt-1.5 sm:mt-3 font-display text-[clamp(1.45rem,5.2vw,4.35rem)] font-extrabold leading-[0.98] tracking-[-0.03em] text-[#181818] dark:text-[#F2EFE9]"
          >
            {station.heading}
          </h1>
        ) : (
          <h2
            data-station-reveal
            className="mt-1.5 sm:mt-3 font-display text-[clamp(1.1rem,3.6vw,3.15rem)] font-extrabold leading-[1.03] tracking-[-0.025em] text-[#181818] dark:text-[#F2EFE9]"
          >
            {station.heading}
          </h2>
        )}

        <p
          data-station-reveal
          className="mt-2 sm:mt-3.5 text-[11.5px] sm:text-sm md:text-[17px] font-semibold leading-snug text-[#181818]/90 dark:text-[#F2EFE9]/90"
        >
          {station.subtitle}
        </p>

        <p
          data-station-reveal
          className="mt-1.5 sm:mt-3 text-[11px] sm:text-xs md:text-base leading-[1.5] md:leading-[1.65] text-[#5C5852] dark:text-[#A39E95]"
        >
          {station.summary}
        </p>

        {/* Subtle Editorial Clickable DOI Pill (e.g. JOLKIRON) */}
        {showcase?.doi && (
          <div data-station-reveal className="mt-2.5 sm:mt-4">
            <a
              href={showcase.doi.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${station.heading} publication ${showcase.doi.label} (opens in new tab)`}
              data-testid="station-doi-link"
              className="inline-flex items-center gap-1.5 max-w-full px-2.5 py-1 rounded-full border border-[#D8D3CA] dark:border-[#2B2926] bg-[#E6E0D6]/75 dark:bg-[#1E1D1B] font-mono text-[9px] sm:text-[11px] font-medium text-[#181818] dark:text-[#F2EFE9] hover:border-[#D95D39] dark:hover:border-[#E66C47] hover:text-[#D95D39] dark:hover:text-[#E66C47] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47]"
            >
              <span className="truncate">{showcase.doi.label}</span>
              <ExternalLink
                className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0 text-[#D95D39] dark:text-[#E66C47]"
                aria-hidden="true"
              />
            </a>
          </div>
        )}

        {/* Hero Scroll Cue */}
        {station.scrollCue && (
          <div data-station-reveal className="mt-4 sm:mt-7">
            <button
              type="button"
              onClick={onScrollToNext}
              className="inline-flex items-center gap-1.5 text-[10.5px] sm:text-xs md:text-[13px] font-medium text-[#5C5852] dark:text-[#A39E95] hover:text-[#D95D39] dark:hover:text-[#E66C47] transition-colors cursor-pointer py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47] rounded-sm"
            >
              <span>{station.scrollCue}</span>
            </button>
          </div>
        )}

        {/* 3-Column Hairline Metric Row */}
        {station.metrics && station.metrics.length > 0 && (
          <dl
            data-station-reveal
            className="mt-3.5 sm:mt-6 py-2.5 sm:py-4 border-t border-b border-[#D8D3CA] dark:border-[#2B2926] grid grid-cols-1 sm:grid-cols-3 gap-y-2 sm:gap-y-0 sm:divide-x sm:divide-[#D8D3CA] dark:sm:divide-[#2B2926]"
          >
            {station.metrics.map((metric, idx) => (
              <div
                key={metric.label}
                className={`${idx > 0 ? 'sm:pl-3 md:pl-4' : ''} ${idx < station.metrics!.length - 1 ? 'sm:pr-2 md:pr-3' : ''}`}
              >
                <dt className="font-mono text-[8.5px] sm:text-[9.5px] md:text-[10px] font-medium uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[#5C5852]/85 dark:text-[#A39E95]/80">
                  {metric.label}
                </dt>
                <dd className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs md:text-[13px] font-semibold text-[#181818] dark:text-[#F2EFE9] tabular-nums leading-snug">
                  {metric.value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        {/* Minimalist Sneak Peek Strip (2-3 compact thumbnails + inviting micro-link) */}
        {showcase && sneakPeekPhotos.length > 0 && (
          <div
            data-station-reveal
            data-testid={`station-sneak-peek-${indexStr}`}
            className="mt-3.5 sm:mt-5 flex flex-wrap items-center gap-2 sm:gap-3"
          >
            <div className="flex items-center gap-1.5 sm:gap-2">
              {sneakPeekPhotos.map((photo, idx) => (
                <SneakPeekThumb
                  key={photo.id}
                  stationTitle={station.heading}
                  photo={photo}
                  photoIndex={idx}
                  onClick={() => onOpenShowcase(station, idx)}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => onOpenShowcase(station, 0)}
              className="group inline-flex items-center gap-1 text-[10.5px] sm:text-xs font-medium text-[#5C5852] dark:text-[#A39E95] hover:text-[#D95D39] dark:hover:text-[#E66C47] transition-colors cursor-pointer py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47] rounded-sm"
            >
              <span className="underline decoration-[#D8D3CA] dark:decoration-[#2B2926] group-hover:decoration-[#D95D39] dark:group-hover:decoration-[#E66C47] underline-offset-4 transition-colors">
                {showcase.sneakPeekLabel ?? 'Have a sneak peek'}
              </span>
              <ArrowUpRight
                className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        )}

        {/* Station Action Row (Main CTA + Optional Direct Store Link) */}
        {(station.primaryExternalLink || (station.ctaLabel && showcase)) && (
          <div
            data-station-reveal
            className="mt-3.5 sm:mt-5 flex flex-wrap items-center gap-2 sm:gap-3"
          >
            {station.primaryExternalLink && (
              <a
                href={station.primaryExternalLink.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${station.primaryExternalLink.label.replace(/\s*↗$/, '')} for ${station.heading} (opens in new tab)`}
                className="group inline-flex items-center gap-1.5 sm:gap-2 px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-full bg-[#181818] dark:bg-[#F2EFE9] text-[#EDE8E0] dark:text-[#141312] text-[10.5px] sm:text-xs md:text-[13px] font-medium whitespace-nowrap hover:bg-[#2c2a27] dark:hover:bg-[#E2DDD5] active:scale-[0.98] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#EDE8E0] dark:focus-visible:ring-offset-[#141312] focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47]"
              >
                <span>{station.primaryExternalLink.label.replace(/\s*↗$/, '')}</span>
                <ExternalLink
                  className="w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
            )}

            {station.ctaLabel && showcase && (
              <button
                type="button"
                onClick={() => onOpenShowcase(station, 0)}
                className={`group inline-flex items-center gap-1.5 sm:gap-2 px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-full text-[10.5px] sm:text-xs md:text-[13px] font-medium whitespace-nowrap active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#EDE8E0] dark:focus-visible:ring-offset-[#141312] focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47] ${
                  station.primaryExternalLink
                    ? 'border border-[#181818] dark:border-[#F2EFE9]/70 text-[#181818] dark:text-[#F2EFE9] hover:bg-[#181818] hover:text-[#EDE8E0] dark:hover:bg-[#F2EFE9] dark:hover:text-[#141312]'
                    : 'bg-[#181818] dark:bg-[#F2EFE9] text-[#EDE8E0] dark:text-[#141312] hover:bg-[#2c2a27] dark:hover:bg-[#E2DDD5]'
                }`}
              >
                <span>{station.ctaLabel.replace(/\s*→$/, '')}</span>
                <ArrowRight
                  className="w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <section
      ref={sectionRef}
      id={station.id}
      aria-label={station.heading}
      data-station-index={indexStr}
      className={`relative z-10 w-full ${
        isHero
          ? 'pt-24 sm:pt-32 md:pt-40 pb-16 sm:pb-24 md:pb-36'
          : 'py-16 sm:py-24 md:py-36'
      }`}
    >
      <div className="max-w-[1140px] mx-auto px-4 sm:px-7 md:px-10 xl:pr-20">
        <div className="grid grid-cols-12 items-center gap-4 sm:gap-7 md:gap-8 lg:gap-12">
          {/* Unified alternating 2-column side-by-side layout on both mobile and desktop */}
          <div className={isMediaLeft ? 'col-span-6 order-1' : 'col-span-6 order-2'}>
            {mediaColumn}
          </div>
          <div className={isMediaLeft ? 'col-span-6 order-2' : 'col-span-6 order-1'}>
            {textColumn}
          </div>
        </div>
      </div>
    </section>
  );
}
