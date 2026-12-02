import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import {
  buildSCurvePath,
  computeWalkerHandoff,
  resolveWalkerDirection,
  type Point2D,
} from '../utils/pathwayMath';
import { PROFILE } from '../config/profile';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

interface PathwayCanvasProps {
  stationCount: number;
  wrapperRef: React.RefObject<HTMLDivElement | null>;
  mediaRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  footerAnchorRef: React.RefObject<HTMLDivElement | null>;
  onActiveStationChange: (stationIndex: number, isAtFooter: boolean) => void;
}

interface LayoutGeometry {
  width: number;
  height: number;
  pathD: string;
  stationTs: number[];
  anchors: Point2D[];
  isMobile: boolean;
}

export function PathwayCanvas({
  stationCount,
  wrapperRef,
  mediaRefs,
  footerAnchorRef,
  onActiveStationChange,
}: PathwayCanvasProps) {
  const svgPathRef = useRef<SVGPathElement | null>(null);
  const maskPathRef = useRef<SVGPathElement | null>(null);
  const walkerPositionRef = useRef<HTMLDivElement | null>(null);
  const walkerHandoffRef = useRef<HTMLDivElement | null>(null);
  const walkerFlipRef = useRef<HTMLDivElement | null>(null);
  const walkerImgRef = useRef<HTMLImageElement | null>(null);
  const walkerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isWalkingRef = useRef<boolean>(false);
  const hasFrozenFrameRef = useRef<boolean>(false);

  const [geometry, setGeometry] = useState<LayoutGeometry>({
    width: 0,
    height: 0,
    pathD: '',
    stationTs: [],
    anchors: [],
    isMobile: false,
  });

  const [failedWalkerUrl, setFailedWalkerUrl] = useState<string | null>(null);
  const walkerImageUrl = PROFILE.walkerImageUrl;
  const isWalkerBroken = !walkerImageUrl || failedWalkerUrl === walkerImageUrl;

  const captureStillFrame = useCallback((): boolean => {
    const img = walkerImgRef.current;
    const canvas = walkerCanvasRef.current;
    if (!img || !canvas || !img.complete || img.naturalWidth === 0 || img.naturalHeight === 0) {
      return false;
    }
    if (canvas.width !== img.naturalWidth || canvas.height !== img.naturalHeight) {
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    hasFrozenFrameRef.current = true;
    return true;
  }, []);

  const syncWalkerPlayback = useCallback(
    (walking: boolean) => {
      const wasWalking = isWalkingRef.current;
      isWalkingRef.current = walking;
      const posEl = walkerPositionRef.current;
      const img = walkerImgRef.current;
      const canvas = walkerCanvasRef.current;

      if (posEl) {
        posEl.setAttribute('data-walking', walking ? 'true' : 'false');
      }
      if (!img || !canvas) return;

      if (walking) {
        img.classList.add('opacity-100');
        img.classList.remove('opacity-0');
        canvas.classList.add('opacity-0');
        canvas.classList.remove('opacity-100');
        return;
      }

      // Freeze the current transparent frame right as walking stops (while img is visible) or on initial load
      if (wasWalking || !hasFrozenFrameRef.current) {
        captureStillFrame();
      }

      if (hasFrozenFrameRef.current) {
        canvas.classList.add('opacity-100');
        canvas.classList.remove('opacity-0');
        img.classList.add('opacity-0');
        img.classList.remove('opacity-100');
      } else {
        img.classList.add('opacity-100');
        img.classList.remove('opacity-0');
        canvas.classList.add('opacity-0');
        canvas.classList.remove('opacity-100');
      }
    },
    [captureStillFrame],
  );

  const handleWalkerImageLoad = useCallback(() => {
    captureStillFrame();
    syncWalkerPlayback(isWalkingRef.current);
  }, [captureStillFrame, syncWalkerPlayback]);

  // If the animated WebP is already cached before React attaches onLoad, freeze its initial frame immediately
  useEffect(() => {
    hasFrozenFrameRef.current = false;
    const img = walkerImgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      captureStillFrame();
      syncWalkerPlayback(isWalkingRef.current);
    }
  }, [walkerImageUrl, geometry.pathD, captureStillFrame, syncWalkerPlayback]);

  // Measure DOM anchors and compute continuous S-curve (desktop) or left-edge track (mobile)
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    let rafId = 0;

    const measure = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const wrapperRect = wrapper.getBoundingClientRect();
        const width = Math.round(wrapperRect.width);
        const height = Math.round(wrapperRect.height);
        if (width === 0 || height === 0) return;

        const isMobile = window.innerWidth < 768;
        const stationElements = mediaRefs.current
          .slice(0, stationCount)
          .filter((el): el is HTMLDivElement => el !== null);
        if (stationElements.length === 0) return;

        const footerEl = footerAnchorRef.current;
        const footerRect = footerEl ? footerEl.getBoundingClientRect() : null;

        // Unified S-curve pathway across both desktop and mobile viewports
        const anchors: Point2D[] = stationElements.map((el) => {
          const r = el.getBoundingClientRect();
          return {
            x: r.left - wrapperRect.left + r.width * 0.5,
            y: r.top - wrapperRect.top + r.height * 0.52,
          };
        });

        const footerAnchor: Point2D = footerRect
          ? {
              x: width * 0.5,
              y: footerRect.top - wrapperRect.top + 4,
            }
          : { x: width * 0.5, y: height - 180 };

        const computed = buildSCurvePath(anchors, footerAnchor);
        setGeometry((prev) => {
          if (
            prev.width === width &&
            prev.height === height &&
            prev.pathD === computed.pathD &&
            prev.isMobile === isMobile
          ) {
            return prev;
          }
          return {
            width,
            height,
            pathD: computed.pathD,
            stationTs: computed.stationTs,
            anchors: computed.anchors,
            isMobile,
          };
        });
      });
    };

    measure();

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(wrapper);

    window.addEventListener('resize', measure, { passive: true });
    // Re-measure after web fonts settle so vertical spacing is exact
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measure);
    }

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [stationCount, wrapperRef, mediaRefs, footerAnchorRef]);

  // Bind GSAP MotionPathPlugin + ScrollTrigger whenever geometry updates
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const pathEl = svgPathRef.current;
    const maskPathEl = maskPathRef.current;
    const walkerPosEl = walkerPositionRef.current;
    const walkerHandoffEl = walkerHandoffRef.current;
    const walkerFlipEl = walkerFlipRef.current;

    if (
      !wrapper ||
      !pathEl ||
      !maskPathEl ||
      !walkerPosEl ||
      !walkerHandoffEl ||
      !walkerFlipEl ||
      !geometry.pathD
    ) {
      return;
    }

    const totalLen = pathEl.getTotalLength();
    maskPathEl.style.strokeDasharray = `${totalLen}`;
    maskPathEl.style.strokeDashoffset = `${totalLen}`;

    let prevX = geometry.anchors[0]?.x ?? 0;
    let prevProgress = 0;
    let direction: 'left' | 'right' = 'left'; // Station 01 is right, moving toward Station 02 on left
    let pauseTimer: number | null = null;
    let lastReportedStation = -1;
    let lastReportedFooter = false;

    const triggerWalkerWalk = () => {
      if (!isWalkingRef.current) {
        syncWalkerPlayback(true);
      }

      if (pauseTimer !== null) {
        window.clearTimeout(pauseTimer);
      }
      pauseTimer = window.setTimeout(() => {
        pauseTimer = null;
        syncWalkerPlayback(false);
      }, 100);
    };

    const applyVisualState = (progress: number, isInitial = false) => {
      // 1. Progressive terracotta dotted path reveal behind the walker
      maskPathEl.style.strokeDashoffset = `${Math.max(0, totalLen * (1 - progress))}`;

      // 2. Station handoff fade/scale when reaching a station's focal point (scales dynamically with N stations)
      const handoffRadius = Math.min(0.056, 0.34 / Math.max(4, stationCount));
      const handoff = computeWalkerHandoff(progress, geometry.stationTs, handoffRadius);
      gsap.set(walkerHandoffEl, {
        opacity: handoff.opacity,
        scale: handoff.scale,
        force3D: true,
      });
      walkerPosEl.setAttribute(
        'data-handoff',
        handoff.isHiddenAtStation ? 'hidden' : 'visible',
      );
      walkerPosEl.setAttribute('data-progress', progress.toFixed(3));

      // 3. Auto-flip direction on inner wrapper along S-curve bends (never conflicts with MotionPath)
      const currentX = Number(gsap.getProperty(walkerPosEl, 'x')) || prevX;
      if (!isInitial) {
        const dx = currentX - prevX;
        const nextDir = resolveWalkerDirection(dx, direction, 0.35);
        if (nextDir !== direction) {
          direction = nextDir;
          gsap.to(walkerFlipEl, {
            scaleX: direction === 'left' ? -1 : 1,
            duration: 0.25,
            ease: 'power2.out',
            overwrite: 'auto',
            force3D: true,
          });
        }
      }
      walkerPosEl.setAttribute('data-direction', direction);
      prevX = currentX;

      // 4. Animate walker while gliding, freeze onto still canvas 100ms after glide settles
      if (!isInitial && Math.abs(progress - prevProgress) > 0.00012) {
        triggerWalkerWalk();
      }
      prevProgress = progress;

      // 5. Notify active station & footer state for Navbar + ChapterRail
      const isAtFooter = progress > 0.92;
      if (
        handoff.nearestStationIndex !== lastReportedStation ||
        isAtFooter !== lastReportedFooter
      ) {
        lastReportedStation = handoff.nearestStationIndex;
        lastReportedFooter = isAtFooter;
        onActiveStationChange(handoff.nearestStationIndex, isAtFooter);
      }
    };

    const ctx = gsap.context(() => {
      gsap.set(walkerFlipEl, { scaleX: -1, force3D: true });

      let motionTween: gsap.core.Tween | null = null;
      motionTween = gsap.to(walkerPosEl, {
        force3D: true,
        motionPath: {
          path: pathEl,
          align: pathEl,
          alignOrigin: [0.5, 0.78],
          autoRotate: false,
        },
        ease: 'none',
        onUpdate: () => {
          if (motionTween) {
            applyVisualState(motionTween.progress(), false);
          }
        },
        scrollTrigger: {
          trigger: wrapper,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.9,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            applyVisualState(self.progress, true);
          },
        },
      });

      // Initialize at current scroll progress in paused still state
      const st = motionTween.scrollTrigger;
      if (st) {
        applyVisualState(st.progress, true);
      }
      syncWalkerPlayback(false);
    }, wrapper);

    ScrollTrigger.refresh();

    return () => {
      if (pauseTimer !== null) {
        window.clearTimeout(pauseTimer);
      }
      syncWalkerPlayback(false);
      ctx.revert();
    };
  }, [geometry, wrapperRef, onActiveStationChange, syncWalkerPlayback, stationCount]);

  if (!geometry.pathD || geometry.width === 0 || geometry.height === 0) {
    return null;
  }

  return (
    <>
      {/* Architectural S-Curve SVG Layer (z-0, contained in inset-0 so it never inflates scrollHeight) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <svg
          data-testid="pathway-svg"
          width={geometry.width}
          height={geometry.height}
          viewBox={`0 0 ${geometry.width} ${geometry.height}`}
          className="block overflow-visible"
        >
          <defs>
            <mask id="pathway-progress-mask" maskUnits="userSpaceOnUse">
              <path
                ref={maskPathRef}
                d={geometry.pathD}
                fill="none"
                stroke="white"
                strokeWidth="12"
                strokeLinecap="round"
              />
            </mask>
          </defs>

          {/* Base subtle architectural guide track (#C8C0B4 light / #2E2C29 dark) */}
          <path
            ref={svgPathRef}
            d={geometry.pathD}
            fill="none"
            stroke="var(--track-base)"
            strokeWidth="2"
            strokeDasharray="4 7"
            strokeLinecap="round"
          />

          {/* Progressive Terracotta (#D95D39 light / #E66C47 dark) dotted overlay drawn behind walker */}
          <path
            d={geometry.pathD}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2.4"
            strokeDasharray="4 7"
            strokeLinecap="round"
            mask="url(#pathway-progress-mask)"
          />

          {/* Crisp anchor waypoint dots along the curve */}
          {geometry.anchors.map((pt, idx) => (
            <circle
              key={`${pt.x}-${pt.y}-${idx}`}
              cx={pt.x}
              cy={pt.y}
              r={idx === geometry.anchors.length - 1 ? 3.5 : 3}
              fill="var(--accent)"
              fillOpacity={idx === geometry.anchors.length - 1 ? 0.85 : 0.45}
            />
          ))}
        </svg>
      </div>

      {/* Scroll-Synced 3D Walking Character Layer (z-20 above path, fades at station handoffs) */}
      <div
        ref={walkerPositionRef}
        data-testid="pathway-walker"
        data-walking="false"
        data-direction="left"
        data-handoff="hidden"
        className="pointer-events-none absolute top-0 left-0 z-20 w-[108px] h-[108px] sm:w-32 sm:h-32 md:w-[180px] md:h-[180px] will-change-transform"
      >
        <div
          ref={walkerHandoffRef}
          className="w-full h-full flex flex-col items-center justify-center will-change-transform"
        >
          <div
            ref={walkerFlipRef}
            data-testid="pathway-walker-flip"
            className="w-full h-full flex items-center justify-center will-change-transform"
          >
            {!isWalkerBroken ? (
              <div className="relative w-full h-full walker-shadow select-none">
                <img
                  key={walkerImageUrl}
                  ref={walkerImgRef}
                  data-testid="pathway-walker-img"
                  src={walkerImageUrl}
                  alt="3D walking engineer character along the portfolio pathway"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  onLoad={handleWalkerImageLoad}
                  onError={() => setFailedWalkerUrl(walkerImageUrl)}
                  className="absolute inset-0 w-full h-full object-contain block select-none opacity-100"
                />
                <canvas
                  ref={walkerCanvasRef}
                  data-testid="pathway-walker-still"
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-contain block select-none opacity-0"
                />
              </div>
            ) : (
              <div
                aria-hidden="true"
                className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-full bg-[#EDE8E0] dark:bg-[#1E1D1B] border border-[#D95D39] dark:border-[#E66C47] flex items-center justify-center shadow-sm walker-shadow"
              >
                <svg
                  className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-[#181818] dark:text-[#F2EFE9]"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  {/* Minimal hard-hat engineer walker glyph */}
                  <path
                    d="M7 9.5C7 6.8 9.2 5 12 5C14.8 5 17 6.8 17 9.5H7Z"
                    fill="var(--accent)"
                  />
                  <circle cx="12" cy="11.5" r="2.2" stroke="currentColor" strokeWidth="1.5" />
                  <path
                    d="M9 19L11.2 15.2H12.8L15 19M10.5 14.8V16.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            )}
          </div>

          {/* Keep filename readout outside walkerFlipRef so scaleX(-1) never mirrors text */}
          {isWalkerBroken && (
            <span
              aria-hidden="true"
              className="-mt-3 md:-mt-6 px-1.5 py-0.5 rounded bg-[#EDE8E0]/95 dark:bg-[#1E1D1B]/95 border border-[#D8D3CA] dark:border-[#2B2926] font-mono text-[8px] md:text-[9px] text-[#5C5852] dark:text-[#A39E95] whitespace-nowrap shadow-xs"
            >
              walker.webp
            </span>
          )}
        </div>
      </div>
    </>
  );
}
