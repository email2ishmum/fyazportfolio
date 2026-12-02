import type { NavSectionId, StationItem } from '../data/stations';

export interface Point2D {
  x: number;
  y: number;
}

export interface StationPathMetrics {
  /** SVG path `d` attribute */
  pathD: string;
  /** Normalized scroll progress [0..1] for each station's focal point */
  stationTs: number[];
  /** Anchor coordinates used to build the curve */
  anchors: Point2D[];
  /** Total estimated length used for proportional stationTs */
  estimatedLength: number;
}

export interface WalkerHandoffState {
  opacity: number;
  scale: number;
  isHiddenAtStation: boolean;
  nearestStationIndex: number;
}

/**
 * Estimates cubic bezier arc length using 12-step chord sampling for accurate
 * normalized station focal progress `t` along any N-station S-curve.
 */
export function estimateCubicLength(
  p0: Point2D,
  c1: Point2D,
  c2: Point2D,
  p3: Point2D,
  steps = 12,
): number {
  let length = 0;
  let prev = p0;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const x =
      mt * mt * mt * p0.x +
      3 * mt * mt * t * c1.x +
      3 * mt * t * t * c2.x +
      t * t * t * p3.x;
    const y =
      mt * mt * mt * p0.y +
      3 * mt * mt * t * c1.y +
      3 * mt * t * t * c2.y +
      t * t * t * p3.y;
    length += Math.hypot(x - prev.x, y - prev.y);
    prev = { x, y };
  }
  return length;
}

/**
 * Builds a single continuous architectural S-curve SVG path weaving through
 * ANY number of alternating station focal points and finishing smoothly at the centered footer.
 */
export function buildSCurvePath(
  stationAnchors: Point2D[],
  footerAnchor?: Point2D,
): StationPathMetrics {
  if (stationAnchors.length === 0) {
    return { pathD: '', stationTs: [], anchors: [], estimatedLength: 0 };
  }

  const allAnchors = footerAnchor ? [...stationAnchors, footerAnchor] : [...stationAnchors];
  const commands: string[] = [`M ${allAnchors[0].x.toFixed(1)} ${allAnchors[0].y.toFixed(1)}`];
  const cumulativeLengths: number[] = [0];
  let totalLength = 0;

  for (let i = 0; i < allAnchors.length - 1; i++) {
    const a = allAnchors[i];
    const b = allAnchors[i + 1];
    const dy = b.y - a.y;

    // Smooth architectural S-bend: graceful vertical exit/entry with crisp horizontal sweep
    const c1: Point2D = {
      x: a.x,
      y: a.y + dy * 0.48,
    };
    const c2: Point2D = {
      x: b.x,
      y: b.y - dy * 0.48,
    };

    commands.push(
      `C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`,
    );

    totalLength += estimateCubicLength(a, c1, c2, b);
    cumulativeLengths.push(totalLength);
  }

  const safeTotal = totalLength > 0 ? totalLength : 1;
  const stationTs = stationAnchors.map((_, idx) =>
    Number((cumulativeLengths[idx] / safeTotal).toFixed(4)),
  );

  return {
    pathD: commands.join(' '),
    stationTs,
    anchors: allAnchors,
    estimatedLength: totalLength,
  };
}

/**
 * Computes walker visibility during station handoff.
 * Scales handoff radius proportionally if the number of stations grows or shrinks.
 */
export function computeWalkerHandoff(
  progress: number,
  stationTs: number[],
  handoffRadius = 0.048,
): WalkerHandoffState {
  if (stationTs.length === 0) {
    return { opacity: 1, scale: 1, isHiddenAtStation: false, nearestStationIndex: 0 };
  }

  let nearestIdx = 0;
  let minDist = Infinity;

  for (let i = 0; i < stationTs.length; i++) {
    const dist = Math.abs(progress - stationTs[i]);
    if (dist < minDist) {
      minDist = dist;
      nearestIdx = i;
    }
  }

  if (minDist >= handoffRadius) {
    return {
      opacity: 1,
      scale: 1,
      isHiddenAtStation: false,
      nearestStationIndex: nearestIdx,
    };
  }

  const coreRadius = handoffRadius * 0.42;
  if (minDist <= coreRadius) {
    return {
      opacity: 0,
      scale: 0.72,
      isHiddenAtStation: true,
      nearestStationIndex: nearestIdx,
    };
  }

  const normalized = (minDist - coreRadius) / (handoffRadius - coreRadius);
  const eased = normalized * normalized * (3 - 2 * normalized);

  return {
    opacity: Number(eased.toFixed(3)),
    scale: Number((0.72 + 0.28 * eased).toFixed(3)),
    isHiddenAtStation: eased < 0.35,
    nearestStationIndex: nearestIdx,
  };
}

/**
 * Resolves horizontal facing direction with a small hysteresis threshold
 * so micro-jitter on nearly vertical curve tangents does not flip the walker.
 */
export function resolveWalkerDirection(
  deltaX: number,
  currentDirection: 'left' | 'right',
  threshold = 0.35,
): 'left' | 'right' {
  if (deltaX < -threshold) return 'left';
  if (deltaX > threshold) return 'right';
  return currentDirection;
}

/**
 * Dynamically maps the active station index to its declared `navSection` in `stations`,
 * or `'contact'` when scrolled to the footer. Works for any number of stations.
 */
export function getActiveNavSection(
  activeStationIndex: number,
  isAtFooter: boolean,
  stations: Pick<StationItem, 'navSection'>[],
): NavSectionId {
  if (isAtFooter) return 'contact';
  const clamped = Math.max(0, Math.min(stations.length - 1, activeStationIndex));
  return stations[clamped]?.navSection ?? 'journey';
}

/**
 * Derives alternating layout side automatically from array index:
 * even indices (01, 03, 05, 07...) -> text-left, media-right
 * odd indices  (02, 04, 06...)     -> media-left, text-right
 */
export function getAlternatingLayout(index: number): 'text-left' | 'media-left' {
  return index % 2 === 0 ? 'text-left' : 'media-left';
}

/**
 * Computes subtle scroll-linked opacity for a station's text column so the viewer's
 * eye naturally gravitates toward the central media portals while moving along the S-curve.
 *
 * - Hero (start: 'top top', end: 'bottom top'): starts at full 1.0 at rest (scrollY=0)
 *   and gently recedes toward `minOpacity` as the viewer scrolls onward.
 * - Subsequent stations (start: 'top bottom', end: 'bottom top'): softly fades in from
 *   `minOpacity` -> 1.0 as the station enters the central reading band, holds crisp at 1.0
 *   while centered, then softly recedes to `minOpacity` as the viewer moves to the next curve.
 */
export function computeTextFocusOpacity(
  progress: number,
  isHero: boolean,
  minOpacity = 0.42,
): number {
  const p = Math.max(0, Math.min(1, progress));
  const smoothstep = (t: number) => t * t * (3 - 2 * t);

  if (isHero) {
    if (p <= 0.18) return 1;
    if (p >= 0.88) return minOpacity;
    const t = smoothstep((p - 0.18) / (0.88 - 0.18));
    return Number((1 - (1 - minOpacity) * t).toFixed(3));
  }

  // Non-hero stations: [0..0.30] fade in, [0.30..0.70] full focus, [0.70..1.0] fade out
  if (p < 0.3) {
    const t = smoothstep(p / 0.3);
    return Number((minOpacity + (1 - minOpacity) * t).toFixed(3));
  }
  if (p > 0.7) {
    const t = smoothstep((p - 0.7) / 0.3);
    return Number((1 - (1 - minOpacity) * t).toFixed(3));
  }
  return 1;
}

export interface NavbarScrollDecision {
  isHidden: boolean;
  shouldCloseMenu: boolean;
  nextLastScrollY: number;
}

/**
 * Pure scroll-direction state machine for the smart auto-hide top navbar:
 * - Always visible when `scrollY < hideAfterPx` (default 80px).
 * - Ignores micro-scroll jitter smaller than `deltaThresholdPx` (default 8px).
 * - Hides on downward scroll past `hideAfterPx`; reveals immediately on upward scroll.
 * - Auto-closes an open menu popover once scroll movement exceeds `deltaThresholdPx`.
 */
export function computeNavbarScrollState(
  currentScrollY: number,
  lastScrollY: number,
  currentlyHidden: boolean,
  menuOpen: boolean,
  hideAfterPx = 80,
  deltaThresholdPx = 8,
): NavbarScrollDecision {
  const y = Math.max(0, currentScrollY);
  const delta = y - lastScrollY;

  if (y < hideAfterPx) {
    return {
      isHidden: false,
      shouldCloseMenu: menuOpen && Math.abs(delta) >= deltaThresholdPx,
      nextLastScrollY: Math.abs(delta) >= deltaThresholdPx || y === 0 ? y : lastScrollY,
    };
  }

  if (Math.abs(delta) < deltaThresholdPx) {
    return {
      isHidden: menuOpen ? false : currentlyHidden,
      shouldCloseMenu: false,
      nextLastScrollY: lastScrollY,
    };
  }

  if (delta > 0) {
    return {
      isHidden: true,
      shouldCloseMenu: menuOpen,
      nextLastScrollY: y,
    };
  }

  return {
    isHidden: false,
    shouldCloseMenu: menuOpen,
    nextLastScrollY: y,
  };
}


