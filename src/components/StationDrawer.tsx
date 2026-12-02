import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Play,
  X,
} from 'lucide-react';
import {
  buildGalleryImageAlt,
  formatStationIndex,
  resolveGalleryImageUrl,
  type StationItem,
} from '../data/stations';
import { getYouTubeEmbedUrl } from '../utils/mediaRegistry';

interface StationDrawerProps {
  station: StationItem | null;
  stationNumberIndex: number;
  initialPhotoIndex?: number;
  onClose: () => void;
}

export function StationDrawer({
  station,
  stationNumberIndex,
  initialPhotoIndex = 0,
  onClose,
}: StationDrawerProps) {
  const [photoIndex, setPhotoIndex] = useState(initialPhotoIndex);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [demoVideoFailed, setDemoVideoFailed] = useState(false);

  const showcase = station?.showcase;
  const gallery = showcase?.gallery ?? [];

  // Sync starting photo index & reset media states when opening a station
  useEffect(() => {
    const safeIndex =
      gallery.length > 0
        ? Math.min(Math.max(initialPhotoIndex, 0), gallery.length - 1)
        : 0;
    setPhotoIndex(safeIndex);
    setFailedImages({});
    setDemoVideoFailed(false);
  }, [station?.id, initialPhotoIndex, gallery.length]);

  // Keyboard shortcuts: Escape to close, Left/Right arrows to cycle gallery photos
  useEffect(() => {
    if (!station) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (gallery.length > 1) {
        if (e.key === 'ArrowRight') {
          setPhotoIndex((prev) => (prev + 1) % gallery.length);
        } else if (e.key === 'ArrowLeft') {
          setPhotoIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
        }
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [station, gallery.length, onClose]);

  if (!station || !showcase) return null;

  const indexLabel = formatStationIndex(stationNumberIndex);
  const activePhoto = gallery[photoIndex] ?? null;
  const activePhotoUrl = resolveGalleryImageUrl(activePhoto);
  const isPhotoFailed = !activePhotoUrl || Boolean(failedImages[activePhotoUrl]);

  const youtubeEmbed = showcase.demoVideoUrl
    ? getYouTubeEmbedUrl(showcase.demoVideoUrl)
    : null;
  const directDemoVideoUrl =
    showcase.demoVideoUrl && !youtubeEmbed ? showcase.demoVideoUrl : null;
  const demoVideoPoster =
    showcase.demoVideoPoster || resolveGalleryImageUrl(gallery[0]) || undefined;

  const hasActionLinks = Boolean(
    showcase.doi ||
      showcase.paperUrl ||
      showcase.liveUrl ||
      showcase.secondaryPublication,
  );

  const goPrev = () =>
    setPhotoIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
  const goNext = () =>
    setPhotoIndex((prev) => (prev + 1) % gallery.length);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="station-drawer-title"
      className="fixed inset-0 z-50 flex justify-end"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close drawer backdrop"
        onClick={onClose}
        className="fixed inset-0 bg-[#181818]/50 dark:bg-black/70 backdrop-blur-[2px] cursor-pointer"
      />

      {/* Slide-Over Swiss Editorial Panel */}
      <div className="relative z-10 w-full max-w-2xl h-full bg-[#F7F5F0] dark:bg-[#1E1D1B] border-l border-[#D8D3CA] dark:border-[#2B2926] shadow-2xl overflow-y-auto flex flex-col">
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 sm:px-9 py-5 bg-[#F7F5F0]/95 dark:bg-[#1E1D1B]/95 backdrop-blur-sm border-b border-[#D8D3CA] dark:border-[#2B2926]">
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D95D39] dark:text-[#E66C47]">
            {indexLabel} / {showcase.drawerTitle}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close station details"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#D8D3CA] dark:border-[#2B2926] text-[#181818] dark:text-[#F2EFE9] hover:bg-[#E2DDD5] dark:hover:bg-[#262421] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="px-6 sm:px-9 py-8 space-y-8 flex-1">
          {/* Title & Overview */}
          <div>
            <h3
              id="station-drawer-title"
              className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#181818] dark:text-[#F2EFE9]"
            >
              {station.heading}
            </h3>
            <p className="mt-2 text-sm sm:text-base font-medium text-[#181818]/85 dark:text-[#F2EFE9]/85">
              {station.subtitle}
            </p>
            <p className="mt-3.5 text-[14.5px] sm:text-[15px] leading-relaxed text-[#5C5852] dark:text-[#A39E95]">
              {showcase.overview ?? station.summary}
            </p>
          </div>

          {/* Clickable Links: Live Store/App, Editorial DOI Pill, Research Paper PDF & Secondary Publication */}
          {hasActionLinks && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                {showcase.liveUrl && (
                  <a
                    href={showcase.liveUrl.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${showcase.liveUrl.label} — ${station.heading} (opens in new tab)`}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#181818] dark:bg-[#F2EFE9] text-[#EDE8E0] dark:text-[#141312] text-xs font-medium whitespace-nowrap hover:bg-[#2c2a27] dark:hover:bg-[#E2DDD5] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47]"
                  >
                    <span>{showcase.liveUrl.label}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}

                {showcase.doi && (
                  <a
                    href={showcase.doi.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${station.heading} publication ${showcase.doi.label} (opens in new tab)`}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-[#D8D3CA] dark:border-[#2B2926] bg-[#EDE8E0]/80 dark:bg-[#141312] text-[#181818] dark:text-[#F2EFE9] text-xs font-mono font-medium hover:border-[#D95D39] dark:hover:border-[#E66C47] hover:text-[#D95D39] dark:hover:text-[#E66C47] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47]"
                  >
                    <span>{showcase.doi.label}</span>
                    <ExternalLink
                      className="w-3.5 h-3.5 shrink-0 text-[#D95D39] dark:text-[#E66C47]"
                      aria-hidden="true"
                    />
                  </a>
                )}

                {showcase.paperUrl && (
                  <a
                    href={showcase.paperUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Read ${station.heading} research paper (opens in new tab)`}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#181818] dark:bg-[#F2EFE9] text-[#EDE8E0] dark:text-[#141312] text-xs font-medium whitespace-nowrap hover:bg-[#2c2a27] dark:hover:bg-[#E2DDD5] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47]"
                  >
                    <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Read Paper / PDF</span>
                  </a>
                )}
              </div>

              {showcase.secondaryPublication && (
                <div>
                  <a
                    href={showcase.secondaryPublication.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${showcase.secondaryPublication.label} (opens in new tab)`}
                    data-testid="drawer-secondary-publication"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl border border-[#D8D3CA]/90 dark:border-[#2B2926] bg-[#EDE8E0]/55 dark:bg-[#141312]/80 text-[#5C5852] dark:text-[#A39E95] text-xs font-mono hover:border-[#D95D39] dark:hover:border-[#E66C47] hover:text-[#181818] dark:hover:text-[#F2EFE9] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47]"
                  >
                    <span>{showcase.secondaryPublication.label}</span>
                    <ExternalLink
                      className="w-3.5 h-3.5 shrink-0 text-[#D95D39] dark:text-[#E66C47]"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              )}
            </div>
          )}

          {/* 3-Column Hairline Spec Strip */}
          {station.metrics && station.metrics.length > 0 && (
            <dl className="py-4 border-t border-b border-[#D8D3CA] dark:border-[#2B2926] grid grid-cols-1 sm:grid-cols-3 gap-y-3 sm:gap-y-0 sm:divide-x sm:divide-[#D8D3CA] dark:sm:divide-[#2B2926]">
              {station.metrics.map((spec, idx) => (
                <div
                  key={spec.label}
                  className={`${idx > 0 ? 'sm:pl-5' : ''} ${idx < station.metrics!.length - 1 ? 'sm:pr-4' : ''}`}
                >
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5C5852]/85 dark:text-[#A39E95]/80">
                    {spec.label}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-[#181818] dark:text-[#F2EFE9] tabular-nums">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {/* Photo Gallery Carousel */}
          {activePhoto && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D95D39] dark:text-[#E66C47]">
                  SNAPSHOTS
                </p>
                {gallery.length > 1 && (
                  <span className="font-mono text-xs text-[#5C5852] dark:text-[#A39E95] tabular-nums">
                    {formatStationIndex(photoIndex)} / {formatStationIndex(gallery.length - 1)}
                  </span>
                )}
              </div>

              <div className="relative w-full aspect-[16/10] rounded-[18px] overflow-hidden bg-[#E4DDD2] dark:bg-[#141312] border border-[#D8D3CA] dark:border-[#2B2926]">
                {!isPhotoFailed ? (
                  <img
                    key={activePhotoUrl}
                    src={activePhotoUrl}
                    alt={buildGalleryImageAlt(station.heading, activePhoto.caption)}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [activePhotoUrl]: true }))
                    }
                    className="w-full h-full object-cover block"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#E4DDD2] via-[#ECE7DF] to-[#DCD4C6] dark:from-[#22201D] dark:via-[#1B1A18] dark:to-[#141312]">
                    <svg
                      aria-hidden="true"
                      className="w-12 h-12 text-[#5C5852]/70 dark:text-[#A39E95]/70 mb-2.5"
                      viewBox="0 0 48 48"
                      fill="none"
                    >
                      <rect
                        x="6"
                        y="10"
                        width="36"
                        height="28"
                        rx="4"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                      <circle cx="17" cy="20" r="3" stroke="var(--accent)" strokeWidth="1.5" />
                      <path
                        d="M9 33L19 24L27 31L33 26L39 33"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <p className="font-mono text-xs text-[#181818] dark:text-[#F2EFE9] break-all max-w-sm">
                      {activePhotoUrl}
                    </p>
                    <p className="mt-1 text-xs text-[#5C5852] dark:text-[#A39E95] max-w-xs">
                      Snapshot preview temporarily unavailable.
                    </p>
                  </div>
                )}

                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous photo"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#F7F5F0]/92 dark:bg-[#1E1D1B]/92 border border-[#D8D3CA] dark:border-[#2B2926] text-[#181818] dark:text-[#F2EFE9] flex items-center justify-center hover:bg-[#EDE8E0] dark:hover:bg-[#262421] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47]"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next photo"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#F7F5F0]/92 dark:bg-[#1E1D1B]/92 border border-[#D8D3CA] dark:border-[#2B2926] text-[#181818] dark:text-[#F2EFE9] flex items-center justify-center hover:bg-[#EDE8E0] dark:hover:bg-[#262421] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47]"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>

              {/* Photo Caption & Thumbnail Selector */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <h4 className="font-display text-base font-bold text-[#181818] dark:text-[#F2EFE9]">
                    {activePhoto.caption}
                  </h4>
                  {(activePhoto.location || activePhoto.date) && (
                    <p className="mt-0.5 text-xs text-[#5C5852] dark:text-[#A39E95]">
                      {[activePhoto.location, activePhoto.date].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  {activePhoto.notes && (
                    <p className="mt-2 text-xs sm:text-[13.5px] leading-relaxed text-[#5C5852] dark:text-[#A39E95]">
                      {activePhoto.notes}
                    </p>
                  )}
                </div>

                {gallery.length > 1 && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    {gallery.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPhotoIndex(idx)}
                        aria-label={`View photo ${idx + 1}: ${item.caption}`}
                        aria-current={idx === photoIndex ? 'true' : undefined}
                        className={`px-2.5 py-1 rounded-full font-mono text-[11px] transition-colors cursor-pointer border ${
                          idx === photoIndex
                            ? 'bg-[#181818] dark:bg-[#F2EFE9] text-[#EDE8E0] dark:text-[#141312] border-[#181818] dark:border-[#F2EFE9]'
                            : 'bg-transparent text-[#5C5852] dark:text-[#A39E95] border-[#D8D3CA] dark:border-[#2B2926] hover:border-[#181818] dark:hover:border-[#F2EFE9]'
                        }`}
                      >
                        {formatStationIndex(idx)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Embedded Demo Video (YouTube or Direct MP4) */}
          {showcase.demoVideoUrl && (
            <div className="space-y-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D95D39] dark:text-[#E66C47]">
                DEMO WALKTHROUGH
              </p>

              <div className="relative w-full aspect-video rounded-[18px] overflow-hidden bg-[#141312] border border-[#D8D3CA] dark:border-[#2B2926]">
                {youtubeEmbed ? (
                  <iframe
                    src={youtubeEmbed}
                    title={`${station.heading} demo video`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                ) : (
                  directDemoVideoUrl && (
                    <>
                      {!demoVideoFailed ? (
                        <video
                          key={directDemoVideoUrl}
                          data-testid="drawer-demo-video"
                          src={directDemoVideoUrl}
                          poster={demoVideoPoster}
                          controls
                          playsInline
                          preload="none"
                          aria-label={`${station.heading} demo walkthrough video`}
                          onError={() => setDemoVideoFailed(true)}
                          className="w-full h-full object-contain bg-[#141312] block"
                        />
                      ) : (
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#1F1E1C] to-[#141312] text-[#F2EFE9]">
                          <div className="w-12 h-12 rounded-full border border-[#E66C47]/70 bg-[#E66C47]/15 flex items-center justify-center mb-3">
                            <Play
                              className="w-5 h-5 text-[#E66C47] fill-current ml-0.5"
                              aria-hidden="true"
                            />
                          </div>
                          <p className="font-display text-sm sm:text-base font-bold">
                            Demo Video Temporarily Unavailable
                          </p>
                          <p className="mt-1.5 text-xs text-[#F2EFE9]/75 max-w-sm leading-relaxed">
                            Unable to load{' '}
                            <code className="font-mono text-[#F2EFE9] bg-white/10 px-1.5 py-0.5 rounded break-all">
                              {showcase.demoVideoUrl}
                            </code>
                          </p>
                        </div>
                      )}
                    </>
                  )
                )}
              </div>
            </div>
          )}

          {/* Key Highlights */}
          {showcase.highlights && showcase.highlights.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D95D39] dark:text-[#E66C47]">
                KEY HIGHLIGHTS
              </h4>
              <ul className="space-y-2.5 pl-5">
                {showcase.highlights.map((item) => (
                  <li
                    key={item}
                    className="relative text-[14px] sm:text-[14.5px] leading-relaxed text-[#5C5852] dark:text-[#A39E95] before:content-[''] before:absolute before:-left-4 before:top-[0.65em] before:w-1.5 before:h-px before:bg-[#D95D39] dark:before:bg-[#E66C47]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Optional Technical Breakdown Sections */}
          {showcase.sections && showcase.sections.length > 0 && (
            <div className="space-y-6 pt-2">
              {showcase.sections.map((section, idx) => (
                <div key={section.title} className="space-y-2.5">
                  <h4 className="font-display text-base font-bold text-[#181818] dark:text-[#F2EFE9] flex items-baseline gap-2.5">
                    <span className="font-mono text-xs text-[#D95D39] dark:text-[#E66C47]">
                      {formatStationIndex(idx)}.
                    </span>
                    <span>{section.title}</span>
                  </h4>
                  <ul className="space-y-2 pl-6">
                    {section.points.map((point) => (
                      <li
                        key={point}
                        className="relative text-[14px] leading-relaxed text-[#5C5852] dark:text-[#A39E95] before:content-[''] before:absolute before:-left-4 before:top-[0.65em] before:w-1.5 before:h-px before:bg-[#D95D39] dark:before:bg-[#E66C47]"
                      >
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {/* Outcome Note */}
          {showcase.outcome && (
            <div className="pt-6 border-t border-[#D8D3CA] dark:border-[#2B2926]">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D95D39] dark:text-[#E66C47]">
                OUTCOME
              </p>
              <p className="mt-2 text-[14.5px] sm:text-[15px] font-medium leading-relaxed text-[#181818] dark:text-[#F2EFE9]">
                {showcase.outcome}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
