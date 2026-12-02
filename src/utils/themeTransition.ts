import { flushSync } from 'react-dom';

export type ThemeMode = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'fy-portfolio-theme';

export interface RippleOrigin {
  x: number;
  y: number;
}

/**
 * Resolves initial theme from persisted storage, defaulting cleanly to `'light'`.
 */
export function resolveInitialTheme(storedValue: string | null | undefined): ThemeMode {
  return storedValue === 'dark' ? 'dark' : 'light';
}

/**
 * Computes the minimum radius needed for a circular reveal originating at `(x, y)`
 * to completely cover all four corners of the viewport.
 */
export function computeRippleEndRadius(
  x: number,
  y: number,
  viewportWidth: number,
  viewportHeight: number,
): number {
  const maxX = Math.max(x, Math.max(0, viewportWidth - x));
  const maxY = Math.max(y, Math.max(0, viewportHeight - y));
  return Math.hypot(maxX, maxY);
}

/**
 * Applies `.dark` class on `<html>` and persists the theme mode to `localStorage`.
 */
export function syncThemeDocument(mode: ThemeMode): void {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', mode === 'dark');
    document.documentElement.style.colorScheme = mode;
  }
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore storage quota/privacy restrictions cleanly
  }
}

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
}

/**
 * Triggers a View Transitions API expanding circular clip-path reveal originating
 * from the exact `(x, y)` coordinates of the Moon/Sun toggle button.
 * Falls back smoothly to a subtle CSS color transition when unsupported or
 * when `prefers-reduced-motion: reduce` is active.
 */
export function runThemeRippleTransition(
  nextTheme: ThemeMode,
  origin: RippleOrigin,
  onApplyState: (mode: ThemeMode) => void,
): void {
  const doc = document as Document & {
    startViewTransition?: (callback: () => void) => ViewTransitionLike;
  };

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const commit = () => {
    syncThemeDocument(nextTheme);
    flushSync(() => {
      onApplyState(nextTheme);
    });
  };

  if (typeof doc.startViewTransition !== 'function' || prefersReducedMotion) {
    if (!prefersReducedMotion && typeof document !== 'undefined') {
      document.documentElement.classList.add('theme-transition-fallback');
      window.setTimeout(() => {
        document.documentElement.classList.remove('theme-transition-fallback');
      }, 360);
    }
    commit();
    return;
  }

  const endRadius = computeRippleEndRadius(
    origin.x,
    origin.y,
    window.innerWidth,
    window.innerHeight,
  );

  const transition = doc.startViewTransition(() => {
    commit();
  });

  transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${origin.x}px ${origin.y}px)`,
            `circle(${endRadius}px at ${origin.x}px ${origin.y}px)`,
          ],
        },
        {
          duration: 600,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      );
    })
    .catch(() => {
      // If transition is skipped/aborted, theme state is already committed
    });
}
