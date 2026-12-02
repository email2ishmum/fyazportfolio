import { useEffect, useRef, useState } from 'react';
import { FileDown, Linkedin, Mail, MessageCircle, Moon, Sun } from 'lucide-react';
import { PROFILE, triggerResumeDownload } from '../config/profile';
import type { NavSectionId } from '../data/stations';
import { computeNavbarScrollState } from '../utils/pathwayMath';
import type { RippleOrigin, ThemeMode } from '../utils/themeTransition';

interface NavLinkItem {
  id: NavSectionId;
  label: string;
  targetId: string;
}

interface NavbarProps {
  navLinks: NavLinkItem[];
  homeTargetId: string;
  activeSection: NavSectionId;
  theme: ThemeMode;
  onToggleTheme: (origin: RippleOrigin) => void;
  onNavigate: (targetId: string) => void;
}

export function Navbar({
  navLinks,
  homeTargetId,
  activeSection,
  theme,
  onToggleTheme,
  onNavigate,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);
  const themeBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastScrollYRef = useRef(0);
  const isHiddenRef = useRef(false);
  const menuOpenRef = useRef(false);

  useEffect(() => {
    menuOpenRef.current = menuOpen;
    if (menuOpen) {
      isHiddenRef.current = false;
      setIsHidden(false);
      lastScrollYRef.current = Math.max(0, window.scrollY);
    }
  }, [menuOpen]);

  useEffect(() => {
    lastScrollYRef.current = Math.max(0, window.scrollY);
    setScrolled(window.scrollY > 18);

    const handleScroll = () => {
      const currentY = Math.max(0, window.scrollY);
      setScrolled(currentY > 18);

      const decision = computeNavbarScrollState(
        currentY,
        lastScrollYRef.current,
        isHiddenRef.current,
        menuOpenRef.current,
        80,
        8,
      );

      lastScrollYRef.current = decision.nextLastScrollY;

      if (decision.shouldCloseMenu && menuOpenRef.current) {
        menuOpenRef.current = false;
        setMenuOpen(false);
      }

      if (decision.isHidden !== isHiddenRef.current) {
        isHiddenRef.current = decision.isHidden;
        setIsHidden(decision.isHidden);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close floating popover on outside click or Escape key
  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (menuContainerRef.current && target && !menuContainerRef.current.contains(target)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleLinkClick = (targetId: string) => {
    setMenuOpen(false);
    onNavigate(targetId);
  };

  const handleThemeClick = () => {
    const btn = themeBtnRef.current;
    if (btn) {
      const rect = btn.getBoundingClientRect();
      onToggleTheme({
        x: Math.round(rect.left + rect.width / 2),
        y: Math.round(rect.top + rect.height / 2),
      });
    } else {
      onToggleTheme({ x: window.innerWidth - 36, y: 36 });
    }
  };

  const isDark = theme === 'dark';
  const navbarHidden = isHidden && !menuOpen;

  return (
    <header
      data-testid="top-navbar"
      data-hidden={navbarHidden ? 'true' : 'false'}
      onFocus={() => {
        if (isHiddenRef.current) {
          isHiddenRef.current = false;
          setIsHidden(false);
        }
      }}
      className={`fixed top-0 inset-x-0 z-40 border-b will-change-transform transition-transform duration-300 ease-out ${
        navbarHidden ? '-translate-y-full' : 'translate-y-0'
      } ${
        scrolled
          ? 'bg-[#EDE8E0]/88 dark:bg-[#141312]/88 backdrop-blur-md border-[#D8D3CA] dark:border-[#2B2926]'
          : 'bg-[#EDE8E0]/70 dark:bg-[#141312]/70 backdrop-blur-sm border-[#D8D3CA]/70 dark:border-[#2B2926]/70'
      }`}
    >
      <div className="max-w-[1260px] mx-auto px-4 sm:px-8 h-16 md:h-20 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        {/* Left: Minimalist `= MENU` Pill Toggle + Anchored Floating Popover */}
        <div ref={menuContainerRef} className="relative justify-self-start">
          <button
            type="button"
            data-testid="menu-toggle-btn"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-controls="floating-nav-popover"
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`inline-flex items-center gap-2 sm:gap-2.5 px-3 py-2 sm:px-3.5 sm:py-2 rounded-full transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47] ${
              menuOpen
                ? 'bg-[#E2DDD5] dark:bg-[#262421] text-[#181818] dark:text-[#F2EFE9]'
                : 'bg-transparent text-[#181818] dark:text-[#F2EFE9] hover:bg-[#E2DDD5]/65 dark:hover:bg-[#262421]/75'
            }`}
          >
            {/* Crisp two-line architectural hamburger glyph */}
            <span
              aria-hidden="true"
              className="relative w-3.5 h-2.5 flex flex-col justify-center gap-[4px]"
            >
              <span
                className={`block w-3.5 h-[1.5px] bg-current rounded-full transition-transform duration-200 origin-center ${
                  menuOpen ? 'translate-y-[2.75px] rotate-45' : ''
                }`}
              />
              <span
                className={`block w-3.5 h-[1.5px] bg-current rounded-full transition-transform duration-200 origin-center ${
                  menuOpen ? '-translate-y-[2.75px] -rotate-45' : ''
                }`}
              />
            </span>
            <span className="font-mono text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.16em] whitespace-nowrap">
              MENU
            </span>
          </button>

          {/* Left-Aligned Floating Rounded Popover Card */}
          <nav
            id="floating-nav-popover"
            aria-label="Primary navigation"
            aria-hidden={!menuOpen}
            className={`absolute left-0 top-full mt-2.5 w-[260px] max-w-[calc(100vw-2rem)] rounded-[28px] p-4 sm:p-5 bg-[#F7F5F0] dark:bg-[#1E1D1B] border border-[#D8D3CA] dark:border-[#2B2926] shadow-[0_24px_60px_-16px_rgba(24,24,24,0.18)] dark:shadow-[0_28px_70px_-16px_rgba(0,0,0,0.7)] origin-top-left transition-all duration-200 ${
              menuOpen
                ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                : 'opacity-0 scale-95 -translate-y-1.5 pointer-events-none'
            }`}
          >
            <ul className="flex flex-col gap-1">
              {navLinks.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <li key={link.id}>
                    <a
                      href={`#${link.targetId}`}
                      tabIndex={menuOpen ? 0 : -1}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        handleLinkClick(link.targetId);
                      }}
                      className={`group flex items-center justify-between px-3.5 py-2.5 rounded-2xl font-mono text-[11px] sm:text-xs uppercase tracking-[0.16em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47] ${
                        isActive
                          ? 'bg-[#E2DDD5]/75 dark:bg-[#262421] text-[#181818] dark:text-[#F2EFE9] font-medium'
                          : 'text-[#5C5852] dark:text-[#A39E95] hover:bg-[#E2DDD5]/50 dark:hover:bg-[#262421]/65 hover:text-[#181818] dark:hover:text-[#F2EFE9]'
                      }`}
                    >
                      <span>{link.label}</span>
                      <span
                        aria-hidden="true"
                        className={`w-1.5 h-1.5 rounded-full bg-[#D95D39] dark:bg-[#E66C47] transition-all duration-200 ${
                          isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-0 group-hover:opacity-40 group-hover:scale-75'
                        }`}
                      />
                    </a>
                  </li>
                );
              })}
            </ul>

            {/* Compact Direct Reach-Out Icon Row */}
            <div
              data-testid="popover-reachout-row"
              className="mt-3.5 pt-3.5 border-t border-[#D8D3CA]/80 dark:border-[#2B2926] flex items-center justify-between px-1.5"
            >
              <a
                href={`mailto:${PROFILE.email}`}
                tabIndex={menuOpen ? 0 : -1}
                aria-label={`Email ${PROFILE.name} at ${PROFILE.email}`}
                title="Email"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full text-[#5C5852] dark:text-[#A39E95] hover:bg-[#E2DDD5]/70 dark:hover:bg-[#262421] hover:text-[#D95D39] dark:hover:text-[#E66C47] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47]"
              >
                <Mail className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </a>
              <a
                href={PROFILE.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={menuOpen ? 0 : -1}
                aria-label={`Message ${PROFILE.name} on WhatsApp (opens in new tab)`}
                title="WhatsApp"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full text-[#5C5852] dark:text-[#A39E95] hover:bg-[#E2DDD5]/70 dark:hover:bg-[#262421] hover:text-[#D95D39] dark:hover:text-[#E66C47] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47]"
              >
                <MessageCircle className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </a>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={menuOpen ? 0 : -1}
                aria-label={`Visit ${PROFILE.name} on LinkedIn (opens in new tab)`}
                title="LinkedIn"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full text-[#5C5852] dark:text-[#A39E95] hover:bg-[#E2DDD5]/70 dark:hover:bg-[#262421] hover:text-[#D95D39] dark:hover:text-[#E66C47] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47]"
              >
                <Linkedin className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </a>
              <button
                type="button"
                tabIndex={menuOpen ? 0 : -1}
                aria-label="Download Resume PDF"
                title="Download Resume PDF"
                onClick={() => {
                  setMenuOpen(false);
                  triggerResumeDownload();
                }}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full text-[#5C5852] dark:text-[#A39E95] hover:bg-[#E2DDD5]/70 dark:hover:bg-[#262421] hover:text-[#D95D39] dark:hover:text-[#E66C47] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47]"
              >
                <FileDown className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </button>
            </div>
          </nav>
        </div>

        {/* Center: Uppercase Tracked Bold Wordmark */}
        <a
          href={`#${homeTargetId}`}
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick(homeTargetId);
          }}
          className="justify-self-center font-display text-[10.5px] min-[380px]:text-xs sm:text-sm md:text-[15px] font-extrabold uppercase tracking-[0.12em] min-[380px]:tracking-[0.16em] sm:tracking-[0.22em] text-[#181818] dark:text-[#F2EFE9] whitespace-nowrap select-none hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47] rounded-sm px-1 py-0.5"
        >
          FYAZ BIN YOUSUF
        </a>

        {/* Right: Minimalist Crescent Moon / Sun Theme Toggle */}
        <div className="justify-self-end">
          <button
            ref={themeBtnRef}
            type="button"
            data-testid="theme-toggle-btn"
            onClick={handleThemeClick}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={isDark}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full text-[#181818] dark:text-[#F2EFE9] hover:bg-[#E2DDD5]/70 dark:hover:bg-[#262421] active:scale-95 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47]"
          >
            {isDark ? (
              <Sun className="w-[18px] h-[18px] stroke-[1.75]" aria-hidden="true" />
            ) : (
              <Moon className="w-[18px] h-[18px] stroke-[1.75]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
