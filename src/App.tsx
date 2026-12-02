import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  STATIONS,
  buildNavLinks,
  type NavSectionId,
  type StationItem,
} from './data/stations';
import { getActiveNavSection } from './utils/pathwayMath';
import { computeVideoPreloadPlan } from './utils/mediaRegistry';
import {
  THEME_STORAGE_KEY,
  resolveInitialTheme,
  runThemeRippleTransition,
  syncThemeDocument,
  type RippleOrigin,
  type ThemeMode,
} from './utils/themeTransition';
import { Navbar } from './components/Navbar';
import { ChapterRail } from './components/ChapterRail';
import { PathwayCanvas } from './components/PathwayCanvas';
import { StationBlock } from './components/StationBlock';
import { StationDrawer } from './components/StationDrawer';
import { Footer } from './components/Footer';

function getStoredTheme(): ThemeMode {
  try {
    return resolveInitialTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'light';
  }
}

export default function App() {
  const pathwayWrapperRef = useRef<HTMLDivElement | null>(null);
  const mediaRefs = useRef<(HTMLDivElement | null)[]>([]);
  const footerAnchorRef = useRef<HTMLDivElement | null>(null);

  const [theme, setTheme] = useState<ThemeMode>(getStoredTheme);
  const [activeStationIndex, setActiveStationIndex] = useState(0);
  const [isAtFooter, setIsAtFooter] = useState(false);
  const [activeDrawerState, setActiveDrawerState] = useState<{
    stationId: string;
    photoIndex: number;
  } | null>(null);

  const navLinks = useMemo(() => buildNavLinks(STATIONS), []);
  const firstStationId = STATIONS[0]?.id ?? 'intro';
  const secondStationId = STATIONS[1]?.id;

  const preloadPlan = useMemo(
    () => computeVideoPreloadPlan(STATIONS, activeStationIndex),
    [activeStationIndex],
  );

  // Keep <html> class synchronized with persisted theme
  useEffect(() => {
    syncThemeDocument(theme);
  }, [theme]);

  // Active + Next station video preloader: injects a single crossOrigin="anonymous"
  // <link rel="preload" as="video"> hint for the next station's R2 video and cleans up stale links.
  useEffect(() => {
    const href = preloadPlan.nextVideoHref;
    if (!href) return;

    const linkEl = document.createElement('link');
    linkEl.rel = 'preload';
    linkEl.as = 'video';
    linkEl.href = href;
    linkEl.crossOrigin = 'anonymous';
    linkEl.setAttribute('data-station-video-preload', 'true');
    document.head.appendChild(linkEl);

    return () => {
      if (linkEl.parentNode) {
        linkEl.parentNode.removeChild(linkEl);
      }
    };
  }, [preloadPlan.nextVideoHref]);

  const handleToggleTheme = useCallback(
    (origin: RippleOrigin) => {
      const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
      runThemeRippleTransition(nextTheme, origin, setTheme);
    },
    [theme],
  );

  const handleActiveStationChange = useCallback(
    (stationIndex: number, atFooter: boolean) => {
      setActiveStationIndex(stationIndex);
      setIsAtFooter(atFooter);
    },
    [],
  );

  const handleSmoothScroll = useCallback(
    (targetId: string) => {
      if (targetId === firstStationId) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (targetId === 'footer-contact') {
        window.scrollTo({
          top: document.documentElement.scrollHeight - window.innerHeight,
          behavior: 'smooth',
        });
        return;
      }
      const el = document.getElementById(targetId);
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    },
    [firstStationId],
  );

  const handleOpenShowcase = useCallback(
    (station: StationItem, initialPhotoIndex = 0) => {
      setActiveDrawerState({ stationId: station.id, photoIndex: initialPhotoIndex });
    },
    [],
  );

  const activeNavSection: NavSectionId = getActiveNavSection(
    activeStationIndex,
    isAtFooter,
    STATIONS,
  );

  const activeDrawerIndex = activeDrawerState
    ? STATIONS.findIndex((s) => s.id === activeDrawerState.stationId)
    : -1;
  const activeDrawerStation =
    activeDrawerIndex >= 0 ? STATIONS[activeDrawerIndex] : null;

  return (
    <div className="min-h-screen bg-[#EDE8E0] dark:bg-[#141312] text-[#181818] dark:text-[#F2EFE9] relative">
      {/* Fixed 3-Column Minimalist Swiss Top Navigation */}
      <Navbar
        navLinks={navLinks}
        homeTargetId={firstStationId}
        activeSection={activeNavSection}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNavigate={handleSmoothScroll}
      />

      {/* Fixed Right-Edge Vertical Chapter Rail (dynamically driven by stations.ts) */}
      <ChapterRail
        stations={STATIONS}
        activeStationIndex={activeStationIndex}
        onSelectStation={handleSmoothScroll}
      />

      {/* Single Continuous S-Curve Scrollytelling Canvas */}
      <main
        ref={pathwayWrapperRef}
        className="relative w-full overflow-x-clip"
      >
        <PathwayCanvas
          stationCount={STATIONS.length}
          wrapperRef={pathwayWrapperRef}
          mediaRefs={mediaRefs}
          footerAnchorRef={footerAnchorRef}
          onActiveStationChange={handleActiveStationChange}
        />

        {STATIONS.map((station, idx) => (
          <StationBlock
            key={station.id}
            station={station}
            stationIndex={idx}
            theme={theme}
            videoPreload={
              preloadPlan.autoPreloadIndices.includes(idx) ? 'auto' : 'metadata'
            }
            onOpenShowcase={handleOpenShowcase}
            onScrollToNext={
              idx === 0 && secondStationId
                ? () => handleSmoothScroll(secondStationId)
                : undefined
            }
            mediaAnchorRef={(el) => {
              mediaRefs.current[idx] = el;
            }}
          />
        ))}

        <Footer footerAnchorRef={footerAnchorRef} />
      </main>

      {/* Slide-Over Station Details & Photo Showcase Drawer */}
      <StationDrawer
        station={activeDrawerStation}
        stationNumberIndex={activeDrawerIndex}
        initialPhotoIndex={activeDrawerState?.photoIndex ?? 0}
        onClose={() => setActiveDrawerState(null)}
      />
    </div>
  );
}
