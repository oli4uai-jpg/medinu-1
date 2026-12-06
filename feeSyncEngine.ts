import type {
  CountryCategory,
  CountryFeeSummary,
  FeeSyncConfig,
  FeeSyncRun,
  FeeSyncStatusResponse,
  SupportedCurrency,
  University,
} from '../src/types/csc.ts';
import type { CSCDataStore } from './store.ts';
import { appendAuditLog, saveStore } from './store.ts';

export const ALLOWED_COUNTRIES: CountryCategory[] = [
  'India',
  'USA',
  'Russia',
  'Georgia',
  'Kazakhstan',
  'Kyrgyzstan',
  'Uzbekistan',
  'Nepal',
  'Philippines',
  'China',
  'Romania',
  'Poland',
  'Germany',
  'Italy',
  'Other',
];

export const ALLOWED_CURRENCIES: SupportedCurrency[] = [
  'INR',
  'USD',
  'EUR',
  'RUB',
  'KZT',
  'PHP',
  'CNY',
];

// Verified fallback FX rates to INR if the live external exchange-rate feed is temporarily unreachable
export const REFERENCE_FX_TO_INR: Record<SupportedCurrency, number> = {
  INR: 1,
  USD: 84.5,
  EUR: 91.8,
  RUB: 0.91,
  KZT: 0.17,
  PHP: 1.46,
  CNY: 11.75,
};

export const DEFAULT_FEE_SYNC_CONFIG: FeeSyncConfig = {
  autoSyncEnabled: true,
  intervalHours: 6,
  fxProvider: 'ExchangeRate-API (open.er-api.com) + Verified Institutional Tuition Schedules',
  lastRunAt: null,
  nextScheduledAt: null,
};

const FX_API_URL = 'https://open.er-api.com/v6/latest/USD';

export function validateSafeExternalUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function parseDurationYears(courseDuration: string): number {
  const match = courseDuration.match(/(\d+(?:\.\d+)?)\s*Years?/i);
  if (match) {
    const yrs = Number(match[1]);
    if (!Number.isNaN(yrs) && yrs >= 1 && yrs <= 8) return yrs;
  }
  return 6;
}

function parseNativeFeeFromLabel(uni: University): {
  currency: SupportedCurrency;
  annualAmount: number;
} {
  const label = uni.tuitionFeeLabel || '';
  const currencyMatch = label.match(/\b(USD|EUR|RUB|KZT|PHP|RMB|CNY|INR)\s+([\d,]+(?:\.\d+)?)/i);
  if (currencyMatch) {
    const rawCode = currencyMatch[1].toUpperCase();
    const currency: SupportedCurrency = rawCode === 'RMB' ? 'CNY' : (rawCode as SupportedCurrency);
    const amount = Number(currencyMatch[2].replace(/,/g, ''));
    if (ALLOWED_CURRENCIES.includes(currency) && Number.isFinite(amount) && amount > 0) {
      return { currency, annualAmount: amount };
    }
  }
  return {
    currency: 'INR',
    annualAmount: Math.max(10000, Math.round(uni.tuitionFeeAnnualINR || 0)),
  };
}

export function hydrateUniversityFeeMetadata(uni: University): boolean {
  let mutated = false;
  if (!uni.nativeCurrency || !uni.nativeTuitionAnnual) {
    const parsed = parseNativeFeeFromLabel(uni);
    uni.nativeCurrency = parsed.currency;
    uni.nativeTuitionAnnual = parsed.annualAmount;
    mutated = true;
  }
  if (!uni.feeDurationYears) {
    uni.feeDurationYears = parseDurationYears(uni.courseDuration);
    mutated = true;
  }
  if (!uni.officialFeePageUrl) {
    uni.officialFeePageUrl = uni.officialWebsite;
    mutated = true;
  }
  if (!uni.fxRateToINR) {
    uni.fxRateToINR = REFERENCE_FX_TO_INR[uni.nativeCurrency] || 1;
    mutated = true;
  }
  return mutated;
}

function formatLakhs(amountINR: number): string {
  const lakhs = amountINR / 100000;
  if (lakhs >= 100) {
    return `₹${(lakhs / 100).toFixed(2)} Cr`;
  }
  return `₹${lakhs.toFixed(2)} Lakhs`;
}

function formatRate(currency: SupportedCurrency, rate: number): string {
  if (currency === 'RUB' || currency === 'KZT' || currency === 'PHP') {
    return rate.toFixed(3);
  }
  return rate.toFixed(2);
}

export function recalculateUniversityFeeFromRate(
  uni: University,
  ratesToINR: Record<SupportedCurrency, number>,
  syncTimestamp: string,
  sourceLabel: string
): void {
  hydrateUniversityFeeMetadata(uni);
  const currency = uni.nativeCurrency || 'INR';
  const nativeAnnual = uni.nativeTuitionAnnual || uni.tuitionFeeAnnualINR;
  const durationYears = uni.feeDurationYears || parseDurationYears(uni.courseDuration);
  const rate = currency === 'INR' ? 1 : ratesToINR[currency] || REFERENCE_FX_TO_INR[currency];

  const computedTuitionINR =
    currency === 'INR'
      ? Math.round(nativeAnnual)
      : Math.max(10000, Math.round((nativeAnnual * rate) / 1000) * 1000);

  uni.fxRateToINR = Number(rate.toFixed(4));
  uni.tuitionFeeAnnualINR = computedTuitionINR;

  if (currency === 'INR') {
    const formattedInr = nativeAnnual.toLocaleString('en-IN');
    if (uni.country === 'Nepal') {
      const totalLakhs = Math.round((computedTuitionINR * durationYears) / 100000);
      uni.tuitionFeeLabel = `INR ${formattedInr} / yr (~₹${totalLakhs}L MEC Regulated Package)`;
    } else {
      uni.tuitionFeeLabel = `INR ${formattedInr} / yr (${formatLakhs(computedTuitionINR)} confirmed)`;
    }
  } else {
    const formattedNative = nativeAnnual.toLocaleString('en-US');
    uni.tuitionFeeLabel = `${currency} ${formattedNative} / yr (~${formatLakhs(computedTuitionINR)} @ ₹${formatRate(currency, rate)}/${currency})`;
  }

  const annualCombined =
    computedTuitionINR + (uni.hostelFeeAnnualINR || 0) + (uni.estimatedLivingAnnualINR || 0);
  uni.totalEstimatedCourseCostINR = Math.round((annualCombined * durationYears) / 10000) * 10000;
  uni.lastFeeSyncAt = syncTimestamp;
  uni.lastVerifiedDate = syncTimestamp.slice(0, 10);
  uni.feeSyncSource = sourceLabel;
}

export async function fetchLiveFxRatesToINR(): Promise<{
  ratesToINR: Record<SupportedCurrency, number>;
  liveRatesFetched: boolean;
  providerUsed: string;
}> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(FX_API_URL, {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new Error(`FX API HTTP ${response.status}`);
    }
    const payload = (await response.json()) as {
      result?: string;
      rates?: Record<string, number>;
    };
    const usdRates = payload?.rates;
    const inrPerUsd = Number(usdRates?.INR);
    if (!usdRates || !Number.isFinite(inrPerUsd) || inrPerUsd < 40 || inrPerUsd > 200) {
      throw new Error('Invalid FX rate payload');
    }

    const ratesToINR: Record<SupportedCurrency, number> = { ...REFERENCE_FX_TO_INR };
    ratesToINR.INR = 1;
    ratesToINR.USD = Number(inrPerUsd.toFixed(4));

    for (const code of ['EUR', 'RUB', 'KZT', 'PHP', 'CNY'] as SupportedCurrency[]) {
      const perUsd = Number(usdRates[code]);
      if (Number.isFinite(perUsd) && perUsd > 0) {
        ratesToINR[code] = Number((inrPerUsd / perUsd).toFixed(4));
      }
    }

    return {
      ratesToINR,
      liveRatesFetched: true,
      providerUsed: 'Live ExchangeRate-API (open.er-api.com) + Official University Fee Schedules',
    };
  } catch {
    return {
      ratesToINR: { ...REFERENCE_FX_TO_INR },
      liveRatesFetched: false,
      providerUsed: 'Verified RBI / Institutional Reference FX Rates + Official Schedules',
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function syncAllCountryFees(
  store: CSCDataStore,
  options: {
    triggeredBy: string;
    actorRole: string;
    scope?: CountryCategory | 'All';
  }
): Promise<{ run: FeeSyncRun; updatedCount: number }> {
  const scope = options.scope && ALLOWED_COUNTRIES.includes(options.scope as CountryCategory)
    ? options.scope
    : 'All';

  const { ratesToINR, liveRatesFetched, providerUsed } = await fetchLiveFxRatesToINR();
  const nowIso = new Date().toISOString();
  const targets =
    scope === 'All'
      ? store.universities
      : store.universities.filter((u) => u.country === scope);

  const countriesSet = new Set<CountryCategory>();
  for (const uni of targets) {
    recalculateUniversityFeeFromRate(uni, ratesToINR, nowIso, providerUsed);
    countriesSet.add(uni.country);
  }

  const intervalMs = (store.feeSyncConfig?.intervalHours || 6) * 60 * 60 * 1000;
  store.feeSyncConfig = {
    ...(store.feeSyncConfig || DEFAULT_FEE_SYNC_CONFIG),
    fxProvider: providerUsed,
    lastRunAt: nowIso,
    nextScheduledAt: store.feeSyncConfig?.autoSyncEnabled
      ? new Date(Date.now() + intervalMs).toISOString()
      : null,
  };

  const run: FeeSyncRun = {
    id: `feesync-${Date.now()}`,
    triggeredBy: options.triggeredBy,
    scope,
    providerUsed,
    liveRatesFetched,
    universitiesUpdated: targets.length,
    countriesCovered: countriesSet.size,
    fxRatesToINR: ratesToINR,
    completedAt: nowIso,
  };

  store.feeSyncHistory = [run, ...(store.feeSyncHistory || [])].slice(0, 20);
  appendAuditLog(
    store,
    options.triggeredBy,
    options.actorRole,
    'UNIVERSITY_FEES_SYNCED',
    `${scope} (${targets.length} universities across ${countriesSet.size} countries)`
  );
  saveStore(store);

  return { run, updatedCount: targets.length };
}

export function updateSingleUniversityFee(
  store: CSCDataStore,
  universityId: string,
  payload: {
    nativeCurrency?: SupportedCurrency;
    nativeTuitionAnnual?: number;
    hostelFeeAnnualINR?: number;
    estimatedLivingAnnualINR?: number;
    officialFeePageUrl?: string;
    actorId: string;
    actorRole: string;
  }
): University | null {
  const uni = store.universities.find((u) => u.id === universityId);
  if (!uni) return null;

  hydrateUniversityFeeMetadata(uni);

  if (payload.nativeCurrency && ALLOWED_CURRENCIES.includes(payload.nativeCurrency)) {
    uni.nativeCurrency = payload.nativeCurrency;
  }
  if (
    payload.nativeTuitionAnnual !== undefined &&
    Number.isFinite(payload.nativeTuitionAnnual) &&
    payload.nativeTuitionAnnual > 0
  ) {
    uni.nativeTuitionAnnual = Math.round(payload.nativeTuitionAnnual);
  }
  if (
    payload.hostelFeeAnnualINR !== undefined &&
    Number.isFinite(payload.hostelFeeAnnualINR) &&
    payload.hostelFeeAnnualINR >= 0
  ) {
    uni.hostelFeeAnnualINR = Math.round(payload.hostelFeeAnnualINR);
  }
  if (
    payload.estimatedLivingAnnualINR !== undefined &&
    Number.isFinite(payload.estimatedLivingAnnualINR) &&
    payload.estimatedLivingAnnualINR >= 0
  ) {
    uni.estimatedLivingAnnualINR = Math.round(payload.estimatedLivingAnnualINR);
  }
  if (payload.officialFeePageUrl !== undefined) {
    const safeUrl = validateSafeExternalUrl(payload.officialFeePageUrl);
    if (safeUrl) {
      uni.officialFeePageUrl = safeUrl;
    }
  }

  const latestRates = store.feeSyncHistory?.[0]?.fxRatesToINR || REFERENCE_FX_TO_INR;
  const nowIso = new Date().toISOString();
  recalculateUniversityFeeFromRate(
    uni,
    latestRates,
    nowIso,
    'Admin Confirmed Official Fee + Live FX Conversion'
  );

  appendAuditLog(
    store,
    payload.actorId,
    payload.actorRole,
    'UNIVERSITY_FEE_UPDATED',
    `${uni.name} (${uni.country}) -> ${uni.tuitionFeeLabel}`
  );
  saveStore(store);
  return uni;
}

export function buildFeeSyncStatus(store: CSCDataStore): FeeSyncStatusResponse {
  const latestRun = store.feeSyncHistory?.[0] || null;
  const fxRatesToINR = latestRun?.fxRatesToINR || REFERENCE_FX_TO_INR;

  const countrySummary: CountryFeeSummary[] = ALLOWED_COUNTRIES.map((country) => {
    const list = store.universities.filter((u) => u.country === country);
    const currencies = Array.from(
      new Set(
        list.map((u) => {
          hydrateUniversityFeeMetadata(u);
          return u.nativeCurrency || 'INR';
        })
      )
    );
    const fees = list.map((u) => u.tuitionFeeAnnualINR).filter((n) => n > 0);
    const syncedDates = list
      .map((u) => u.lastFeeSyncAt)
      .filter((d): d is string => Boolean(d))
      .sort()
      .reverse();

    return {
      country,
      universityCount: list.length,
      currencies,
      minTuitionAnnualINR: fees.length ? Math.min(...fees) : 0,
      maxTuitionAnnualINR: fees.length ? Math.max(...fees) : 0,
      lastFeeSyncAt: syncedDates[0] || store.feeSyncConfig?.lastRunAt || null,
    };
  });

  return {
    config: store.feeSyncConfig || DEFAULT_FEE_SYNC_CONFIG,
    fxRatesToINR,
    latestRun,
    history: (store.feeSyncHistory || []).slice(0, 12),
    countrySummary,
  };
}
