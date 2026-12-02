import type { StationItem, StationMediaType } from '../data/stations';

interface ArchitecturalFallbackProps {
  visual?: StationItem['fallbackVisual'];
  expectedPath: string;
  mediaType: StationMediaType;
  isDark?: boolean;
  playbackRate?: number;
}

/**
 * Clean Swiss architectural blueprint stage displayed briefly while a remote
 * Cloudflare R2 video or high-res photo buffers.
 */
export function ArchitecturalFallback({
  visual,
  expectedPath,
  mediaType,
  isDark = false,
  playbackRate,
}: ArchitecturalFallbackProps) {
  const isPortal = mediaType !== 'video-studio' || isDark;
  const displayName = expectedPath.split('/').pop() ?? expectedPath;
  const modeLabel =
    mediaType === 'photo-portal'
      ? 'Photo Portal'
      : mediaType === 'video-portal'
        ? 'Diorama Portal'
        : isDark
          ? 'Architectural Portal'
          : 'Studio Blend';

  const ink = isDark ? '#F2EFE9' : '#181818';
  const muted = isDark ? '#A39E95' : '#5C5852';
  const hairline = isDark ? '#2B2926' : '#D8D3CA';
  const accent = isDark ? '#E66C47' : '#D95D39';
  const paperFill = isDark ? '#1E1D1B' : '#EDE8E0';

  return (
    <div
      className={`relative w-full h-full flex flex-col items-center justify-center p-3 sm:p-6 md:p-8 select-none ${
        isDark
          ? 'bg-gradient-to-br from-[#211F1C] via-[#1C1B19] to-[#171614]'
          : isPortal
            ? 'bg-gradient-to-br from-[#E6DFD4] via-[#ECE7DF] to-[#DFD7CA]'
            : 'bg-[radial-gradient(ellipse_at_center,#E4DDD2_0%,#EAE4DA_52%,transparent_76%)]'
      }`}
    >
      {/* Subtle architectural elevation grid */}
      <svg
        aria-hidden="true"
        className="w-28 h-22 sm:w-48 sm:h-40 md:w-64 md:h-52"
        viewBox="0 0 260 200"
        fill="none"
      >
        {/* Crosshair registration ticks */}
        <path
          d="M12 20H28M20 12V28M232 20H248M240 12V28M12 180H28M20 172V188M232 180H248M240 172V188"
          stroke={hairline}
          strokeWidth="1.2"
        />

        {visual === 'intro' && (
          <g>
            <polygon
              points="130,154 222,124 130,96 38,124"
              stroke={muted}
              strokeOpacity="0.45"
              strokeWidth="1.25"
              fill={paperFill}
              fillOpacity="0.55"
            />
            <line x1="72" y1="124" x2="188" y2="124" stroke={accent} strokeDasharray="3 3" strokeWidth="1.2" />
            <circle cx="130" cy="70" r="24" stroke={ink} strokeOpacity="0.65" strokeWidth="1.4" />
            <path d="M102 68C104 49 116 40 130 40C144 40 156 49 158 68H102Z" stroke={accent} strokeWidth="1.5" fill={accent} fillOpacity="0.12" />
            <path d="M114 96V122M146 96V122M114 108H146" stroke={ink} strokeOpacity="0.55" strokeWidth="1.3" />
          </g>
        )}

        {visual === 'site' && (
          <g>
            <rect x="64" y="42" width="76" height="122" stroke={ink} strokeOpacity="0.6" strokeWidth="1.4" />
            {[62, 82, 102, 122, 142].map((y) => (
              <line key={y} x1="64" y1={y} x2="140" y2={y} stroke={muted} strokeOpacity="0.4" strokeWidth="1" />
            ))}
            <line x1="90" y1="42" x2="90" y2="164" stroke={muted} strokeOpacity="0.35" strokeWidth="1" />
            <line x1="115" y1="42" x2="115" y2="164" stroke={muted} strokeOpacity="0.35" strokeWidth="1" />
            <path d="M180 164V34M172 164H188M136 42H214M180 34L214 42M180 34L146 42" stroke={accent} strokeWidth="1.4" />
            <line x1="154" y1="42" x2="154" y2="74" stroke={accent} strokeDasharray="3 3" strokeWidth="1.2" />
            <line x1="44" y1="164" x2="220" y2="164" stroke={ink} strokeOpacity="0.5" strokeWidth="1.3" />
          </g>
        )}

        {visual === 'jolkiron' && (
          <g>
            <polygon points="56,112 132,86 206,112 130,138" stroke={ink} strokeOpacity="0.6" strokeWidth="1.4" fill={accent} fillOpacity="0.1" />
            <line x1="82" y1="103" x2="156" y2="129" stroke={muted} strokeOpacity="0.45" strokeWidth="1" />
            <line x1="107" y1="95" x2="181" y2="121" stroke={muted} strokeOpacity="0.45" strokeWidth="1" />
            <line x1="94" y1="125" x2="170" y2="99" stroke={muted} strokeOpacity="0.45" strokeWidth="1" />
            <path d="M44 152C64 144 84 160 104 152C124 144 144 160 164 152C184 144 204 160 220 152" stroke={accent} strokeWidth="1.4" />
            <path d="M58 166C78 158 98 174 118 166C138 158 158 174 178 166C192 160 202 164 208 166" stroke={muted} strokeOpacity="0.45" strokeDasharray="4 4" strokeWidth="1.2" />
            <path d="M114 68A24 24 0 0 1 146 68" stroke={accent} strokeWidth="1.3" />
            <path d="M121 76A14 14 0 0 1 139 76" stroke={accent} strokeWidth="1.3" />
            <circle cx="130" cy="83" r="2.5" fill={accent} />
          </g>
        )}

        {visual === 'nexovia' && (
          <g>
            <rect x="58" y="54" width="144" height="88" rx="6" stroke={ink} strokeOpacity="0.65" strokeWidth="1.4" fill={paperFill} fillOpacity="0.35" />
            <line x1="58" y1="74" x2="202" y2="74" stroke={muted} strokeOpacity="0.35" strokeWidth="1.1" />
            <circle cx="71" cy="64" r="2.2" fill={accent} />
            <circle cx="80" cy="64" r="2.2" fill={muted} fillOpacity="0.45" />
            <circle cx="89" cy="64" r="2.2" fill={muted} fillOpacity="0.45" />
            <path d="M76 116L98 96L120 108L148 88L182 102" stroke={accent} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="46" y1="154" x2="214" y2="154" stroke={ink} strokeOpacity="0.55" strokeWidth="1.6" />
          </g>
        )}

        {visual === 'lamps' && (
          <g>
            <ellipse cx="130" cy="160" rx="54" ry="10" stroke={muted} strokeOpacity="0.35" strokeWidth="1.2" />
            <rect x="96" y="144" width="68" height="14" rx="5" stroke={ink} strokeOpacity="0.7" strokeWidth="1.5" fill={ink} fillOpacity="0.06" />
            <rect x="104" y="68" width="52" height="76" rx="22" stroke={accent} strokeWidth="1.6" fill={accent} fillOpacity="0.1" />
            <path d="M110 68C110 46 150 46 150 68" stroke={ink} strokeOpacity="0.65" strokeWidth="1.4" />
            <line x1="130" y1="90" x2="130" y2="122" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="130" cy="106" r="14" stroke={accent} strokeOpacity="0.35" strokeDasharray="3 3" strokeWidth="1.1" />
          </g>
        )}

        {visual === 'census' && (
          <g>
            <path d="M52 104L82 78L112 104V152H52V104Z" stroke={ink} strokeOpacity="0.6" strokeWidth="1.4" />
            <path d="M124 94L158 66L192 94V152H124V94Z" stroke={ink} strokeOpacity="0.6" strokeWidth="1.4" />
            <rect x="72" y="122" width="18" height="30" stroke={muted} strokeOpacity="0.5" strokeWidth="1.2" />
            <rect x="148" y="114" width="20" height="38" stroke={muted} strokeOpacity="0.5" strokeWidth="1.2" />
            <path d="M38 152H222" stroke={muted} strokeOpacity="0.45" strokeWidth="1.2" />
            <path d="M62 60H116M136 48H206" stroke={accent} strokeDasharray="3 3" strokeWidth="1.3" />
            <circle cx="82" cy="60" r="3" fill={accent} />
            <circle cx="158" cy="48" r="3" fill={accent} />
          </g>
        )}

        {visual === 'feni' && (
          <g>
            <path d="M64 114H196L178 142H82L64 114Z" stroke={ink} strokeOpacity="0.65" strokeWidth="1.5" fill={accent} fillOpacity="0.1" />
            <rect x="96" y="92" width="28" height="22" rx="2" stroke={accent} strokeWidth="1.4" />
            <rect x="132" y="96" width="24" height="18" rx="2" stroke={ink} strokeOpacity="0.55" strokeWidth="1.3" />
            <path d="M40 150C62 142 84 158 106 150C128 142 150 158 172 150C194 142 210 154 222 150" stroke={accent} strokeWidth="1.5" />
            <path d="M52 164C74 156 96 172 118 164C140 156 162 172 184 164C198 158 206 162 212 164" stroke={muted} strokeOpacity="0.4" strokeDasharray="4 4" strokeWidth="1.2" />
          </g>
        )}

        {!visual && (
          <g>
            <rect x="64" y="52" width="132" height="96" rx="8" stroke={ink} strokeOpacity="0.55" strokeWidth="1.4" />
            <circle cx="130" cy="100" r="22" stroke={accent} strokeWidth="1.4" strokeDasharray="4 4" />
          </g>
        )}
      </svg>

      {/* Subtle buffering label */}
      <div className="mt-1.5 sm:mt-3 text-center space-y-0.5 sm:space-y-1 max-w-full">
        <p className="font-mono text-[8.5px] sm:text-[11px] md:text-xs text-[#181818]/75 dark:text-[#F2EFE9]/75 tracking-wide truncate">
          {displayName}
        </p>
        <p className="text-[8px] sm:text-[10px] md:text-[11px] text-[#5C5852]/80 dark:text-[#A39E95]/80 leading-tight">
          {playbackRate ? `Slow-mo (${playbackRate}×) · ` : ''}
          {modeLabel}
        </p>
      </div>
    </div>
  );
}
