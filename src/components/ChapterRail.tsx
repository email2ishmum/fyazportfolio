import { formatStationIndex, type StationItem } from '../data/stations';

interface ChapterRailProps {
  stations: StationItem[];
  activeStationIndex: number;
  onSelectStation: (stationId: string) => void;
}

export function ChapterRail({
  stations,
  activeStationIndex,
  onSelectStation,
}: ChapterRailProps) {
  return (
    <aside
      aria-label="Chapter index"
      className="hidden xl:flex fixed right-5 top-24 bottom-5 z-30 flex-col items-center justify-center gap-2 pointer-events-none"
    >
      <div aria-hidden="true" className="w-px h-3.5 shrink-0 bg-[#D8D3CA] dark:bg-[#2B2926]" />
      <nav
        aria-label="Story stations"
        className="pointer-events-auto flex flex-col items-center gap-2 max-h-full overflow-y-auto [scrollbar-width:none] py-0.5"
      >
        {stations.map((station, idx) => {
          const isActive = idx === activeStationIndex;
          const label = `${formatStationIndex(idx)} ${station.railTitle}`;
          return (
            <button
              key={station.id}
              type="button"
              onClick={() => onSelectStation(station.id)}
              aria-current={isActive ? 'step' : undefined}
              title={label}
              className={`group flex flex-col items-center gap-1 py-0.5 px-1.5 shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47] rounded-sm ${
                isActive
                  ? 'text-[#D95D39] dark:text-[#E66C47]'
                  : 'text-[#5C5852]/65 dark:text-[#A39E95]/65 hover:text-[#181818] dark:hover:text-[#F2EFE9]'
              }`}
            >
              <span className="font-mono text-[9px] font-medium tracking-[0.12em] uppercase whitespace-nowrap [writing-mode:vertical-rl] rotate-180 select-none transition-colors">
                {label}
              </span>
              <span
                aria-hidden="true"
                className={`block w-1 rounded-full transition-all duration-200 ${
                  isActive
                    ? 'h-2.5 bg-[#D95D39] dark:bg-[#E66C47]'
                    : 'h-1 bg-[#D8D3CA] dark:bg-[#2B2926] group-hover:bg-[#5C5852]/60 dark:group-hover:bg-[#A39E95]/60'
                }`}
              />
            </button>
          );
        })}
      </nav>
      <div aria-hidden="true" className="w-px h-3.5 shrink-0 bg-[#D8D3CA] dark:bg-[#2B2926]" />
    </aside>
  );
}
