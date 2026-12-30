import { getZonePalette, ZONES, type PageTheme, type ZoneFilter } from "./types";

interface ZoneFilterBarProps {
  zone: ZoneFilter;
  onZoneChange: (zone: ZoneFilter) => void;
  dark: boolean;
  theme: PageTheme;
  filteredCount: number;
  totalCount: number;
}

export function ZoneFilterBar({ zone, onZoneChange, dark, theme: T, filteredCount, totalCount }: ZoneFilterBarProps) {
  return (
    <div className="flex flex-wrap justify-between items-center gap-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-[92px] text-xs font-bold tracking-[0.12em]" style={{ color: T.subtle }}>ZONE</span>
        {ZONES.map((item) => {
          const active = zone === item;
          const dot = item === "All zones" ? T.chipActiveText : getZonePalette(item, dark).accent;
          return (
            <button key={item} type="button" aria-pressed={active} onClick={() => onZoneChange(item)} className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition active:scale-95" style={active ? { backgroundColor: T.chipActiveBg, border: `1px solid ${T.chipActiveBg}`, color: T.chipActiveText } : { backgroundColor: T.chipBg, border: `1px solid ${T.chipBorder}`, color: T.chipText }}>
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: dot }} />
              {item}
            </button>
          );
        })}
      </div>
      <div aria-live="polite" className="text-sm" style={{ color: T.muted }}>Showing {filteredCount} of {totalCount} offers</div>
    </div>
  );
}
