import type { StationItem } from '../data/stations';

export interface VideoPreloadPlan {
  autoPreloadIndices: number[];
  nextVideoHref: string | null;
}

/**
 * Computes which stations should use `preload="auto"` (active + next station)
 * and the `<link rel="preload" as="video">` href for the next station's video.
 */
export function computeVideoPreloadPlan(
  stations: StationItem[],
  activeIndex: number,
): VideoPreloadPlan {
  if (stations.length === 0) {
    return { autoPreloadIndices: [], nextVideoHref: null };
  }

  const clampedActive = Math.max(0, Math.min(stations.length - 1, activeIndex));
  const autoPreloadIndices: number[] = [clampedActive];
  const nextIndex = clampedActive + 1;

  if (nextIndex < stations.length) {
    autoPreloadIndices.push(nextIndex);
  }

  let nextVideoHref: string | null = null;
  const nextStation = stations[nextIndex];
  if (nextStation && nextStation.mediaType !== 'photo-portal' && nextStation.mediaSrc) {
    nextVideoHref = nextStation.mediaSrc;
  }

  return { autoPreloadIndices, nextVideoHref };
}

/**
 * Converts standard YouTube watch/short URLs into clean privacy-enhanced embed URLs.
 * Returns null if the URL is a direct video file (MP4/WebM) rather than YouTube.
 */
export function getYouTubeEmbedUrl(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/,
  );
  if (!match) return null;
  return `https://www.youtube-nocookie.com/embed/${match[1]}?rel=0`;
}
