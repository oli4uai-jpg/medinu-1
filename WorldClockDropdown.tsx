import { ChevronDown, Clock, Moon, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface CountryTimezone {
  id: string;
  code: string;
  country: string;
  city: string;
  timeZone: string;
  utcOffsetMinutes: number; // Standard reference offset for IST diff fallback
}

const COUNTRY_CLOCKS: CountryTimezone[] = [
  { id: 'india', code: 'IND', country: 'India', city: 'New Delhi (IST)', timeZone: 'Asia/Kolkata', utcOffsetMinutes: 330 },
  { id: 'usa', code: 'USA', country: 'USA', city: 'New York (ET)', timeZone: 'America/New_York', utcOffsetMinutes: -300 },
  { id: 'russia', code: 'RUS', country: 'Russia', city: 'Moscow / Kazan', timeZone: 'Europe/Moscow', utcOffsetMinutes: 180 },
  { id: 'georgia', code: 'GEO', country: 'Georgia', city: 'Tbilisi', timeZone: 'Asia/Tbilisi', utcOffsetMinutes: 240 },
  { id: 'kazakhstan', code: 'KAZ', country: 'Kazakhstan', city: 'Almaty / Astana', timeZone: 'Asia/Almaty', utcOffsetMinutes: 300 },
  { id: 'kyrgyzstan', code: 'KGZ', country: 'Kyrgyzstan', city: 'Bishkek', timeZone: 'Asia/Bishkek', utcOffsetMinutes: 360 },
  { id: 'uzbekistan', code: 'UZB', country: 'Uzbekistan', city: 'Tashkent', timeZone: 'Asia/Tashkent', utcOffsetMinutes: 300 },
  { id: 'nepal', code: 'NPL', country: 'Nepal', city: 'Kathmandu', timeZone: 'Asia/Kathmandu', utcOffsetMinutes: 345 },
  { id: 'philippines', code: 'PHL', country: 'Philippines', city: 'Manila / Davao', timeZone: 'Asia/Manila', utcOffsetMinutes: 480 },
  { id: 'china', code: 'CHN', country: 'China', city: 'Beijing / Nanjing', timeZone: 'Asia/Shanghai', utcOffsetMinutes: 480 },
  { id: 'romania', code: 'ROU', country: 'Romania', city: 'Bucharest', timeZone: 'Europe/Bucharest', utcOffsetMinutes: 120 },
  { id: 'poland', code: 'POL', country: 'Poland', city: 'Warsaw', timeZone: 'Europe/Warsaw', utcOffsetMinutes: 60 },
  { id: 'germany', code: 'DEU', country: 'Germany', city: 'Berlin / Heidelberg', timeZone: 'Europe/Berlin', utcOffsetMinutes: 60 },
  { id: 'italy', code: 'ITA', country: 'Italy', city: 'Milan / Rome', timeZone: 'Europe/Rome', utcOffsetMinutes: 60 },
  { id: 'uk', code: 'GBR', country: 'United Kingdom', city: 'London', timeZone: 'Europe/London', utcOffsetMinutes: 0 },
  { id: 'hungary', code: 'HUN', country: 'Hungary (Other)', city: 'Debrecen', timeZone: 'Europe/Budapest', utcOffsetMinutes: 60 },
];

function getTimeZoneDetails(now: Date, timeZone: string, use24Hour: boolean) {
  const timeFmt = new Intl.DateTimeFormat('en-IN', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: !use24Hour,
  });

  const compactFmt = new Intl.DateTimeFormat('en-IN', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: !use24Hour,
  });

  const dateFmt = new Intl.DateTimeFormat('en-IN', {
    timeZone,
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  });

  const hour24Fmt = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    hourCycle: 'h23',
  });

  const hour24 = Number(hour24Fmt.format(now));
  const isDaytime = hour24 >= 6 && hour24 < 18;

  return {
    fullTime: timeFmt.format(now),
    compactTime: compactFmt.format(now),
    dateLabel: dateFmt.format(now),
    isDaytime,
  };
}

function getOffsetMinutesFromUtc(now: Date, timeZone: string): number {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(now);

    const map: Record<string, number> = {};
    for (const p of parts) {
      if (p.type !== 'literal') map[p.type] = Number(p.value);
    }
    const tzUtcMs = Date.UTC(
      map.year,
      map.month - 1,
      map.day,
      map.hour,
      map.minute,
      map.second
    );
    return Math.round((tzUtcMs - now.getTime()) / 60000);
  } catch {
    return 0;
  }
}

function formatDiffFromIst(now: Date, timeZone: string): string {
  if (timeZone === 'Asia/Kolkata') return 'IST Base';
  const istOffset = getOffsetMinutesFromUtc(now, 'Asia/Kolkata');
  const targetOffset = getOffsetMinutesFromUtc(now, timeZone);
  const diffMinutes = targetOffset - istOffset;
  if (diffMinutes === 0) return 'Same as IST';
  const sign = diffMinutes > 0 ? '+' : '-';
  const abs = Math.abs(diffMinutes);
  const hrs = Math.floor(abs / 60);
  const mins = abs % 60;
  return mins === 0 ? `${sign}${hrs}h vs IST` : `${sign}${hrs}h ${mins}m vs IST`;
}

export function WorldClockDropdown() {
  const [now, setNow] = useState<Date>(() => new Date());
  const [open, setOpen] = useState(false);
  const [pinnedId, setPinnedId] = useState<string>('india');
  const [use24Hour, setUse24Hour] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const pinned = COUNTRY_CLOCKS.find((c) => c.id === pinnedId) || COUNTRY_CLOCKS[0];
  const pinnedDetails = getTimeZoneDetails(now, pinned.timeZone, use24Hour);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`World Clock showing ${pinned.country} local time ${pinnedDetails.compactTime}`}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#0F294A] bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Clock className="w-3.5 h-3.5 text-teal-700 shrink-0" />
        <span className="font-semibold">{pinned.code}</span>
        <span className="font-mono tabular-nums text-slate-700">{pinnedDetails.compactTime}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Country-wise World Clock"
          className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-[4.25rem] sm:top-full sm:mt-2 sm:w-[440px] md:w-[500px] bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden"
        >
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-sm font-bold text-[#0F294A]">
                Country-Wise World Clock
              </h3>
              <p className="text-[11px] text-slate-500">
                Click any destination country to pin its live time in the header
              </p>
            </div>
            <div className="flex items-center gap-1 p-0.5 bg-slate-200/70 rounded-md text-[11px] font-medium shrink-0">
              <button
                type="button"
                onClick={() => setUse24Hour(false)}
                className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                  !use24Hour ? 'bg-white text-[#0F294A] font-semibold shadow-xs' : 'text-slate-600'
                }`}
              >
                12h
              </button>
              <button
                type="button"
                onClick={() => setUse24Hour(true)}
                className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                  use24Hour ? 'bg-white text-[#0F294A] font-semibold shadow-xs' : 'text-slate-600'
                }`}
              >
                24h
              </button>
            </div>
          </div>

          <div className="max-h-[65vh] sm:max-h-[380px] overflow-y-auto divide-y divide-slate-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-slate-100">
              {COUNTRY_CLOCKS.map((item) => {
                const details = getTimeZoneDetails(now, item.timeZone, use24Hour);
                const diffLabel = formatDiffFromIst(now, item.timeZone);
                const isPinned = item.id === pinned.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setPinnedId(item.id);
                      setOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      isPinned
                        ? 'bg-teal-50/90 hover:bg-teal-50'
                        : 'bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        {details.isDaytime ? (
                          <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" aria-hidden="true" />
                        ) : (
                          <Moon className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                        )}
                        <span className="font-display text-xs font-bold text-[#0F294A] truncate">
                          {item.country}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {item.city} · {diffLabel}
                      </div>
                    </div>

                    <div className="text-right shrink-0 tabular-nums">
                      <div className="font-mono text-xs font-semibold text-slate-900">
                        {details.fullTime}
                      </div>
                      <div className="text-[10px] text-slate-500">{details.dateLabel}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
