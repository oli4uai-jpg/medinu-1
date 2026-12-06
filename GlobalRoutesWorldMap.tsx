import { useEffect, useState } from 'react';
import type { CountryCategory } from '../types/csc';

interface GlobalRoutesWorldMapProps {
  onSelectCountry: (country: CountryCategory) => void;
}

interface MapDestination {
  id: string;
  name: string;
  countryCategory: CountryCategory;
  x: number;
  y: number;
  cx: number;
  cy: number;
  durationSec: number;
  delaySec: number;
  showStaticLabel: boolean;
  labelDx: number;
  labelDy: number;
  labelAnchor?: 'start' | 'middle' | 'end';
  routeSummary: string;
}

const INDIA_ORIGIN = { x: 694, y: 248 };

const DESTINATIONS: MapDestination[] = [
  {
    id: 'russia',
    name: 'Russia',
    countryCategory: 'Russia',
    x: 635,
    y: 130,
    cx: 692,
    cy: 162,
    durationSec: 3.4,
    delaySec: 0.0,
    showStaticLabel: true,
    labelDx: 10,
    labelDy: -6,
    labelAnchor: 'start',
    routeSummary: 'NMC-compliant Russian Federal & State Medical Universities',
  },
  {
    id: 'georgia',
    name: 'Georgia',
    countryCategory: 'Georgia',
    x: 602,
    y: 180,
    cx: 652,
    cy: 192,
    durationSec: 3.0,
    delaySec: 0.45,
    showStaticLabel: true,
    labelDx: -6,
    labelDy: 15,
    labelAnchor: 'end',
    routeSummary: 'Tbilisi English-medium European MD pathways',
  },
  {
    id: 'kazakhstan',
    name: 'Kazakhstan',
    countryCategory: 'Kazakhstan',
    x: 668,
    y: 168,
    cx: 694,
    cy: 198,
    durationSec: 2.9,
    delaySec: 0.9,
    showStaticLabel: true,
    labelDx: 10,
    labelDy: -5,
    labelAnchor: 'start',
    routeSummary: 'Almaty & Astana NMC-aligned 5-year + internship programs',
  },
  {
    id: 'kyrgyzstan',
    name: 'Kyrgyzstan',
    countryCategory: 'Kyrgyzstan',
    x: 684,
    y: 191,
    cx: 704,
    cy: 215,
    durationSec: 2.7,
    delaySec: 1.35,
    showStaticLabel: false,
    labelDx: 10,
    labelDy: 4,
    labelAnchor: 'start',
    routeSummary: 'Bishkek & Osh affordable English MBBS campuses',
  },
  {
    id: 'uzbekistan',
    name: 'Uzbekistan',
    countryCategory: 'Uzbekistan',
    x: 656,
    y: 194,
    cx: 676,
    cy: 214,
    durationSec: 2.8,
    delaySec: 1.8,
    showStaticLabel: false,
    labelDx: -8,
    labelDy: -6,
    labelAnchor: 'end',
    routeSummary: 'Tashkent & Samarkand state medical institutes',
  },
  {
    id: 'nepal',
    name: 'Nepal',
    countryCategory: 'Nepal',
    x: 716,
    y: 228,
    cx: 710,
    cy: 230,
    durationSec: 2.4,
    delaySec: 0.65,
    showStaticLabel: false,
    labelDx: 10,
    labelDy: 4,
    labelAnchor: 'start',
    routeSummary: 'SAARC clinical curriculum mirroring Indian MBBS',
  },
  {
    id: 'china',
    name: 'China',
    countryCategory: 'China',
    x: 776,
    y: 212,
    cx: 742,
    cy: 202,
    durationSec: 3.1,
    delaySec: 1.1,
    showStaticLabel: true,
    labelDx: 10,
    labelDy: -5,
    labelAnchor: 'start',
    routeSummary: 'MOE-listed English-medium medical universities',
  },
  {
    id: 'philippines',
    name: 'Philippines',
    countryCategory: 'Philippines',
    x: 819,
    y: 278,
    cx: 766,
    cy: 240,
    durationSec: 3.3,
    delaySec: 1.55,
    showStaticLabel: true,
    labelDx: 10,
    labelDy: 4,
    labelAnchor: 'start',
    routeSummary: 'US-style MD & USMLE-oriented clinical training',
  },
  {
    id: 'romania',
    name: 'Romania',
    countryCategory: 'Romania',
    x: 556,
    y: 168,
    cx: 630,
    cy: 174,
    durationSec: 3.5,
    delaySec: 2.0,
    showStaticLabel: false,
    labelDx: 8,
    labelDy: 14,
    labelAnchor: 'start',
    routeSummary: 'EU-recognized medical degrees across Romania',
  },
  {
    id: 'poland',
    name: 'Poland',
    countryCategory: 'Poland',
    x: 540,
    y: 145,
    cx: 626,
    cy: 148,
    durationSec: 3.6,
    delaySec: 2.45,
    showStaticLabel: false,
    labelDx: 10,
    labelDy: -6,
    labelAnchor: 'start',
    routeSummary: 'European Union English-division medical faculties',
  },
  {
    id: 'germany',
    name: 'Germany',
    countryCategory: 'Germany',
    x: 516,
    y: 147,
    cx: 612,
    cy: 138,
    durationSec: 3.8,
    delaySec: 0.25,
    showStaticLabel: true,
    labelDx: 0,
    labelDy: -11,
    labelAnchor: 'middle',
    routeSummary: 'Public tuition-supported German medical & STEM tracks',
  },
  {
    id: 'italy',
    name: 'Italy',
    countryCategory: 'Italy',
    x: 524,
    y: 178,
    cx: 610,
    cy: 204,
    durationSec: 3.7,
    delaySec: 0.95,
    showStaticLabel: true,
    labelDx: -6,
    labelDy: 16,
    labelAnchor: 'end',
    routeSummary: 'IMAT English-taught Italian state medical schools',
  },
  {
    id: 'uk',
    name: 'UK',
    countryCategory: 'Other',
    x: 472,
    y: 138,
    cx: 585,
    cy: 114,
    durationSec: 4.0,
    delaySec: 1.65,
    showStaticLabel: true,
    labelDx: -10,
    labelDy: -4,
    labelAnchor: 'end',
    routeSummary: 'UK GMC & postgraduate clinical admission pathways',
  },
  {
    id: 'usa',
    name: 'USA',
    countryCategory: 'USA',
    x: 212,
    y: 195,
    cx: 448,
    cy: 68,
    durationSec: 5.0,
    delaySec: 0.55,
    showStaticLabel: true,
    labelDx: 0,
    labelDy: -11,
    labelAnchor: 'middle',
    routeSummary: 'USMLE-aligned pre-med, MD & STEM admissions',
  },
  {
    id: 'canada',
    name: 'Canada',
    countryCategory: 'Other',
    x: 228,
    y: 128,
    cx: 462,
    cy: 38,
    durationSec: 5.2,
    delaySec: 2.35,
    showStaticLabel: true,
    labelDx: 0,
    labelDy: -10,
    labelAnchor: 'middle',
    routeSummary: 'Canadian biomedical & higher education pathways',
  },
  {
    id: 'australia',
    name: 'Australia',
    countryCategory: 'Other',
    x: 852,
    y: 390,
    cx: 798,
    cy: 295,
    durationSec: 4.1,
    delaySec: 1.2,
    showStaticLabel: true,
    labelDx: 0,
    labelDy: 17,
    labelAnchor: 'middle',
    routeSummary: 'AMC-recognized Australian university degrees',
  },
];

export function GlobalRoutesWorldMap({ onSelectCountry }: GlobalRoutesWorldMapProps) {
  const [imageError, setImageError] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (hoveredId || reducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % DESTINATIONS.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [hoveredId, reducedMotion]);

  const highlightedDest =
    (hoveredId ? DESTINATIONS.find((d) => d.id === hoveredId) : DESTINATIONS[activeIndex]) ||
    DESTINATIONS[0];

  return (
    <div className="lg:col-span-6 relative rounded-xl overflow-hidden border border-slate-200 bg-[#EAF1F8] aspect-[16/9] lg:aspect-auto lg:min-h-[390px] select-none">
      {/* AI-Generated Editorial World Map Base */}
      {!imageError ? (
        <img
          src="/src/assets/images/hero_world_map_1795922099394.jpg"
          alt="Animated global education routes map from India to international study destinations"
          referrerPolicy="no-referrer"
          onError={() => setImageError(true)}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 w-full h-full bg-gradient-to-br from-[#EAF1F8] via-[#DCE8F4] to-[#C8D9EC]"
        />
      )}

      {/* Synchronized 16:9 Vector Overlay — Exact Object-Cover ("slice") Projection */}
      <svg
        viewBox="0 0 1000 562.5"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Interactive animated arrows showing education corridors from India to global destination countries"
        className="absolute inset-0 w-full h-full"
      >
        <defs>
          <linearGradient id="cscRouteGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D97706" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#0F766E" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#0F294A" stopOpacity="0.95" />
          </linearGradient>

          <linearGradient id="cscRouteActiveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="1" />
            <stop offset="100%" stopColor="#0F294A" stopOpacity="1" />
          </linearGradient>

          <filter id="cscArrowGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="1" stdDeviation="1.4" floodColor="#0F294A" floodOpacity="0.35" />
          </filter>

          {/* Define exact quadratic great-circle curves from India to each destination */}
          {DESTINATIONS.map((dest) => (
            <path
              key={`def-${dest.id}`}
              id={`csc-route-path-${dest.id}`}
              d={`M ${INDIA_ORIGIN.x} ${INDIA_ORIGIN.y} Q ${dest.cx} ${dest.cy} ${dest.x} ${dest.y}`}
              fill="none"
            />
          ))}
        </defs>

        {/* Layer 1: Base subtle flight tracks + animated dashed flow from India to all countries */}
        {DESTINATIONS.map((dest) => {
          const isHighlighted = highlightedDest.id === dest.id;
          return (
            <g key={`route-${dest.id}`}>
              {/* Subtle persistent guide curve */}
              <use
                href={`#csc-route-path-${dest.id}`}
                stroke="#0F294A"
                strokeOpacity={isHighlighted ? 0.36 : 0.16}
                strokeWidth={isHighlighted ? 2.1 : 1.25}
                strokeLinecap="round"
              />

              {/* Animated flowing directional dashed stream */}
              <use
                href={`#csc-route-path-${dest.id}`}
                stroke={isHighlighted ? 'url(#cscRouteActiveGrad)' : 'url(#cscRouteGrad)'}
                strokeOpacity={isHighlighted ? 0.96 : 0.65}
                strokeWidth={isHighlighted ? 2.6 : 1.55}
                strokeDasharray="6 9"
                strokeLinecap="round"
                className={reducedMotion ? undefined : 'csc-map-route-flow'}
                style={
                  reducedMotion
                    ? undefined
                    : { animationDuration: `${Math.max(1.4, dest.durationSec * 0.55)}s` }
                }
              />

              {/* Moving arrowhead flying smoothly from India -> Destination */}
              {!reducedMotion ? (
                <g filter="url(#cscArrowGlow)">
                  <path
                    d="M -8 -4.8 L 8 0 L -8 4.8 L -4 0 Z"
                    fill={isHighlighted ? '#D97706' : '#0F766E'}
                    stroke="#FFFFFF"
                    strokeWidth="1"
                    strokeLinejoin="round"
                  >
                    <animateMotion
                      dur={`${dest.durationSec}s`}
                      begin={`${dest.delaySec}s`}
                      repeatCount="indefinite"
                      rotate="auto"
                      calcMode="spline"
                      keySplines="0.25 0.1 0.25 1"
                      keyTimes="0;1"
                    >
                      <mpath href={`#csc-route-path-${dest.id}`} />
                    </animateMotion>
                    <animate
                      attributeName="opacity"
                      values="0;1;1;0.95;0"
                      keyTimes="0;0.08;0.82;0.94;1"
                      dur={`${dest.durationSec}s`}
                      begin={`${dest.delaySec}s`}
                      repeatCount="indefinite"
                    />
                  </path>
                </g>
              ) : (
                /* Static directional marker at destination for reduced-motion accessibility */
                <circle
                  cx={dest.x}
                  cy={dest.y}
                  r={isHighlighted ? 5 : 3.5}
                  fill={isHighlighted ? '#D97706' : '#0F766E'}
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                />
              )}
            </g>
          );
        })}

        {/* Layer 2: Destination Pins & Clean Editorial Cartographic Labels */}
        {DESTINATIONS.map((dest) => {
          const isHighlighted = highlightedDest.id === dest.id;
          const showLabel = dest.showStaticLabel || isHighlighted;

          return (
            <g
              key={`node-${dest.id}`}
              role="button"
              tabIndex={0}
              aria-label={`Explore universities in ${dest.name}`}
              onClick={() => onSelectCountry(dest.countryCategory)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectCountry(dest.countryCategory);
                }
              }}
              onMouseEnter={() => setHoveredId(dest.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId(dest.id)}
              onBlur={() => setHoveredId(null)}
              className="cursor-pointer focus:outline-none"
            >
              {/* Generous invisible hit area for easy clicking */}
              <circle cx={dest.x} cy={dest.y} r="13" fill="transparent" />

              {/* Subtle arrival ring on highlighted country */}
              {isHighlighted && (
                <circle
                  cx={dest.x}
                  cy={dest.y}
                  r="9.5"
                  fill="#D97706"
                  fillOpacity="0.18"
                  stroke="#D97706"
                  strokeWidth="1.3"
                  className={reducedMotion ? undefined : 'csc-map-arrival-ring'}
                />
              )}

              {/* Destination node pin */}
              <circle
                cx={dest.x}
                cy={dest.y}
                r={isHighlighted ? 4.8 : 3.4}
                fill={isHighlighted ? '#D97706' : '#0F294A'}
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />

              {/* Crisp unboxed cartographic country label with subtle white halo */}
              {showLabel && (
                <text
                  x={dest.x + dest.labelDx}
                  y={dest.y + dest.labelDy}
                  textAnchor={dest.labelAnchor || 'start'}
                  fontSize={isHighlighted ? '12.5' : '10.5'}
                  fontWeight={isHighlighted ? '700' : '600'}
                  fill={isHighlighted ? '#0F294A' : '#1E3A5F'}
                  stroke="#FFFFFF"
                  strokeWidth="3.2"
                  paintOrder="stroke"
                  strokeLinejoin="round"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {dest.name}
                </text>
              )}
            </g>
          );
        })}

        {/* Layer 3: INDIA Origin Hub (Animated Concentric Cartographic Beacon) */}
        <g
          role="button"
          tabIndex={0}
          aria-label="Explore Indian medical universities"
          onClick={() => onSelectCountry('India')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectCountry('India');
            }
          }}
          className="cursor-pointer focus:outline-none"
        >
          <circle cx={INDIA_ORIGIN.x} cy={INDIA_ORIGIN.y} r="18" fill="transparent" />

          {!reducedMotion && (
            <>
              <circle
                cx={INDIA_ORIGIN.x}
                cy={INDIA_ORIGIN.y}
                r="16"
                fill="none"
                stroke="#D97706"
                strokeWidth="1.8"
                className="csc-map-origin-ripple"
                style={{ transformOrigin: `${INDIA_ORIGIN.x}px ${INDIA_ORIGIN.y}px` }}
              />
              <circle
                cx={INDIA_ORIGIN.x}
                cy={INDIA_ORIGIN.y}
                r="16"
                fill="none"
                stroke="#0F766E"
                strokeWidth="1.4"
                className="csc-map-origin-ripple csc-map-origin-ripple-delay"
                style={{ transformOrigin: `${INDIA_ORIGIN.x}px ${INDIA_ORIGIN.y}px` }}
              />
            </>
          )}

          <circle
            cx={INDIA_ORIGIN.x}
            cy={INDIA_ORIGIN.y}
            r="7.2"
            fill="#D97706"
            stroke="#FFFFFF"
            strokeWidth="2.2"
          />
          <circle cx={INDIA_ORIGIN.x} cy={INDIA_ORIGIN.y} r="2.6" fill="#FFFFFF" />

          <text
            x={INDIA_ORIGIN.x}
            y={INDIA_ORIGIN.y + 22}
            textAnchor="middle"
            fontSize="13"
            fontWeight="800"
            fill="#0F294A"
            stroke="#FFFFFF"
            strokeWidth="3.8"
            paintOrder="stroke"
            strokeLinejoin="round"
            style={{ fontFamily: 'var(--font-display)', letterSpacing: '0.06em' }}
          >
            INDIA
          </text>
        </g>
      </svg>

      {/* Bottom Compact Contrast Scrim with Active Route Spotlight */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F294A]/92 via-[#0F294A]/72 to-transparent pt-10 pb-4 px-5 text-white pointer-events-none">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs text-teal-200 font-medium truncate">
              India → {highlightedDest.name} <span aria-hidden="true">·</span> 15 Global Study Destinations
            </p>
            <p className="text-xs sm:text-sm font-display font-semibold mt-0.5 truncate">
              {highlightedDest.routeSummary}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectCountry(highlightedDest.countryCategory)}
            className="pointer-events-auto shrink-0 px-3 py-1.5 text-xs font-semibold bg-white/95 text-[#0F294A] rounded-md hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
          >
            Explore {highlightedDest.name}
          </button>
        </div>
      </div>
    </div>
  );
}
