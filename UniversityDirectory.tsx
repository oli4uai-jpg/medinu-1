import { Building2, ChevronDown, ChevronUp, ExternalLink, Globe2, GraduationCap, LayoutGrid, List, Mail, MapPin, Phone, RefreshCw, Search, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { CountryCategory, FeeSyncStatusResponse, NmcSyncStatusResponse, University } from '../types/csc';

interface UniversityDirectoryProps {
  universities: University[];
  countries: CountryCategory[];
  initialCountry?: CountryCategory | 'All';
  initialQuery?: string;
  compareIds: string[];
  shortlistedIds: string[];
  feeSyncStatus: FeeSyncStatusResponse | null;
  syncingFees: boolean;
  onSyncFees: (country?: CountryCategory | 'All') => Promise<void>;
  nmcSyncStatus: NmcSyncStatusResponse | null;
  syncingNmc: boolean;
  nmcSyncError: string | null;
  onSyncNmc: (scopeState?: string) => Promise<void>;
  onToggleCompare: (uniId: string) => void;
  onToggleShortlist: (uniId: string) => void;
  onApplyUniversity: (uni: University) => void;
  selectedUniversityModal: University | null;
  onCloseUniversityModal: () => void;
  onOpenUniversityModal: (uni: University) => void;
  onGoToCompare: () => void;
}

export function UniversityDirectory({
  universities,
  countries,
  initialCountry = 'All',
  initialQuery = '',
  compareIds,
  shortlistedIds,
  feeSyncStatus,
  syncingFees,
  onSyncFees,
  nmcSyncStatus,
  syncingNmc,
  nmcSyncError,
  onSyncNmc,
  onToggleCompare,
  onToggleShortlist,
  onApplyUniversity,
  selectedUniversityModal,
  onCloseUniversityModal,
  onOpenUniversityModal,
  onGoToCompare,
}: UniversityDirectoryProps) {
  const [countryFilter, setCountryFilter] = useState<CountryCategory | 'All'>(initialCountry);
  const [query, setQuery] = useState(initialQuery);
  const [maxTuitionLakhs, setMaxTuitionLakhs] = useState<number>(145);
  const [indiaStateFilter, setIndiaStateFilter] = useState<string>('All');
  const [indiaManagementFilter, setIndiaManagementFilter] = useState<string>('All');
  const [indiaNmcFilter, setIndiaNmcFilter] = useState<string>('All');
  const [indiaViewMode, setIndiaViewMode] = useState<'state-grouped' | 'cards'>('state-grouped');
  const [usStateFilter, setUsStateFilter] = useState<string>('All');
  const [usManagementFilter, setUsManagementFilter] = useState<string>('All');
  const [usAccredFilter, setUsAccredFilter] = useState<string>('All');
  const [usViewMode, setUsViewMode] = useState<'state-grouped' | 'cards'>('state-grouped');
  const [ruGeRegionFilter, setRuGeRegionFilter] = useState<string>('All');
  const [ruGeManagementFilter, setRuGeManagementFilter] = useState<string>('All');
  const [ruGeViewMode, setRuGeViewMode] = useState<'state-grouped' | 'cards'>('state-grouped');
  const [showNmcUpdatesPanel, setShowNmcUpdatesPanel] = useState(false);

  const isSafeExternalUrl = (url?: string) =>
    Boolean(url && (url.startsWith('https://') || url.startsWith('http://')));

  useEffect(() => {
    setCountryFilter(initialCountry);
    setRuGeRegionFilter('All');
    setRuGeManagementFilter('All');
  }, [initialCountry]);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const indianCollegesAll = useMemo(
    () => universities.filter((u) => u.country === 'India'),
    [universities]
  );

  const indianStatesWithCounts = useMemo(() => {
    const counts = new Map<string, { count: number; seats: number }>();
    for (const u of indianCollegesAll) {
      const st = u.state || 'Other Indian States';
      const prev = counts.get(st) || { count: 0, seats: 0 };
      counts.set(st, {
        count: prev.count + 1,
        seats: prev.seats + (u.annualMbbsSeats || 0),
      });
    }
    return Array.from(counts.entries())
      .map(([state, meta]) => ({ state, count: meta.count, seats: meta.seats }))
      .sort((a, b) => a.state.localeCompare(b.state));
  }, [indianCollegesAll]);

  const totalIndianSeats = useMemo(
    () => indianCollegesAll.reduce((sum, u) => sum + (u.annualMbbsSeats || 0), 0),
    [indianCollegesAll]
  );

  const usCollegesAll = useMemo(
    () => universities.filter((u) => u.country === 'USA'),
    [universities]
  );

  const usStatesWithCounts = useMemo(() => {
    const counts = new Map<string, { count: number; seats: number }>();
    for (const u of usCollegesAll) {
      const st = u.state || 'Other US States';
      const prev = counts.get(st) || { count: 0, seats: 0 };
      counts.set(st, {
        count: prev.count + 1,
        seats: prev.seats + (u.annualMbbsSeats || 0),
      });
    }
    return Array.from(counts.entries())
      .map(([state, meta]) => ({ state, count: meta.count, seats: meta.seats }))
      .sort((a, b) => a.state.localeCompare(b.state));
  }, [usCollegesAll]);

  const totalUsSeats = useMemo(
    () => usCollegesAll.reduce((sum, u) => sum + (u.annualMbbsSeats || 0), 0),
    [usCollegesAll]
  );

  const russiaCollegesAll = useMemo(
    () => universities.filter((u) => u.country === 'Russia'),
    [universities]
  );

  const georgiaCollegesAll = useMemo(
    () => universities.filter((u) => u.country === 'Georgia'),
    [universities]
  );

  const kazakhstanCollegesAll = useMemo(
    () => universities.filter((u) => u.country === 'Kazakhstan'),
    [universities]
  );

  const kyrgyzstanCollegesAll = useMemo(
    () => universities.filter((u) => u.country === 'Kyrgyzstan'),
    [universities]
  );

  const uzbekistanCollegesAll = useMemo(
    () => universities.filter((u) => u.country === 'Uzbekistan'),
    [universities]
  );

  const nepalCollegesAll = useMemo(
    () => universities.filter((u) => u.country === 'Nepal'),
    [universities]
  );

  const philippinesCollegesAll = useMemo(
    () => universities.filter((u) => u.country === 'Philippines'),
    [universities]
  );

  const romaniaCollegesAll = useMemo(
    () => universities.filter((u) => u.country === 'Romania'),
    [universities]
  );

  const polandCollegesAll = useMemo(
    () => universities.filter((u) => u.country === 'Poland'),
    [universities]
  );

  const germanyCollegesAll = useMemo(
    () => universities.filter((u) => u.country === 'Germany'),
    [universities]
  );

  const italyCollegesAll = useMemo(
    () => universities.filter((u) => u.country === 'Italy'),
    [universities]
  );

  const chinaCollegesAll = useMemo(
    () => universities.filter((u) => u.country === 'China'),
    [universities]
  );

  const otherCollegesAll = useMemo(
    () => universities.filter((u) => u.country === 'Other'),
    [universities]
  );

  const isRegionGroupedCountry =
    countryFilter === 'Russia' ||
    countryFilter === 'Georgia' ||
    countryFilter === 'Kazakhstan' ||
    countryFilter === 'Kyrgyzstan' ||
    countryFilter === 'Uzbekistan' ||
    countryFilter === 'Nepal' ||
    countryFilter === 'Philippines' ||
    countryFilter === 'Romania' ||
    countryFilter === 'Poland' ||
    countryFilter === 'Germany' ||
    countryFilter === 'Italy' ||
    countryFilter === 'China' ||
    countryFilter === 'Other';

  const activeRuGeCollegesAll = useMemo(() => {
    if (countryFilter === 'Russia') return russiaCollegesAll;
    if (countryFilter === 'Georgia') return georgiaCollegesAll;
    if (countryFilter === 'Kazakhstan') return kazakhstanCollegesAll;
    if (countryFilter === 'Kyrgyzstan') return kyrgyzstanCollegesAll;
    if (countryFilter === 'Uzbekistan') return uzbekistanCollegesAll;
    if (countryFilter === 'Nepal') return nepalCollegesAll;
    if (countryFilter === 'Philippines') return philippinesCollegesAll;
    if (countryFilter === 'Romania') return romaniaCollegesAll;
    if (countryFilter === 'Poland') return polandCollegesAll;
    if (countryFilter === 'Germany') return germanyCollegesAll;
    if (countryFilter === 'Italy') return italyCollegesAll;
    if (countryFilter === 'China') return chinaCollegesAll;
    if (countryFilter === 'Other') return otherCollegesAll;
    return [];
  }, [
    countryFilter,
    russiaCollegesAll,
    georgiaCollegesAll,
    kazakhstanCollegesAll,
    kyrgyzstanCollegesAll,
    uzbekistanCollegesAll,
    nepalCollegesAll,
    philippinesCollegesAll,
    romaniaCollegesAll,
    polandCollegesAll,
    germanyCollegesAll,
    italyCollegesAll,
    chinaCollegesAll,
    otherCollegesAll,
  ]);

  const ruGeRegionsWithCounts = useMemo(() => {
    const counts = new Map<string, { count: number; seats: number }>();
    for (const u of activeRuGeCollegesAll) {
      const st = u.state || u.city || 'Other Regions';
      const prev = counts.get(st) || { count: 0, seats: 0 };
      counts.set(st, {
        count: prev.count + 1,
        seats: prev.seats + (u.annualMbbsSeats || 0),
      });
    }
    return Array.from(counts.entries())
      .map(([state, meta]) => ({ state, count: meta.count, seats: meta.seats }))
      .sort((a, b) => a.state.localeCompare(b.state));
  }, [activeRuGeCollegesAll]);

  const filtered = useMemo(
    () =>
      universities.filter((u) => {
        if (countryFilter !== 'All' && u.country !== countryFilter) return false;
        if (u.tuitionFeeAnnualINR > maxTuitionLakhs * 100000) return false;
        if (countryFilter === 'India') {
          if (indiaStateFilter !== 'All' && (u.state || 'Other Indian States') !== indiaStateFilter) {
            return false;
          }
          if (
            indiaManagementFilter !== 'All' &&
            (u.managementType || 'Private / Trust') !== indiaManagementFilter
          ) {
            return false;
          }
          if (indiaNmcFilter !== 'All' && (u.nmcStatus || 'NMC Recognized') !== indiaNmcFilter) {
            return false;
          }
        }
        if (countryFilter === 'USA') {
          if (usStateFilter !== 'All' && (u.state || 'Other US States') !== usStateFilter) {
            return false;
          }
          if (usManagementFilter !== 'All') {
            if (usManagementFilter === 'Public / Govt') {
              if (
                u.managementType !== 'Public / State Govt' &&
                u.managementType !== 'Federal / Military Govt'
              ) {
                return false;
              }
            } else if ((u.managementType || 'Private') !== usManagementFilter) {
              return false;
            }
          }
          if (usAccredFilter !== 'All' && (u.accreditationBody || 'LCME (MD)') !== usAccredFilter) {
            return false;
          }
        }
        if (isRegionGroupedCountry) {
          if (ruGeRegionFilter !== 'All' && (u.state || u.city || 'Other Regions') !== ruGeRegionFilter) {
            return false;
          }
          if (ruGeManagementFilter !== 'All') {
            if (ruGeManagementFilter === 'Public / Govt') {
              if (
                u.managementType !== 'Public / State Govt' &&
                u.managementType !== 'Federal / Military Govt'
              ) {
                return false;
              }
            } else if ((u.managementType || 'Private') !== ruGeManagementFilter) {
              return false;
            }
          }
        }
        if (query.trim()) {
          const q = query.trim().toLowerCase();
          const hit =
            u.name.toLowerCase().includes(q) ||
            u.city.toLowerCase().includes(q) ||
            u.country.toLowerCase().includes(q) ||
            (u.state || '').toLowerCase().includes(q) ||
            (u.managementType || '').toLowerCase().includes(q) ||
            (u.accreditationBody || '').toLowerCase().includes(q) ||
            (u.affiliatingUniversity || '').toLowerCase().includes(q) ||
            u.coursesOffered.some((c) => c.toLowerCase().includes(q));
          if (!hit) return false;
        }
        return true;
      }),
    [
      universities,
      countryFilter,
      maxTuitionLakhs,
      indiaStateFilter,
      indiaManagementFilter,
      indiaNmcFilter,
      usStateFilter,
      usManagementFilter,
      usAccredFilter,
      ruGeRegionFilter,
      ruGeManagementFilter,
      query,
    ]
  );

  const indianGroupedByState = useMemo(() => {
    if (countryFilter !== 'India') return [];
    const groups = new Map<string, University[]>();
    for (const uni of filtered) {
      const st = uni.state || 'Other Indian States';
      const arr = groups.get(st) || [];
      arr.push(uni);
      groups.set(st, arr);
    }
    return Array.from(groups.entries())
      .map(([state, colleges]) => ({
        state,
        colleges: colleges.sort((a, b) => a.name.localeCompare(b.name)),
        totalSeats: colleges.reduce((sum, c) => sum + (c.annualMbbsSeats || 0), 0),
      }))
      .sort((a, b) => a.state.localeCompare(b.state));
  }, [countryFilter, filtered]);

  const usGroupedByState = useMemo(() => {
    if (countryFilter !== 'USA') return [];
    const groups = new Map<string, University[]>();
    for (const uni of filtered) {
      const st = uni.state || 'Other US States';
      const arr = groups.get(st) || [];
      arr.push(uni);
      groups.set(st, arr);
    }
    return Array.from(groups.entries())
      .map(([state, colleges]) => ({
        state,
        colleges: colleges.sort((a, b) => a.name.localeCompare(b.name)),
        totalSeats: colleges.reduce((sum, c) => sum + (c.annualMbbsSeats || 0), 0),
      }))
      .sort((a, b) => a.state.localeCompare(b.state));
  }, [countryFilter, filtered]);

  const ruGeGroupedByRegion = useMemo(() => {
    if (!isRegionGroupedCountry) return [];
    const groups = new Map<string, University[]>();
    for (const uni of filtered) {
      const st = uni.state || uni.city || 'Other Regions';
      const arr = groups.get(st) || [];
      arr.push(uni);
      groups.set(st, arr);
    }
    return Array.from(groups.entries())
      .map(([state, colleges]) => ({
        state,
        colleges: colleges.sort((a, b) => a.name.localeCompare(b.name)),
        totalSeats: colleges.reduce((sum, c) => sum + (c.annualMbbsSeats || 0), 0),
      }))
      .sort((a, b) => a.state.localeCompare(b.state));
  }, [isRegionGroupedCountry, filtered]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-teal-700">Module 02 · Verified Global Database</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] mt-1">
            International University Directory
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Every institution displays official recognition authorities, source links, and verification dates. Confirmed tuition is separated from estimated living costs.
          </p>
        </div>

        {compareIds.length > 0 && (
          <button
            type="button"
            onClick={onGoToCompare}
            className="px-4 py-2.5 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Compare Selected ({compareIds.length}/5)
          </button>
        )}
      </div>

      {/* Automated All-Country Fee Structure Sync Strip */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-[#0F294A]">
            Automated Multi-Country Fee Structure Sync{' '}
            <span className="font-normal text-slate-600">
              · {feeSyncStatus?.config.autoSyncEnabled
                ? `Auto-Updates Every ${feeSyncStatus.config.intervalHours}h across all 15 countries`
                : 'Manual Sync Mode'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600 font-mono tabular-nums">
            {feeSyncStatus?.fxRatesToINR && (
              <>
                <span>1 USD = ₹{feeSyncStatus.fxRatesToINR.USD.toFixed(2)}</span>
                <span aria-hidden="true">·</span>
                <span>1 EUR = ₹{feeSyncStatus.fxRatesToINR.EUR.toFixed(2)}</span>
                <span aria-hidden="true">·</span>
                <span>1 RUB = ₹{feeSyncStatus.fxRatesToINR.RUB.toFixed(3)}</span>
                <span aria-hidden="true">·</span>
                <span>1 CNY = ₹{feeSyncStatus.fxRatesToINR.CNY.toFixed(2)}</span>
                <span aria-hidden="true">·</span>
                <span>1 PHP = ₹{feeSyncStatus.fxRatesToINR.PHP.toFixed(3)}</span>
              </>
            )}
            {feeSyncStatus?.config.lastRunAt && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-sans text-teal-700 font-medium">
                  Synced {new Date(feeSyncStatus.config.lastRunAt).toLocaleString('en-IN')}
                </span>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          disabled={syncingFees}
          onClick={() => onSyncFees(countryFilter)}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F294A] bg-white border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${syncingFees ? 'animate-spin' : ''}`} />
          {syncingFees
            ? 'Updating Live Fees...'
            : countryFilter === 'All'
            ? 'Sync All Country Fees'
            : `Sync ${countryFilter} Fees`}
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5">
            <label htmlFor="dir-search" className="block text-xs font-medium text-slate-700 mb-1.5">
              Search University, City or Course
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="dir-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g., AIIMS, KMC, Maharashtra, Karnataka, Kazan, MBBS..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
              />
            </div>
          </div>

          <div className="md:col-span-4">
            <label htmlFor="dir-budget" className="block text-xs font-medium text-slate-700 mb-1.5">
              Max Confirmed Annual Tuition:{' '}
              <span className="font-mono font-semibold text-[#0F294A]">
                {maxTuitionLakhs >= 100
                  ? `₹${(maxTuitionLakhs / 100).toFixed(2)} Cr / yr`
                  : `₹${maxTuitionLakhs} Lakhs / yr`}
              </span>
            </label>
            <input
              id="dir-budget"
              type="range"
              min={1}
              max={145}
              step={1}
              value={maxTuitionLakhs}
              onChange={(e) => setMaxTuitionLakhs(Number(e.target.value))}
              className="w-full accent-[#0F294A]"
            />
          </div>

          <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-3 text-xs text-slate-500 tabular-nums">
            <span>Showing {filtered.length} of {universities.length}</span>
            <button
              type="button"
              onClick={() => {
                setCountryFilter('All');
                setIndiaStateFilter('All');
                setIndiaManagementFilter('All');
                setIndiaNmcFilter('All');
                setUsStateFilter('All');
                setUsManagementFilter('All');
                setUsAccredFilter('All');
                setRuGeRegionFilter('All');
                setRuGeManagementFilter('All');
                setQuery('');
                setMaxTuitionLakhs(145);
              }}
              className="text-teal-700 font-semibold hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        </div>

        {/* Country Segmented Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setCountryFilter('All')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              countryFilter === 'All'
                ? 'bg-[#0F294A] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Countries
          </button>
          {countries.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setCountryFilter(c);
                setRuGeRegionFilter('All');
                setRuGeManagementFilter('All');
                if (c !== 'India') {
                  setIndiaStateFilter('All');
                  setIndiaManagementFilter('All');
                  setIndiaNmcFilter('All');
                }
                if (c !== 'USA') {
                  setUsStateFilter('All');
                  setUsManagementFilter('All');
                  setUsAccredFilter('All');
                }
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                countryFilter === c
                  ? 'bg-[#0F294A] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {c === 'India' && indianCollegesAll.length > 0
                ? `India (${indianCollegesAll.length} NMC)`
                : c === 'USA' && usCollegesAll.length > 0
                ? `USA (${usCollegesAll.length} MD/DO)`
                : c === 'Russia' && russiaCollegesAll.length > 0
                ? `Russia (${russiaCollegesAll.length})`
                : c === 'Georgia' && georgiaCollegesAll.length > 0
                ? `Georgia (${georgiaCollegesAll.length})`
                : c === 'Kazakhstan' && kazakhstanCollegesAll.length > 0
                ? `Kazakhstan (${kazakhstanCollegesAll.length})`
                : c === 'Kyrgyzstan' && kyrgyzstanCollegesAll.length > 0
                ? `Kyrgyzstan (${kyrgyzstanCollegesAll.length})`
                : c === 'Uzbekistan' && uzbekistanCollegesAll.length > 0
                ? `Uzbekistan (${uzbekistanCollegesAll.length})`
                : c === 'Nepal' && nepalCollegesAll.length > 0
                ? `Nepal (${nepalCollegesAll.length})`
                : c === 'Philippines' && philippinesCollegesAll.length > 0
                ? `Philippines (${philippinesCollegesAll.length})`
                : c === 'Romania' && romaniaCollegesAll.length > 0
                ? `Romania (${romaniaCollegesAll.length})`
                : c === 'Poland' && polandCollegesAll.length > 0
                ? `Poland (${polandCollegesAll.length})`
                : c === 'Germany' && germanyCollegesAll.length > 0
                ? `Germany (${germanyCollegesAll.length})`
                : c === 'Italy' && italyCollegesAll.length > 0
                ? `Italy (${italyCollegesAll.length})`
                : c === 'China' && chinaCollegesAll.length > 0
                ? `China (${chinaCollegesAll.length})`
                : c === 'Other' && otherCollegesAll.length > 0
                ? `Other (${otherCollegesAll.length})`
                : c}
            </button>
          ))}
        </div>

        {/* State-Wise NMC Approved & Recognized Indian Medical Colleges Filter Panel */}
        {countryFilter === 'India' && (
          <div className="mt-3 pt-4 border-t border-slate-200 space-y-4">
            <div className="bg-teal-50/70 border border-teal-200 rounded-xl px-4 py-3.5 space-y-3">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F294A]">
                    <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0" />
                    <span>NMC Approved &amp; Recognized Indian Medical Colleges — State-Wise Directory</span>
                  </div>
                  <p className="text-[11px] text-slate-700 tabular-nums">
                    {indianCollegesAll.length} NMC Medical Colleges across {indianStatesWithCounts.length} Indian States &amp; UTs · {totalIndianSeats.toLocaleString('en-IN')} Approved Annual MBBS Seats (AIIMS/INI, State Govt, Deemed &amp; Private)
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <a
                    href="https://www.nmc.org.in/information-desk-college-and-course-search"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-teal-800 bg-white border border-teal-300 rounded-lg hover:bg-teal-50 whitespace-nowrap"
                  >
                    <span>NMC College Portal</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href="https://www.nmc.org.in/circulars-notices-nmc"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F294A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                  >
                    <span>NMC Circulars</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href="https://mcc.nic.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F294A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                  >
                    <span>MCC Portal</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  {indiaStateFilter !== 'All' &&
                    nmcSyncStatus?.statePortals?.[indiaStateFilter] &&
                    isSafeExternalUrl(nmcSyncStatus.statePortals[indiaStateFilter].url) && (
                      <a
                        href={nmcSyncStatus.statePortals[indiaStateFilter].url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-white bg-teal-700 border border-teal-700 rounded-lg hover:bg-teal-800 whitespace-nowrap"
                      >
                        <span>{nmcSyncStatus.statePortals[indiaStateFilter].label}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                </div>
              </div>

              {/* Automated Live NMC & Official College Sites Sync Bar */}
              <div className="pt-2.5 border-t border-teal-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
                <div className="space-y-0.5 text-[11px] text-slate-700">
                  <div className="font-semibold text-[#0F294A] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-teal-700" />
                      <span>Automated NMC &amp; College Sites Sync</span>
                    </span>
                    <span className="font-normal text-slate-600">
                      ·{' '}
                      {nmcSyncStatus?.config.autoSyncEnabled
                        ? `Auto-Updates Every ${nmcSyncStatus.config.intervalHours}h (Fees, Seats & New/Upcoming Colleges)`
                        : 'Manual Sync Mode'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-slate-600 tabular-nums">
                    <span>
                      {nmcSyncStatus?.config.lastRunAt
                        ? `Last synced ${new Date(nmcSyncStatus.config.lastRunAt).toLocaleString('en-IN')}`
                        : 'Ready to fetch live updates from NMC, State DME & college websites'}
                    </span>
                    {nmcSyncStatus && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {nmcSyncStatus.config.totalFeeUpdatesApplied} fee revisions &amp;{' '}
                          {nmcSyncStatus.config.totalNewCollegesAdded} new colleges auto-synced
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={syncingNmc}
                    onClick={async () => {
                      await onSyncNmc(indiaStateFilter);
                      setShowNmcUpdatesPanel(true);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0F294A] rounded-lg hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncingNmc ? 'animate-spin' : ''}`} />
                    <span>
                      {syncingNmc
                        ? 'Checking NMC & College Sites...'
                        : indiaStateFilter === 'All'
                        ? 'Sync NMC & All States Now'
                        : `Sync ${indiaStateFilter} from NMC`}
                    </span>
                  </button>

                  {(nmcSyncStatus?.latestRun || nmcSyncError) && (
                    <button
                      type="button"
                      onClick={() => setShowNmcUpdatesPanel((prev) => !prev)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#0F294A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                    >
                      <span>Live Updates ({nmcSyncStatus?.latestRun?.updates.length || 0})</span>
                      {showNmcUpdatesPanel ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              {nmcSyncError && (
                <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {nmcSyncError}
                </div>
              )}

              {/* Expandable Live NMC & College Updates Drawer */}
              {showNmcUpdatesPanel && nmcSyncStatus?.latestRun && (
                <div className="bg-white border border-teal-200 rounded-xl p-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                    <div className="text-xs font-bold text-[#0F294A]">
                      Latest NMC &amp; College Sites Sync —{' '}
                      {nmcSyncStatus.latestRun.scopeState === 'All'
                        ? 'All Indian States'
                        : nmcSyncStatus.latestRun.scopeState}
                    </div>
                    <div className="text-[11px] text-slate-500 tabular-nums">
                      {nmcSyncStatus.latestRun.feeUpdatesApplied} fees ·{' '}
                      {nmcSyncStatus.latestRun.seatOrStatusUpdatesApplied} seat/status ·{' '}
                      {nmcSyncStatus.latestRun.newCollegesAdded} new/upcoming added ·{' '}
                      {new Date(nmcSyncStatus.latestRun.completedAt).toLocaleString('en-IN')}
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed">
                    {nmcSyncStatus.latestRun.summary}
                  </p>

                  {nmcSyncStatus.latestRun.updates.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
                      {nmcSyncStatus.latestRun.updates.map((item) => (
                        <div
                          key={item.id}
                          className="border border-slate-200 rounded-lg p-2.5 bg-slate-50/70 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="font-semibold text-teal-800">
                              {item.category === 'fee_update'
                                ? 'Fee Update'
                                : item.category === 'new_upcoming_college'
                                ? 'New / Upcoming College'
                                : 'Seats / NMC Status'}
                            </span>
                            <span className="text-slate-500">{item.state}</span>
                          </div>
                          <div className="text-xs font-bold text-slate-900 leading-snug">
                            {item.collegeName}
                          </div>
                          <div className="text-[11px] text-slate-700">
                            {item.previousValue ? `${item.previousValue} → ` : ''}
                            <span className="font-semibold text-[#0F294A]">{item.updatedValue}</span>
                          </div>
                          <p className="text-[11px] text-slate-600">{item.summary}</p>
                          <div className="flex items-center justify-between pt-0.5 text-[11px]">
                            <span className="text-teal-700 font-medium">
                              {item.appliedToDirectory ? 'Applied to Directory' : 'Tracked Notice'}
                            </span>
                            {isSafeExternalUrl(item.sourceUrl) && (
                              <a
                                href={item.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[#0F294A] font-semibold hover:underline"
                              >
                                <span>Verify Source</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {nmcSyncStatus.latestRun.portalChecks.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-2 border-t border-slate-100 text-[11px]">
                      <span className="font-semibold text-slate-700">Linked Portals Checked:</span>
                      {nmcSyncStatus.latestRun.portalChecks.map((check) => (
                        <a
                          key={`${check.label}-${check.url}`}
                          href={isSafeExternalUrl(check.url) ? check.url : 'https://www.nmc.org.in/'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-slate-700 hover:text-teal-700 hover:underline"
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              check.reachable ? 'bg-emerald-600' : 'bg-amber-500'
                            }`}
                          />
                          <span>{check.label}</span>
                        </a>
                      ))}
                    </div>
                  )}

                  {nmcSyncStatus.latestRun.citations.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-[11px]">
                      <span className="font-semibold text-slate-700">Official Web Citations:</span>
                      {nmcSyncStatus.latestRun.citations
                        .filter((cite) => isSafeExternalUrl(cite.url))
                        .slice(0, 6)
                        .map((cite) => (
                        <a
                          key={cite.url}
                          href={cite.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-teal-800 hover:underline max-w-[240px] truncate"
                          title={cite.title}
                        >
                          <span className="truncate">{cite.title}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
              <div className="lg:col-span-4">
                <label htmlFor="india-state-select" className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Select Indian State / Union Territory
                </label>
                <select
                  id="india-state-select"
                  value={indiaStateFilter}
                  onChange={(e) => setIndiaStateFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="All">
                    All {indianStatesWithCounts.length} States &amp; UTs ({indianCollegesAll.length} Colleges)
                  </option>
                  {indianStatesWithCounts.map((s) => (
                    <option key={s.state} value={s.state}>
                      {s.state} ({s.count} {s.count === 1 ? 'College' : 'Colleges'} · {s.seats} Seats)
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-3">
                <label htmlFor="india-mgmt-select" className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Management / Quota Type
                </label>
                <select
                  id="india-mgmt-select"
                  value={indiaManagementFilter}
                  onChange={(e) => setIndiaManagementFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="All">All Management Types</option>
                  <option value="Government / INI">Government / AIIMS / INI</option>
                  <option value="State Government">State Government</option>
                  <option value="Deemed University">Deemed University (MCC)</option>
                  <option value="Private / Trust">Private / Minority Trust</option>
                </select>
              </div>

              <div className="lg:col-span-2">
                <label htmlFor="india-nmc-select" className="block text-[11px] font-semibold text-slate-700 mb-1">
                  NMC Status
                </label>
                <select
                  id="india-nmc-select"
                  value={indiaNmcFilter}
                  onChange={(e) => setIndiaNmcFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="All">All NMC Listed</option>
                  <option value="NMC Recognized">NMC Recognized</option>
                  <option value="NMC Approved">NMC Approved</option>
                </select>
              </div>

              <div className="lg:col-span-3 flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setIndiaViewMode('state-grouped')}
                  className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                    indiaViewMode === 'state-grouped'
                      ? 'bg-[#0F294A] border-[#0F294A] text-white'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  <span>State-Wise</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIndiaViewMode('cards')}
                  className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                    indiaViewMode === 'cards'
                      ? 'bg-[#0F294A] border-[#0F294A] text-white'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Cards</span>
                </button>
              </div>
            </div>

            {/* State-Wise Quick Jump Buttons */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => setIndiaStateFilter('All')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                  indiaStateFilter === 'All'
                    ? 'bg-teal-700 border-teal-700 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-teal-600 hover:text-teal-800'
                }`}
              >
                All States ({indianCollegesAll.length})
              </button>
              {indianStatesWithCounts.map((item) => (
                <button
                  key={item.state}
                  type="button"
                  onClick={() => setIndiaStateFilter(item.state)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors tabular-nums cursor-pointer ${
                    indiaStateFilter === item.state
                      ? 'bg-teal-700 border-teal-700 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-teal-600 hover:text-teal-800'
                  }`}
                >
                  {item.state} ({item.count})
                </button>
              ))}
            </div>
          </div>
        )}

        {/* State-Wise US Accredited Public (Govt) & Private Medical Colleges Filter Panel */}
        {countryFilter === 'USA' && (
          <div className="mt-3 pt-4 border-t border-slate-200 space-y-4">
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F294A]">
                  <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0" />
                  <span>US Accredited Public (Govt) &amp; Private Medical Colleges — State-Wise Directory</span>
                </div>
                <p className="text-[11px] text-slate-700 tabular-nums">
                  {usCollegesAll.length} LCME (MD) &amp; COCA (DO) Accredited US Medical Schools across {usStatesWithCounts.length} US States, D.C. &amp; Puerto Rico · {totalUsSeats.toLocaleString('en-US')} Annual Entering Seats
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <a
                  href="https://lcme.org/directory/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-teal-800 bg-white border border-teal-300 rounded-lg hover:bg-teal-50 whitespace-nowrap"
                >
                  <span>LCME (MD) Directory</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href="https://students-residents.aamc.org/medical-school-admission-requirements/medical-school-admission-requirements-msar-applicants"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F294A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                >
                  <span>AAMC / MSAR</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href="https://www.aacom.org/become-a-doctor/us-colleges-of-osteopathic-medicine"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F294A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                >
                  <span>AACOM (DO) Directory</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
              <div className="lg:col-span-4">
                <label htmlFor="us-state-select" className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Select US State / Territory
                </label>
                <select
                  id="us-state-select"
                  value={usStateFilter}
                  onChange={(e) => setUsStateFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="All">
                    All {usStatesWithCounts.length} US States &amp; Territories ({usCollegesAll.length} Schools)
                  </option>
                  {usStatesWithCounts.map((s) => (
                    <option key={s.state} value={s.state}>
                      {s.state} ({s.count} {s.count === 1 ? 'School' : 'Schools'} · {s.seats} Seats)
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-3">
                <label htmlFor="us-mgmt-select" className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Ownership (Public Govt / Private)
                </label>
                <select
                  id="us-mgmt-select"
                  value={usManagementFilter}
                  onChange={(e) => setUsManagementFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="All">All Public (Govt) &amp; Private</option>
                  <option value="Public / Govt">All Public / Govt (State &amp; Federal)</option>
                  <option value="Public / State Govt">Public / State Government</option>
                  <option value="Federal / Military Govt">Federal / Military Government (USUHS)</option>
                  <option value="Private">Private Medical Schools</option>
                </select>
              </div>

              <div className="lg:col-span-2">
                <label htmlFor="us-accred-select" className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Degree / Accreditation
                </label>
                <select
                  id="us-accred-select"
                  value={usAccredFilter}
                  onChange={(e) => setUsAccredFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="All">All MD &amp; DO</option>
                  <option value="LCME (MD)">LCME Accredited (MD)</option>
                  <option value="COCA (DO)">COCA Accredited (DO)</option>
                </select>
              </div>

              <div className="lg:col-span-3 flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setUsViewMode('state-grouped')}
                  className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                    usViewMode === 'state-grouped'
                      ? 'bg-[#0F294A] border-[#0F294A] text-white'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  <span>State-Wise</span>
                </button>
                <button
                  type="button"
                  onClick={() => setUsViewMode('cards')}
                  className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                    usViewMode === 'cards'
                      ? 'bg-[#0F294A] border-[#0F294A] text-white'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Cards</span>
                </button>
              </div>
            </div>

            {/* US State Quick Jump Buttons */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => setUsStateFilter('All')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                  usStateFilter === 'All'
                    ? 'bg-teal-700 border-teal-700 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-teal-600 hover:text-teal-800'
                }`}
              >
                All US States ({usCollegesAll.length})
              </button>
              {usStatesWithCounts.map((item) => (
                <button
                  key={item.state}
                  type="button"
                  onClick={() => setUsStateFilter(item.state)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors tabular-nums cursor-pointer ${
                    usStateFilter === item.state
                      ? 'bg-teal-700 border-teal-700 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-teal-600 hover:text-teal-800'
                  }`}
                >
                  {item.state} ({item.count})
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Region-Wise Public (Govt) & Private Medical Universities Filter Panel */}
        {isRegionGroupedCountry && (
          <div className="mt-3 pt-4 border-t border-slate-200 space-y-4">
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F294A]">
                  <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0" />
                  <span>
                    {countryFilter} Public (Government) &amp; Private Accredited Medical Universities — Region-Wise Directory
                  </span>
                </div>
                <p className="text-[11px] text-slate-700 tabular-nums">
                  {activeRuGeCollegesAll.length} WDOMS Listed Medical Universities across {ruGeRegionsWithCounts.length}{' '}
                  {countryFilter} Regions &amp; Cities (Public/Govt &amp; Private · 6-Year MBBS/MD)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <a
                  href="https://search.wdoms.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-teal-800 bg-white border border-teal-300 rounded-lg hover:bg-teal-50 whitespace-nowrap"
                >
                  <span>WDOMS Official Registry</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                {countryFilter === 'Georgia' && (
                  <a
                    href="https://eqe.ge/en"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F294A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                  >
                    <span>NCEQE Georgia</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {countryFilter === 'Nepal' && (
                  <>
                    <a
                      href="https://mec.gov.np"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F294A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                    >
                      <span>MEC Nepal</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href="https://nmc.org.np"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F294A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                    >
                      <span>Nepal Medical Council</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </>
                )}
                {countryFilter === 'Philippines' && (
                  <>
                    <a
                      href="https://ched.gov.ph"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F294A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                    >
                      <span>CHED Philippines</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href="https://apmc-ph.org"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F294A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                    >
                      <span>APMC Registry</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </>
                )}
                {countryFilter === 'Romania' && (
                  <a
                    href="https://www.aracis.ro/en/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F294A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                  >
                    <span>ARACIS Romania</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {countryFilter === 'Poland' && (
                  <a
                    href="https://www.pka.edu.pl/en/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F294A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                  >
                    <span>PKA Poland</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {countryFilter === 'Germany' && (
                  <a
                    href="https://www.hochschulkompass.de/en/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F294A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                  >
                    <span>Hochschulkompass Germany</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {countryFilter === 'Italy' && (
                  <a
                    href="https://www.universitaly.it/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F294A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                  >
                    <span>Universitaly (MUR Italy)</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {countryFilter === 'China' && (
                  <a
                    href="https://www.campuschina.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F294A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                  >
                    <span>MOE / Campus China</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {countryFilter === 'Other' && (
                  <>
                    <a
                      href="https://www.bmdc.org.bd/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F294A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                    >
                      <span>BMDC Bangladesh</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href="https://wfme.org/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F294A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                    >
                      <span>WFME Global</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
              <div className="lg:col-span-5">
                <label htmlFor="ruge-region-select" className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Select {countryFilter} City / Region
                </label>
                <select
                  id="ruge-region-select"
                  value={ruGeRegionFilter}
                  onChange={(e) => setRuGeRegionFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="All">
                    All {ruGeRegionsWithCounts.length} Regions ({activeRuGeCollegesAll.length} Universities)
                  </option>
                  {ruGeRegionsWithCounts.map((s) => (
                    <option key={s.state} value={s.state}>
                      {s.state} ({s.count} {s.count === 1 ? 'University' : 'Universities'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-4">
                <label htmlFor="ruge-mgmt-select" className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Ownership (Public Govt / Private)
                </label>
                <select
                  id="ruge-mgmt-select"
                  value={ruGeManagementFilter}
                  onChange={(e) => setRuGeManagementFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="All">All Public (Govt) &amp; Private</option>
                  <option value="Public / Govt">Public / State &amp; Federal Govt</option>
                  <option value="Private">Private Accredited Universities</option>
                </select>
              </div>

              <div className="lg:col-span-3 flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setRuGeViewMode('state-grouped')}
                  className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                    ruGeViewMode === 'state-grouped'
                      ? 'bg-[#0F294A] border-[#0F294A] text-white'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  <span>Region-Wise</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRuGeViewMode('cards')}
                  className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                    ruGeViewMode === 'cards'
                      ? 'bg-[#0F294A] border-[#0F294A] text-white'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Cards</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results View: State-Wise Grouped Table for India / USA / Russia / Georgia OR Card Grid */}
      {filtered.length === 0 ? (
        <div className="p-12 text-center bg-white border border-slate-200 rounded-xl space-y-3">
          <p className="font-display font-semibold text-slate-900">
            No universities matched your current filter criteria.
          </p>
          <p className="text-sm text-slate-600">
            Try increasing the annual tuition ceiling or clearing the state/country filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setCountryFilter('All');
              setIndiaStateFilter('All');
              setIndiaManagementFilter('All');
              setIndiaNmcFilter('All');
              setUsStateFilter('All');
              setUsManagementFilter('All');
              setUsAccredFilter('All');
              setQuery('');
              setMaxTuitionLakhs(145);
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0F294A] rounded-lg cursor-pointer"
          >
            Show All Verified Universities
          </button>
        </div>
      ) : countryFilter === 'India' && indiaViewMode === 'state-grouped' ? (
        <div className="space-y-6">
          {indianGroupedByState.map((group) => (
            <div
              key={group.state}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
            >
              <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-teal-700 shrink-0" />
                  <h2 className="font-display text-base sm:text-lg font-bold text-[#0F294A]">
                    {group.state}
                  </h2>
                </div>
                <div className="text-xs text-slate-600 tabular-nums flex flex-wrap items-center gap-2.5">
                  <span className="font-semibold text-[#0F294A]">
                    {group.colleges.length}{' '}
                    {group.colleges.length === 1 ? 'NMC College' : 'NMC Colleges'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{group.totalSeats.toLocaleString('en-IN')} MBBS Seats / yr</span>
                  {nmcSyncStatus?.statePortals?.[group.state] &&
                    isSafeExternalUrl(nmcSyncStatus.statePortals[group.state].url) && (
                      <>
                        <span aria-hidden="true">·</span>
                        <a
                          href={nmcSyncStatus.statePortals[group.state].url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-teal-800 hover:underline"
                        >
                          <span>{nmcSyncStatus.statePortals[group.state].label}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </>
                    )}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-white text-slate-500">
                      <th className="py-2.5 px-4 font-semibold">Medical College &amp; Affiliating University</th>
                      <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Management &amp; NMC Status</th>
                      <th className="py-2.5 px-3 font-semibold whitespace-nowrap text-right">MBBS Seats</th>
                      <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Indicative Annual Tuition</th>
                      <th className="py-2.5 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {group.colleges.map((uni) => {
                      const isCompared = compareIds.includes(uni.id);
                      const isShortlisted = shortlistedIds.includes(uni.id);
                      return (
                        <tr key={uni.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-4 align-top max-w-md">
                            <div className="font-display font-bold text-slate-900 text-[13px] leading-snug">
                              {uni.name}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <span>{uni.city}</span>
                              {uni.establishedYear && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="tabular-nums">Est. {uni.establishedYear}</span>
                                </>
                              )}
                              {uni.affiliatingUniversity && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>{uni.affiliatingUniversity}</span>
                                </>
                              )}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px]">
                              {isSafeExternalUrl(uni.officialWebsite) && (
                                <a
                                  href={uni.officialWebsite}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-semibold text-teal-800 hover:underline"
                                >
                                  <span>College Site</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                              <a
                                href={
                                  isSafeExternalUrl(uni.officialFeePageUrl)
                                    ? uni.officialFeePageUrl
                                    : 'https://www.nmc.org.in/information-desk-college-and-course-search'
                                }
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-[#0F294A] hover:underline"
                              >
                                <span>NMC &amp; Fee Source</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          </td>
                          <td className="py-3 px-3 align-top whitespace-nowrap">
                            <div className="font-semibold text-[#0F294A] inline-flex items-center gap-1">
                              <Building2 className="w-3.5 h-3.5 text-slate-400" />
                              <span>{uni.managementType || 'Medical College'}</span>
                            </div>
                            <div className="text-[11px] font-medium text-teal-700 mt-0.5">
                              {uni.nmcStatus || 'NMC Recognized'}
                            </div>
                          </td>
                          <td className="py-3 px-3 align-top text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                            {uni.annualMbbsSeats || '—'}
                          </td>
                          <td className="py-3 px-3 align-top whitespace-nowrap tabular-nums">
                            <div className="font-semibold text-slate-900">
                              {uni.tuitionFeeAnnualINR < 100000
                                ? `₹${uni.tuitionFeeAnnualINR.toLocaleString('en-IN')} / yr`
                                : `₹${(uni.tuitionFeeAnnualINR / 100000).toFixed(2)}L / yr`}
                            </div>
                            <div className="text-[11px] text-slate-500 max-w-[200px] truncate">
                              {uni.tuitionFeeLabel}
                            </div>
                          </td>
                          <td className="py-3 px-4 align-top text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => onOpenUniversityModal(uni)}
                                className="px-2.5 py-1.5 text-[11px] font-semibold text-white bg-[#0F294A] hover:bg-slate-800 rounded-md cursor-pointer"
                              >
                                Profile
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleCompare(uni.id)}
                                className={`px-2 py-1.5 text-[11px] font-semibold rounded-md border cursor-pointer ${
                                  isCompared
                                    ? 'bg-teal-50 border-teal-600 text-teal-800'
                                    : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                {isCompared ? 'Compared' : '+ Compare'}
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleShortlist(uni.id)}
                                className="px-2 py-1.5 text-[11px] font-medium text-slate-600 hover:text-[#0F294A] cursor-pointer"
                              >
                                {isShortlisted ? 'Saved' : 'Save'}
                              </button>
                              <button
                                type="button"
                                onClick={() => onApplyUniversity(uni)}
                                className="px-2 py-1.5 text-[11px] font-semibold text-teal-700 hover:underline cursor-pointer"
                              >
                                Apply
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      ) : countryFilter === 'USA' && usViewMode === 'state-grouped' ? (
        <div className="space-y-6">
          {usGroupedByState.map((group) => (
            <div
              key={group.state}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
            >
              <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-teal-700 shrink-0" />
                  <h2 className="font-display text-base sm:text-lg font-bold text-[#0F294A]">
                    {group.state}
                  </h2>
                </div>
                <div className="text-xs text-slate-600 tabular-nums flex flex-wrap items-center gap-2.5">
                  <span className="font-semibold text-[#0F294A]">
                    {group.colleges.length}{' '}
                    {group.colleges.length === 1 ? 'Medical School' : 'Medical Schools'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{group.totalSeats.toLocaleString('en-US')} Annual Entering Seats</span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-white text-slate-500">
                      <th className="py-2.5 px-4 font-semibold">US Medical School &amp; Location</th>
                      <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Public/Private &amp; Accreditation</th>
                      <th className="py-2.5 px-3 font-semibold whitespace-nowrap text-right">Entering Seats</th>
                      <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Annual Tuition (USD / INR)</th>
                      <th className="py-2.5 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {group.colleges.map((uni) => {
                      const isCompared = compareIds.includes(uni.id);
                      const isShortlisted = shortlistedIds.includes(uni.id);
                      return (
                        <tr key={uni.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-4 align-top max-w-md">
                            <div className="font-display font-bold text-slate-900 text-[13px] leading-snug">
                              {uni.name}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <span>{uni.city}</span>
                              {uni.establishedYear && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="tabular-nums">Est. {uni.establishedYear}</span>
                                </>
                              )}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px]">
                              {isSafeExternalUrl(uni.officialWebsite) && (
                                <a
                                  href={uni.officialWebsite}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-semibold text-teal-800 hover:underline"
                                >
                                  <span>Official Website</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                              <a
                                href={
                                  uni.accreditationBody === 'COCA (DO)'
                                    ? 'https://www.aacom.org/become-a-doctor/us-colleges-of-osteopathic-medicine'
                                    : 'https://lcme.org/directory/'
                                }
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-[#0F294A] hover:underline"
                              >
                                <span>{uni.accreditationBody === 'COCA (DO)' ? 'AACOM / COCA' : 'LCME / AAMC'}</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          </td>
                          <td className="py-3 px-3 align-top whitespace-nowrap">
                            <div className="font-semibold text-[#0F294A] inline-flex items-center gap-1">
                              <Building2 className="w-3.5 h-3.5 text-slate-400" />
                              <span>{uni.managementType || 'Private'}</span>
                            </div>
                            <div className="text-[11px] font-medium text-teal-700 mt-0.5">
                              {uni.accreditationBody || 'LCME (MD)'}
                            </div>
                          </td>
                          <td className="py-3 px-3 align-top text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                            {uni.annualMbbsSeats || '—'}
                          </td>
                          <td className="py-3 px-3 align-top whitespace-nowrap tabular-nums">
                            <div className="font-semibold text-slate-900">
                              {uni.tuitionFeeAnnualINR === 0
                                ? '₹0 (Tuition Free)'
                                : `₹${(uni.tuitionFeeAnnualINR / 100000).toFixed(2)}L / yr`}
                            </div>
                            <div className="text-[11px] text-slate-500 max-w-[220px] truncate">
                              {uni.tuitionFeeLabel}
                            </div>
                          </td>
                          <td className="py-3 px-4 align-top text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => onOpenUniversityModal(uni)}
                                className="px-2.5 py-1.5 text-[11px] font-semibold text-white bg-[#0F294A] hover:bg-slate-800 rounded-md cursor-pointer"
                              >
                                Profile
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleCompare(uni.id)}
                                className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-md border cursor-pointer ${
                                  isCompared
                                    ? 'bg-teal-50 border-teal-600 text-teal-800'
                                    : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                {isCompared ? 'Compared' : '+ Compare'}
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleShortlist(uni.id)}
                                className="px-2 py-1.5 text-[11px] font-medium text-slate-600 hover:text-[#0F294A] cursor-pointer"
                              >
                                {isShortlisted ? 'Saved' : 'Save'}
                              </button>
                              <button
                                type="button"
                                onClick={() => onApplyUniversity(uni)}
                                className="px-2 py-1.5 text-[11px] font-semibold text-teal-700 hover:underline cursor-pointer"
                              >
                                Apply
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      ) : isRegionGroupedCountry && ruGeViewMode === 'state-grouped' ? (
        <div className="space-y-6">
          {ruGeGroupedByRegion.map((group) => (
            <div
              key={group.state}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
            >
              <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-teal-700 shrink-0" />
                  <h2 className="font-display text-base sm:text-lg font-bold text-[#0F294A]">
                    {group.state}
                  </h2>
                </div>
                <div className="text-xs text-slate-600 tabular-nums flex flex-wrap items-center gap-2.5">
                  <span className="font-semibold text-[#0F294A]">
                    {group.colleges.length}{' '}
                    {group.colleges.length === 1 ? 'Medical University' : 'Medical Universities'}
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-white text-slate-500">
                      <th className="py-2.5 px-4 font-semibold">Medical University &amp; City</th>
                      <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Public/Private &amp; Recognition</th>
                      <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Annual Tuition</th>
                      <th className="py-2.5 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {group.colleges.map((uni) => {
                      const isCompared = compareIds.includes(uni.id);
                      const isShortlisted = shortlistedIds.includes(uni.id);
                      return (
                        <tr key={uni.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-4 align-top max-w-md">
                            <div className="font-display font-bold text-slate-900 text-[13px] leading-snug">
                              {uni.name}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <span>{uni.city}</span>
                              {uni.establishedYear && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="tabular-nums">Est. {uni.establishedYear}</span>
                                </>
                              )}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px]">
                              {isSafeExternalUrl(uni.officialWebsite) && (
                                <a
                                  href={uni.officialWebsite}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-semibold text-teal-800 hover:underline"
                                >
                                  <span>Official Website</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                              <a
                                href="https://search.wdoms.org"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-[#0F294A] hover:underline"
                              >
                                <span>WDOMS Registry</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          </td>
                          <td className="py-3 px-3 align-top whitespace-nowrap">
                            <div className="font-semibold text-[#0F294A] inline-flex items-center gap-1">
                              <Building2 className="w-3.5 h-3.5 text-slate-400" />
                              <span>{uni.managementType || 'Public / State Govt'}</span>
                            </div>
                            <div className="text-[11px] font-medium text-teal-700 mt-0.5">
                              WDOMS · NMC FMGL Aligned
                            </div>
                          </td>
                          <td className="py-3 px-3 align-top whitespace-nowrap tabular-nums">
                            <div className="font-semibold text-slate-900">
                              ₹{(uni.tuitionFeeAnnualINR / 100000).toFixed(2)}L / yr
                            </div>
                            <div className="text-[11px] text-slate-500 max-w-[220px] truncate">
                              {uni.tuitionFeeLabel}
                            </div>
                          </td>
                          <td className="py-3 px-4 align-top text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => onOpenUniversityModal(uni)}
                                className="px-2.5 py-1.5 text-[11px] font-semibold text-white bg-[#0F294A] hover:bg-slate-800 rounded-md cursor-pointer"
                              >
                                Profile
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleCompare(uni.id)}
                                className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-md border cursor-pointer ${
                                  isCompared
                                    ? 'bg-teal-50 border-teal-600 text-teal-800'
                                    : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                {isCompared ? 'Compared' : '+ Compare'}
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleShortlist(uni.id)}
                                className="px-2.5 py-1.5 text-[11px] font-medium text-slate-600 hover:text-[#0F294A] cursor-pointer"
                              >
                                {isShortlisted ? 'Saved' : 'Save'}
                              </button>
                              <button
                                type="button"
                                onClick={() => onApplyUniversity(uni)}
                                className="px-2 py-1.5 text-[11px] font-semibold text-teal-700 hover:underline cursor-pointer"
                              >
                                Apply
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((uni) => {
            const isCompared = compareIds.includes(uni.id);
            const isShortlisted = shortlistedIds.includes(uni.id);

            return (
              <div
                key={uni.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/10] bg-slate-100 relative overflow-hidden">
                    {uni.imageUrl ? (
                      <img
                        src={uni.imageUrl}
                        alt={uni.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#0F294A] via-slate-800 to-teal-900 p-6 flex flex-col justify-between text-white">
                        <div className="flex items-center justify-between text-xs text-teal-200">
                          <span className="inline-flex items-center gap-1.5">
                            <Globe2 className="w-4 h-4" />
                            {uni.country}
                          </span>
                          <span>{uni.availableIntakes[0]}</span>
                        </div>
                        <div>
                          <div className="text-xs text-slate-300">{uni.city}</div>
                          <div className="font-display font-bold text-lg mt-0.5 leading-snug">{uni.name}</div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="p-5 space-y-3">
                    <div className="text-xs text-slate-500">
                      {uni.country} <span aria-hidden="true">·</span> {uni.city}
                      {uni.establishedYear ? (
                        <>
                          {' '}<span aria-hidden="true">·</span> Est. {uni.establishedYear}
                        </>
                      ) : null}
                      {' '}<span aria-hidden="true">·</span> Verified {uni.lastVerifiedDate}
                    </div>
                    <h2 className="font-display text-lg font-bold text-slate-900 leading-snug">
                      {uni.name}
                    </h2>
                    {uni.managementType && (
                      <div className="text-[11px] font-medium text-teal-800 bg-teal-50 border border-teal-200/80 rounded-md px-2.5 py-1 inline-flex flex-wrap items-center gap-1.5">
                        <span>{uni.managementType}</span>
                        <span aria-hidden="true">·</span>
                        <span>{uni.nmcStatus || 'NMC Recognized'}</span>
                        {uni.annualMbbsSeats ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{uni.annualMbbsSeats} MBBS Seats</span>
                          </>
                        ) : null}
                      </div>
                    )}
                    <p className="text-xs text-slate-600 line-clamp-2">{uni.campusInfo}</p>

                    <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs tabular-nums">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Confirmed Tuition</span>
                        <span className="font-semibold text-slate-900 text-right">
                          {uni.tuitionFeeAnnualINR < 100000
                            ? `₹${uni.tuitionFeeAnnualINR.toLocaleString('en-IN')} / yr`
                            : `₹${(uni.tuitionFeeAnnualINR / 100000).toFixed(2)}L / yr`}
                        </span>
                      </div>
                      {uni.nativeCurrency && uni.nativeCurrency !== 'INR' && uni.nativeTuitionAnnual ? (
                        <div className="flex justify-between gap-2 text-[11px] text-slate-500">
                          <span>Native Fee (Auto FX)</span>
                          <span className="font-mono text-slate-700">
                            {uni.nativeCurrency} {uni.nativeTuitionAnnual.toLocaleString('en-US')} / yr
                          </span>
                        </div>
                      ) : null}
                      <div className="flex justify-between">
                        <span className="text-slate-500">Est. Hostel + Living</span>
                        <span className="text-slate-700">
                          ~₹{((uni.hostelFeeAnnualINR + uni.estimatedLivingAnnualINR) / 100000).toFixed(2)}L / yr
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Duration &amp; Medium</span>
                        <span className="text-slate-700 truncate max-w-[180px]">{uni.courseDuration}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500">Fee Source</span>
                        <a
                          href={uni.officialFeePageUrl || uni.officialWebsite}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-teal-700 hover:underline"
                        >
                          Official Fee Link
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 space-y-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenUniversityModal(uni)}
                      className="flex-1 py-2 px-3 text-xs font-semibold text-white bg-[#0F294A] rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      Full Profile &amp; Recognition
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleCompare(uni.id)}
                      className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                        isCompared
                          ? 'bg-teal-50 border-teal-600 text-teal-800'
                          : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {isCompared ? 'Compared' : '+ Compare'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs pt-1">
                    <button
                      type="button"
                      onClick={() => onToggleShortlist(uni.id)}
                      className="text-slate-600 hover:text-[#0F294A] font-medium cursor-pointer"
                    >
                      {isShortlisted ? 'Shortlisted in Portal' : '+ Save to Shortlist'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onApplyUniversity(uni)}
                      className="text-teal-700 font-semibold hover:underline cursor-pointer"
                    >
                      Start Application
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detailed University Profile Modal */}
      {selectedUniversityModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-slate-200">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4 z-10">
              <div>
                <div className="text-xs text-teal-700 font-medium">
                  {selectedUniversityModal.country} · {selectedUniversityModal.city}
                  {selectedUniversityModal.establishedYear ? ` · Est. ${selectedUniversityModal.establishedYear}` : ''}
                  {' '}· Last Verified {selectedUniversityModal.lastVerifiedDate}
                </div>
                <h2 className="font-display text-xl font-bold text-[#0F294A]">
                  {selectedUniversityModal.name}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close university profile"
                onClick={onCloseUniversityModal}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-5">
                  <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                    {selectedUniversityModal.imageUrl ? (
                      <img
                        src={selectedUniversityModal.imageUrl}
                        alt={selectedUniversityModal.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-[#0F294A] p-6 flex flex-col justify-between text-white">
                        <GraduationCap className="w-8 h-8 text-teal-300" />
                        <div>
                          <div className="text-xs text-teal-200">{selectedUniversityModal.country}</div>
                          <div className="font-display font-bold text-lg">{selectedUniversityModal.name}</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="md:col-span-7 space-y-4">
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {selectedUniversityModal.campusInfo}
                  </p>

                  <div className="grid grid-cols-2 gap-3 text-xs tabular-nums">
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                      <div className="text-slate-500">Confirmed Tuition (Auto-Synced)</div>
                      <div className="font-semibold text-slate-900 mt-0.5">
                        {selectedUniversityModal.tuitionFeeLabel}
                      </div>
                      <a
                        href={selectedUniversityModal.officialFeePageUrl || selectedUniversityModal.officialWebsite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 hover:underline mt-1"
                      >
                        Official Fee Structure
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                      <div className="text-slate-500">Estimated Hostel &amp; Living</div>
                      <div className="font-semibold text-slate-900 mt-0.5">
                        ~₹{((selectedUniversityModal.hostelFeeAnnualINR + selectedUniversityModal.estimatedLivingAnnualINR) / 100000).toFixed(2)} Lakhs / yr
                      </div>
                    </div>
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                      <div className="text-slate-500">Course Duration</div>
                      <div className="font-semibold text-slate-900 mt-0.5">
                        {selectedUniversityModal.courseDuration}
                      </div>
                    </div>
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                      <div className="text-slate-500">
                        {selectedUniversityModal.establishedYear ? 'Established Year & Deadline' : 'Application Deadline'}
                      </div>
                      <div className="font-semibold text-teal-800 mt-0.5">
                        {selectedUniversityModal.establishedYear
                          ? `Est. ${selectedUniversityModal.establishedYear} · Deadline ${selectedUniversityModal.applicationDeadline}`
                          : selectedUniversityModal.applicationDeadline}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-200 text-sm">
                <div className="space-y-3">
                  <div>
                    <h3 className="font-display font-semibold text-slate-900">Courses &amp; Medium</h3>
                    <p className="text-slate-600 text-xs mt-1">
                      {selectedUniversityModal.coursesOffered.join(' · ')}
                    </p>
                    <p className="text-slate-600 text-xs mt-1">
                      Medium: {selectedUniversityModal.mediumOfInstruction}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-slate-900">Eligibility &amp; Intakes</h3>
                    <p className="text-slate-600 text-xs mt-1">{selectedUniversityModal.eligibility}</p>
                    <p className="text-slate-600 text-xs mt-1">
                      Intakes: {selectedUniversityModal.availableIntakes.join(', ')}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <h3 className="font-display font-semibold text-slate-900">Clinical Training</h3>
                    <p className="text-slate-600 text-xs mt-1">{selectedUniversityModal.clinicalTrainingInfo}</p>
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-slate-900">Campus Facilities</h3>
                    <p className="text-slate-600 text-xs mt-1">
                      {selectedUniversityModal.facilities.join(' · ')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Verified Regulatory Recognition Table */}
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-teal-700" />
                  <h3 className="font-display font-semibold text-sm text-slate-900">
                    Verified Recognition &amp; Regulatory Sources
                  </h3>
                </div>
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="py-2.5 px-4 font-semibold">Authority</th>
                        <th className="py-2.5 px-4 font-semibold">Status</th>
                        <th className="py-2.5 px-4 font-semibold">Official Source</th>
                        <th className="py-2.5 px-4 font-semibold">Verified Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedUniversityModal.recognitions.map((r, i) => (
                        <tr key={i}>
                          <td className="py-2.5 px-4 font-medium text-slate-900">{r.authority}</td>
                          <td className="py-2.5 px-4 text-slate-700">{r.status}</td>
                          <td className="py-2.5 px-4">
                            <a
                              href={r.sourceUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-teal-700 hover:underline inline-flex items-center gap-1"
                            >
                              {r.sourceName}
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </td>
                          <td className="py-2.5 px-4 font-mono tabular-nums text-slate-500">
                            {r.lastVerifiedDate}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-xs text-slate-600 space-y-1">
                  <div className="font-semibold text-slate-900">Official University Contact Details</div>
                  <div className="flex flex-wrap items-center gap-4">
                    <a
                      href={selectedUniversityModal.officialWebsite}
                      target="_blank"
                      rel="noreferrer"
                      className="text-teal-700 hover:underline inline-flex items-center gap-1"
                    >
                      {selectedUniversityModal.officialWebsite}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <span className="inline-flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      {selectedUniversityModal.officialContactEmail}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {selectedUniversityModal.officialContactPhone}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleCompare(selectedUniversityModal.id)}
                    className="px-4 py-2 text-xs font-semibold border border-slate-300 rounded-lg text-slate-800 hover:bg-slate-50 cursor-pointer"
                  >
                    {compareIds.includes(selectedUniversityModal.id) ? 'Remove Compare' : 'Add to Compare'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const u = selectedUniversityModal;
                      onCloseUniversityModal();
                      onApplyUniversity(u);
                    }}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#0F294A] rounded-lg hover:bg-slate-800 cursor-pointer"
                  >
                    Apply via CSC Portal
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
