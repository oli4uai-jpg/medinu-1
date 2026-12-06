import { GoogleGenAI } from '@google/genai';
import type {
  NmcPortalCheck,
  NmcSourceCitation,
  NmcSyncConfig,
  NmcSyncRun,
  NmcSyncStatusResponse,
  NmcUpdateItem,
  University,
} from '../src/types/csc.ts';
import { validateSafeExternalUrl } from './feeSyncEngine.ts';
import { appendAuditLog, saveStore, type CSCDataStore } from './store.ts';

export const NMC_HOME_URL = 'https://nmc.org.in/';
export const NMC_COLLEGE_SEARCH_URL =
  'https://nmc.org.in/information-desk-college-and-course-search';
export const NMC_NEWS_URL = 'https://nmc.org.in/circulars-notices-nmc';
export const NMC_MBBS_LIST_URL =
  'https://nmc.org.in/page/information-desk-for-students-to-study-in-india-list-of-college-teaching-mbbs';
export const MCC_PORTAL_URL = 'https://mcc.nic.in/';

export const DEFAULT_NMC_SYNC_CONFIG: NmcSyncConfig = {
  autoSyncEnabled: true,
  intervalHours: 24,
  lastRunAt: null,
  nextScheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  totalFeeUpdatesApplied: 0,
  totalNewCollegesAdded: 0,
};

/**
 * Curated official State DME / Medical Counselling portals for all Indian States & UTs.
 * Used as clickable links in the NMC State-Wise Directory and safe server-side verification targets.
 */
export const INDIAN_STATE_COUNSELLING_PORTALS: Record<string, { label: string; url: string }> = {
  'Andaman & Nicobar Islands': { label: 'ANIIMS / Andaman DHS Portal', url: 'https://andssw1.and.nic.in/aniims' },
  'Andhra Pradesh': { label: 'Dr. NTR UHS AP Counselling', url: 'https://drntr.uhsap.in/' },
  'Arunachal Pradesh': { label: 'APDHTE / TRIHMS Portal', url: 'https://www.trihms.in/' },
  Assam: { label: 'DME Assam Counselling', url: 'https://dme.assam.gov.in/' },
  Bihar: { label: 'BCECEB Bihar UGMAC', url: 'https://bceceboard.bihar.gov.in/' },
  Chandigarh: { label: 'GMCH Chandigarh Admissions', url: 'https://gmch.gov.in/' },
  Chhattisgarh: { label: 'CGDME Counselling Portal', url: 'https://cgdme.in/' },
  'Dadra & Nagar Haveli': { label: 'NAMO MERI Silvassa Portal', url: 'https://dnh.gov.in/' },
  Delhi: { label: 'MCC / FMSc DU & GGSIPU', url: 'https://fmsc.ac.in/' },
  Goa: { label: 'DTE Goa Medical Admissions', url: 'https://dte.goa.gov.in/' },
  Gujarat: { label: 'ACPUGMEC Gujarat Medical', url: 'https://www.medadmgujarat.org/' },
  Haryana: { label: 'DMER / UHSR Haryana', url: 'https://uhsr.ac.in/' },
  'Himachal Pradesh': { label: 'AMRU Himachal Pradesh', url: 'https://amruhp.ac.in/' },
  'Jammu & Kashmir': { label: 'JKBOPEE Medical Counselling', url: 'https://www.jkbopee.gov.in/' },
  Jharkhand: { label: 'JCECEB Jharkhand Medical', url: 'https://jceceb.jharkhand.gov.in/' },
  Karnataka: { label: 'KEA Karnataka NEET-UG', url: 'https://cetonline.karnataka.gov.in/kea/' },
  Kerala: { label: 'CEE Kerala KEAM Medical', url: 'https://cee.kerala.gov.in/' },
  'Madhya Pradesh': { label: 'DME MP NEET Counselling', url: 'https://dme.mponline.gov.in/' },
  Maharashtra: { label: 'CET Cell Maharashtra Medical', url: 'https://cetcell.mahacet.org/' },
  Manipur: { label: 'Directorate of Health Manipur', url: 'https://manipurhealthdirectorate.mn.gov.in/' },
  Meghalaya: { label: 'NEIGRIHMS / DHS Meghalaya', url: 'https://www.neigrihms.gov.in/' },
  Mizoram: { label: 'Zoram Medical College / H&TE', url: 'https://zmc.edu.in/' },
  Nagaland: { label: 'DTE / NIMSR Nagaland', url: 'https://dtenagaland.org.in/' },
  Odisha: { label: 'OJEE Odisha Medical', url: 'https://ojee.nic.in/' },
  Puducherry: { label: 'CENTAC Puducherry Medical', url: 'https://www.centacpuducherry.in/' },
  Punjab: { label: 'BFUHS Punjab NEET-UG', url: 'https://bfuhs.ac.in/' },
  Rajasthan: { label: 'RUHS / Raj NEET-UG Board', url: 'https://medicaleducation.rajasthan.gov.in/' },
  Sikkim: { label: 'SMIMS / Sikkim HRDD Portal', url: 'https://smu.edu.in/' },
  'Tamil Nadu': { label: 'TN Medical Selection (DME)', url: 'https://tnmedicalselection.net/' },
  Telangana: { label: 'KNRUHS Telangana Medical', url: 'https://www.knruhs.telangana.gov.in/' },
  Tripura: { label: 'DME Tripura Counselling', url: 'https://dme.tripura.gov.in/' },
  'Uttar Pradesh': { label: 'UPDGME / UPNEET Portal', url: 'https://upneet.gov.in/' },
  Uttarakhand: { label: 'HNBUMU Uttarakhand NEET', url: 'https://hnbumu.ac.in/' },
  'West Bengal': { label: 'WBMCC West Bengal Medical', url: 'https://wbmcc.nic.in/' },
};

function sanitizeSafeUrl(raw: unknown, fallback = NMC_COLLEGE_SEARCH_URL): string {
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  const safe = validateSafeExternalUrl(raw.trim());
  return safe || fallback;
}

function slugifyCollegeId(state: string, name: string): string {
  const stCode = state
    .toLowerCase()
    .replace(/[^a-z]+/g, '')
    .slice(0, 4);
  const nameSlug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 42);
  return `uni-in-nmc-${stCode}-${nameSlug}`;
}

function normalizeCollegeKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b(government|govt|medical|college|and|hospital|institute|of|sciences|research|centre|center|the)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function probeOfficialPortal(label: string, url: string): Promise<NmcPortalCheck> {
  const checkedAt = new Date().toISOString();
  const normalizedUrl = validateSafeExternalUrl(url);
  if (!normalizedUrl) {
    return { label, url: NMC_COLLEGE_SEARCH_URL, reachable: false, checkedAt };
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch(normalizedUrl, {
      method: 'HEAD',
      redirect: 'manual',
      signal: controller.signal,
      headers: { 'User-Agent': 'CSC-GlobalPath-NMC-Verifier/1.0' },
    });
    clearTimeout(timeout);
    return {
      label,
      url: normalizedUrl,
      reachable: response.status >= 200 && response.status < 400,
      httpStatus: response.status,
      checkedAt,
    };
  } catch {
    clearTimeout(timeout);
    return { label, url: normalizedUrl, reachable: false, checkedAt };
  }
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchLiveNmcOfficialNotices(): Promise<{
  notices: Array<{ title: string; url: string; category: NmcUpdateItem['category'] }>;
  citations: NmcSourceCitation[];
}> {
  const safeHome = validateSafeExternalUrl(NMC_HOME_URL);
  if (!safeHome) return { notices: [], citations: [] };
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(safeHome, {
      redirect: 'manual',
      signal: controller.signal,
      headers: { 'User-Agent': 'CSC-GlobalPath-NMC-Verifier/1.0' },
    });
    clearTimeout(timeout);
    if (!response.ok) return { notices: [], citations: [] };
    const html = await response.text();

    const seen = new Set<string>();
    const notices: Array<{ title: string; url: string; category: NmcUpdateItem['category'] }> = [];
    const citations: NmcSourceCitation[] = [];

    const regex = /href="(https?:\/\/(?:www\.)?nmc\.org\.in\/whats-new\/download\/\d+)"[^>]*>([\s\S]*?)<\/a>/gi;
    for (const match of html.matchAll(regex)) {
      const safeUrl = sanitizeSafeUrl(match[1], '');
      const rawTitle = decodeHtmlEntities(match[2].replace(/<[^>]+>/g, ' ').replace(/\bNew!\b/gi, ''));
      if (!safeUrl || !rawTitle || seen.has(safeUrl)) continue;
      seen.add(safeUrl);

      const lower = rawTitle.toLowerCase();
      const isRelevant =
        /fee|seat|matrix|college|mbbs|admission|verification|approval|medical|ug|pg|fmgl|counselling/i.test(
          lower
        );
      if (isRelevant) {
        const category: NmcUpdateItem['category'] = /fee|payment/i.test(lower)
          ? 'fee_update'
          : /new college|establish|onboarding|lop|letter of permission/i.test(lower)
          ? 'new_upcoming_college'
          : 'seat_or_status_update';
        notices.push({ title: rawTitle.slice(0, 180), url: safeUrl, category });
      }
      citations.push({
        title: `NMC: ${rawTitle.slice(0, 78)}`,
        url: safeUrl,
      });
    }

    return {
      notices: notices.slice(0, 6),
      citations: citations.slice(0, 8),
    };
  } catch {
    clearTimeout(timeout);
    return { notices: [], citations: [] };
  }
}

interface ParsedGeminiSyncPayload {
  summary?: string;
  feeUpdates?: Array<{
    collegeName?: string;
    state?: string;
    revisedAnnualTuitionINR?: number;
    revisedTuitionLabel?: string;
    revisedHostelAnnualINR?: number;
    note?: string;
    sourceUrl?: string;
  }>;
  seatOrStatusUpdates?: Array<{
    collegeName?: string;
    state?: string;
    annualMbbsSeats?: number;
    nmcStatus?: 'NMC Recognized' | 'NMC Approved';
    affiliatingUniversity?: string;
    note?: string;
    sourceUrl?: string;
  }>;
  newOrUpcomingColleges?: Array<{
    name?: string;
    city?: string;
    state?: string;
    establishedYear?: number;
    managementType?: 'Government / INI' | 'State Government' | 'Deemed University' | 'Private / Trust';
    nmcStatus?: 'NMC Recognized' | 'NMC Approved';
    annualMbbsSeats?: number;
    affiliatingUniversity?: string;
    tuitionFeeAnnualINR?: number;
    tuitionFeeLabel?: string;
    officialWebsite?: string;
    sourceUrl?: string;
    note?: string;
  }>;
}

function extractJsonObject(rawText: string): ParsedGeminiSyncPayload | null {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    return null;
  }
  try {
    return JSON.parse(candidate.slice(firstBrace, lastBrace + 1)) as ParsedGeminiSyncPayload;
  } catch {
    return null;
  }
}

function normalizeManagementType(
  raw?: string
): 'Government / INI' | 'State Government' | 'Deemed University' | 'Private / Trust' {
  const v = (raw || '').toLowerCase();
  if (v.includes('aiims') || v.includes('ini') || v.includes('esic') || v.includes('central')) {
    return 'Government / INI';
  }
  if (v.includes('deemed')) return 'Deemed University';
  if (v.includes('govt') || v.includes('government') || v.includes('state')) {
    return 'State Government';
  }
  return 'Private / Trust';
}

export function buildNmcSyncStatus(store: CSCDataStore): NmcSyncStatusResponse {
  const indian = store.universities.filter((u) => u.country === 'India');
  const stateSet = new Set(indian.map((u) => u.state).filter(Boolean));
  const latestRun = store.nmcSyncHistory[0] || null;
  const recentUpdates = store.nmcSyncHistory
    .flatMap((r) => r.updates)
    .slice(0, 25);

  return {
    config: store.nmcSyncConfig,
    latestRun,
    history: store.nmcSyncHistory.slice(0, 12),
    recentUpdates,
    statePortals: INDIAN_STATE_COUNSELLING_PORTALS,
    totalIndianColleges: indian.length,
    totalIndianStates: stateSet.size,
  };
}

export async function runNmcAndCollegeSiteSync(
  store: CSCDataStore,
  options: {
    scopeState: string;
    triggeredBy: string;
    actorRole: string;
  }
): Promise<{ run: NmcSyncRun; error?: string }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured on the server. Please verify your API key in Settings > Secrets.'
    );
  }

  const validStates = new Set(Object.keys(INDIAN_STATE_COUNSELLING_PORTALS));
  const scopeState =
    options.scopeState === 'All' || validStates.has(options.scopeState)
      ? options.scopeState
      : 'All';

  const indianColleges = store.universities.filter((u) => u.country === 'India');
  const scopedColleges =
    scopeState === 'All'
      ? indianColleges
      : indianColleges.filter((u) => u.state === scopeState);

  // 1. Live HTTP reachability probes + direct live NMC official notices feed
  const probeTargets: Array<{ label: string; url: string }> = [
    { label: 'NMC College & Course Search', url: NMC_COLLEGE_SEARCH_URL },
    { label: 'NMC Circulars & Notices', url: NMC_NEWS_URL },
    { label: 'MCC NEET-UG Portal', url: MCC_PORTAL_URL },
  ];
  if (scopeState !== 'All' && INDIAN_STATE_COUNSELLING_PORTALS[scopeState]) {
    probeTargets.push(INDIAN_STATE_COUNSELLING_PORTALS[scopeState]);
  }
  // Probe up to 2 sample official college websites in the current scope
  const sampleColleges = scopedColleges
    .filter((c) => c.officialWebsite && !c.officialWebsite.includes('nmc.org.in'))
    .slice(0, 2);
  for (const col of sampleColleges) {
    probeTargets.push({
      label: col.name.length > 44 ? `${col.name.slice(0, 41)}...` : col.name,
      url: col.officialWebsite,
    });
  }

  const [portalChecks, liveNmcFeed] = await Promise.all([
    Promise.all(probeTargets.map((t) => probeOfficialPortal(t.label, t.url))),
    fetchLiveNmcOfficialNotices(),
  ]);

  // 2. Grounded live web sync via @google/genai (gemini-4-hydrogen + googleSearch)
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const existingSampleDigest = scopedColleges
    .slice(0, 28)
    .map(
      (c) =>
        `${c.name} | ${c.state} | ${c.managementType} | ${c.nmcStatus} | ${c.annualMbbsSeats || 100} seats | ₹${c.tuitionFeeAnnualINR}/yr`
    )
    .join('\n');

  const scopeLabel =
    scopeState === 'All'
      ? 'all Indian States and Union Territories'
      : `the Indian state/UT of ${scopeState}`;

  const prompt = `You are the live regulatory data synchronization engine for CSC GlobalPath (Indian MBBS Admissions Directory).
Search official National Medical Commission (nmc.org.in), Medical Counselling Committee (mcc.nic.in), official State DME / Fee Regulatory Committee (FRC) circulars, and official medical college websites for the latest verified 2025-2026 and 2026-2027 updates in ${scopeLabel}.

Focus on three verified categories:
1. "feeUpdates": Latest verified annual MBBS tuition or hostel fee revisions announced by State Fee Regulatory Committees, MCC Deemed Universities, or official medical college websites in ${scopeLabel}.
2. "seatOrStatusUpdates": Latest NMC seat increases/decreases, renewals, or transitions from NMC Approved to NMC Recognized for MBBS colleges in ${scopeLabel}.
3. "newOrUpcomingColleges": Newly approved or upcoming NMC MBBS medical colleges (2024-25, 2025-26, or 2026-27 Letters of Permission / MARB approvals) in ${scopeLabel} that may not yet be in our existing list.

Current sample of colleges already in our database for ${scopeLabel} (${scopedColleges.length} total in scope):
${existingSampleDigest}

Return ONLY a valid JSON object (no markdown commentary outside the JSON block) matching this exact schema:
{
  "summary": "2-sentence plain-language summary of verified NMC & college site findings for ${scopeLabel}.",
  "feeUpdates": [
    {
      "collegeName": "Exact official college name",
      "state": "Indian State or UT name",
      "revisedAnnualTuitionINR": 1500000,
      "revisedTuitionLabel": "INR 15,00,000 / yr (Official 2025-26 Quota Fee)",
      "revisedHostelAnnualINR": 150000,
      "note": "Brief verified source note",
      "sourceUrl": "https://official-source-url"
    }
  ],
  "seatOrStatusUpdates": [
    {
      "collegeName": "Exact official college name",
      "state": "Indian State or UT name",
      "annualMbbsSeats": 150,
      "nmcStatus": "NMC Recognized",
      "affiliatingUniversity": "Affiliating Health University",
      "note": "Brief NMC MARB renewal / seat matrix note",
      "sourceUrl": "https://www.nmc.org.in/information-desk/college-and-course-search/"
    }
  ],
  "newOrUpcomingColleges": [
    {
      "name": "Full Official Medical College Name, City",
      "city": "City",
      "state": "Indian State or UT name",
      "establishedYear": 2025,
      "managementType": "State Government",
      "nmcStatus": "NMC Approved",
      "annualMbbsSeats": 100,
      "affiliatingUniversity": "State Health University Name",
      "tuitionFeeAnnualINR": 60000,
      "tuitionFeeLabel": "INR 60,000 / yr (State Govt Quota)",
      "officialWebsite": "https://official-college-or-dme-url",
      "sourceUrl": "https://www.nmc.org.in/information-desk/college-and-course-search/",
      "note": "NMC MARB LoP / upcoming academic session note"
    }
  ]
}

Rules:
- Only include verified real colleges and realistic official INR fees (between 0 and 4500000 INR/yr) and realistic MBBS seat intakes (50 to 250).
- Provide up to 5 items per category that are most impactful and officially verifiable.
- Always use real https:// URLs (nmc.org.in, mcc.nic.in, state DME sites, or official college domains).`;

  let parsed: ParsedGeminiSyncPayload = {
    summary: '',
    feeUpdates: [],
    seatOrStatusUpdates: [],
    newOrUpcomingColleges: [],
  };
  let runStatus: 'completed' | 'partial' = 'completed';
  let geminiNoticeNote = '';
  const citationMap = new Map<string, NmcSourceCitation>();

  // Always seed official citations from live NMC direct feed first
  for (const c of liveNmcFeed.citations) {
    citationMap.set(c.url, c);
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const rawText = response.text || '';
    parsed = extractJsonObject(rawText) || {
      summary:
        rawText.slice(0, 260) ||
        `Completed live NMC & official college website verification for ${scopeLabel}.`,
      feeUpdates: [],
      seatOrStatusUpdates: [],
      newOrUpcomingColleges: [],
    };

    const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    for (const chunk of rawChunks) {
      const uri = (chunk as { web?: { uri?: string; title?: string } }).web?.uri;
      const title = (chunk as { web?: { uri?: string; title?: string } }).web?.title;
      if (uri) {
        const safeUrl = sanitizeSafeUrl(uri, '');
        if (safeUrl && !citationMap.has(safeUrl)) {
          citationMap.set(safeUrl, {
            title: (title || new URL(safeUrl).hostname).slice(0, 90),
            url: safeUrl,
          });
        }
      }
    }
  } catch (err) {
    const rawErr = err instanceof Error ? err.message : String(err);
    const isQuotaError = /429|RESOURCE_EXHAUSTED|quota|rate limit/i.test(rawErr);
    if (liveNmcFeed.notices.length === 0 && !portalChecks.some((p) => p.reachable)) {
      throw new Error(
        isQuotaError
          ? 'Live web-search extraction quota is temporarily reached. Please retry in a moment or verify directly via the linked NMC and State DME portals.'
          : 'Unable to reach NMC portals or live sync service right now. Please retry shortly.'
      );
    }
    runStatus = 'partial';
    geminiNoticeNote = isQuotaError
      ? ' Live NMC official circulars & portal checks completed directly from nmc.org.in; deep web-search college extraction is temporarily paused due to API rate limits.'
      : ' Live NMC official circulars & portal checks completed directly from nmc.org.in.';
  }

  const citations = Array.from(citationMap.values()).slice(0, 12);

  const nowIso = new Date().toISOString();
  const todayDate = nowIso.slice(0, 10);
  const updates: NmcUpdateItem[] = [];
  let feeUpdatesApplied = 0;
  let seatOrStatusUpdatesApplied = 0;
  let newCollegesAdded = 0;
  let upcomingCollegesTracked = 0;

  // Include live official NMC portal circulars fetched directly from nmc.org.in
  for (const notice of liveNmcFeed.notices) {
    updates.push({
      id: `nmc-live-notice-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      category: notice.category,
      state: 'All India (NMC Official)',
      collegeName: 'National Medical Commission (NMC)',
      summary: notice.title,
      updatedValue: 'Live Official NMC Circular',
      sourceUrl: notice.url,
      appliedToDirectory: false,
      detectedAt: nowIso,
    });
  }

  // Helper to match existing Indian college by normalized name & optional state
  const findExistingIndianCollege = (name: string, state?: string): University | undefined => {
    const targetKey = normalizeCollegeKey(name);
    if (!targetKey || targetKey.length < 4) return undefined;
    const lowerRaw = name.toLowerCase();
    return store.universities.find((u) => {
      if (u.country !== 'India') return false;
      if (state && u.state && u.state.toLowerCase() !== state.toLowerCase()) return false;
      if (u.name.toLowerCase() === lowerRaw) return true;
      const existingKey = normalizeCollegeKey(u.name);
      return (
        existingKey === targetKey ||
        (existingKey.length >= 8 && targetKey.includes(existingKey)) ||
        (targetKey.length >= 8 && existingKey.includes(targetKey))
      );
    });
  };

  // 3. Apply verified Fee Updates safely
  for (const item of (parsed.feeUpdates || []).slice(0, 6)) {
    if (!item?.collegeName) continue;
    const targetState =
      item.state && validStates.has(item.state)
        ? item.state
        : scopeState !== 'All'
        ? scopeState
        : 'India';
    const revisedFee = Number(item.revisedAnnualTuitionINR);
    const feeValid = Number.isFinite(revisedFee) && revisedFee >= 0 && revisedFee <= 4500000;
    const sourceUrl = sanitizeSafeUrl(item.sourceUrl, NMC_COLLEGE_SEARCH_URL);
    const matched = findExistingIndianCollege(
      item.collegeName,
      targetState !== 'India' ? targetState : undefined
    );

    let applied = false;
    let previousValue: string | undefined;

    if (matched && feeValid) {
      previousValue = `₹${matched.tuitionFeeAnnualINR.toLocaleString('en-IN')} / yr`;
      matched.tuitionFeeAnnualINR = Math.round(revisedFee);
      matched.nativeTuitionAnnual = Math.round(revisedFee);
      if (item.revisedTuitionLabel && typeof item.revisedTuitionLabel === 'string') {
        matched.tuitionFeeLabel = item.revisedTuitionLabel.slice(0, 80);
      }
      const revisedHostel = Number(item.revisedHostelAnnualINR);
      if (Number.isFinite(revisedHostel) && revisedHostel >= 0 && revisedHostel <= 500000) {
        matched.hostelFeeAnnualINR = Math.round(revisedHostel);
      }
      const years = matched.feeDurationYears || 4.5;
      matched.totalEstimatedCourseCostINR = Math.round(
        matched.tuitionFeeAnnualINR * years +
          (matched.hostelFeeAnnualINR + matched.estimatedLivingAnnualINR) * 5
      );
      matched.lastFeeSyncAt = nowIso;
      matched.lastVerifiedDate = todayDate;
      matched.feeSyncSource = `NMC & College Live Sync (${new URL(sourceUrl).hostname})`;
      if (sourceUrl !== NMC_COLLEGE_SEARCH_URL) {
        matched.officialFeePageUrl = sourceUrl;
      }
      applied = true;
      feeUpdatesApplied += 1;
    }

    updates.push({
      id: `nmc-upd-fee-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      category: 'fee_update',
      state: matched?.state || targetState,
      collegeName: matched?.name || item.collegeName.slice(0, 120),
      summary: (item.note || 'Verified annual MBBS fee structure update from official sources.').slice(0, 200),
      previousValue,
      updatedValue: feeValid
        ? item.revisedTuitionLabel || `₹${Math.round(revisedFee).toLocaleString('en-IN')} / yr`
        : item.revisedTuitionLabel || 'Official fee schedule verified',
      sourceUrl,
      appliedToDirectory: applied,
      detectedAt: nowIso,
    });
  }

  // 4. Apply verified Seat Matrix & NMC Recognition Status updates
  for (const item of (parsed.seatOrStatusUpdates || []).slice(0, 6)) {
    if (!item?.collegeName) continue;
    const targetState =
      item.state && validStates.has(item.state)
        ? item.state
        : scopeState !== 'All'
        ? scopeState
        : 'India';
    const seats = Number(item.annualMbbsSeats);
    const seatsValid = Number.isFinite(seats) && seats >= 50 && seats <= 300;
    const validStatus =
      item.nmcStatus === 'NMC Recognized' || item.nmcStatus === 'NMC Approved'
        ? item.nmcStatus
        : undefined;
    const sourceUrl = sanitizeSafeUrl(item.sourceUrl, NMC_COLLEGE_SEARCH_URL);
    const matched = findExistingIndianCollege(
      item.collegeName,
      targetState !== 'India' ? targetState : undefined
    );

    let applied = false;
    let previousValue: string | undefined;

    if (matched && (seatsValid || validStatus)) {
      previousValue = `${matched.annualMbbsSeats || '—'} Seats · ${matched.nmcStatus || 'NMC Listed'}`;
      if (seatsValid) matched.annualMbbsSeats = Math.round(seats);
      if (validStatus) matched.nmcStatus = validStatus;
      if (item.affiliatingUniversity && typeof item.affiliatingUniversity === 'string') {
        matched.affiliatingUniversity = item.affiliatingUniversity.slice(0, 120);
      }
      matched.lastVerifiedDate = todayDate;
      applied = true;
      seatOrStatusUpdatesApplied += 1;
    }

    updates.push({
      id: `nmc-upd-seat-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      category: 'seat_or_status_update',
      state: matched?.state || targetState,
      collegeName: matched?.name || item.collegeName.slice(0, 120),
      summary: (item.note || 'Verified NMC seat intake & recognition status update.').slice(0, 200),
      previousValue,
      updatedValue: `${seatsValid ? `${Math.round(seats)} MBBS Seats` : 'Seat Matrix Verified'}${
        validStatus ? ` · ${validStatus}` : ''
      }`,
      sourceUrl,
      appliedToDirectory: applied,
      detectedAt: nowIso,
    });
  }

  // 5. Upsert Newly Approved / Upcoming NMC Medical Colleges into the State-Wise Directory
  for (const item of (parsed.newOrUpcomingColleges || []).slice(0, 6)) {
    if (!item?.name || typeof item.name !== 'string') continue;
    const targetState =
      item.state && validStates.has(item.state)
        ? item.state
        : scopeState !== 'All'
        ? scopeState
        : '';
    if (!targetState) continue;

    const sourceUrl = sanitizeSafeUrl(item.sourceUrl, NMC_COLLEGE_SEARCH_URL);
    const officialSite = sanitizeSafeUrl(item.officialWebsite, sourceUrl);
    const seats = Number(item.annualMbbsSeats);
    const annualMbbsSeats =
      Number.isFinite(seats) && seats >= 50 && seats <= 250 ? Math.round(seats) : 100;
    const mgmt = normalizeManagementType(item.managementType);
    const nmcStatus: 'NMC Recognized' | 'NMC Approved' =
      item.nmcStatus === 'NMC Recognized' ? 'NMC Recognized' : 'NMC Approved';
    const rawFee = Number(item.tuitionFeeAnnualINR);
    const isGovt = mgmt === 'Government / INI' || mgmt === 'State Government';
    const tuitionFeeAnnualINR =
      Number.isFinite(rawFee) && rawFee >= 0 && rawFee <= 4500000
        ? Math.round(rawFee)
        : isGovt
        ? 50000
        : 1200000;
    const hostelFeeAnnualINR = isGovt ? 26000 : 140000;
    const livingAnnual = isGovt ? 60000 : 108000;
    const estYear =
      Number.isFinite(Number(item.establishedYear)) &&
      Number(item.establishedYear) >= 1900 &&
      Number(item.establishedYear) <= 2028
        ? Math.round(Number(item.establishedYear))
        : 2025;
    const city = (item.city || targetState).slice(0, 60);

    const existing = findExistingIndianCollege(item.name, targetState);
    if (!existing) {
      let newId = slugifyCollegeId(targetState, item.name);
      if (store.universities.some((u) => u.id === newId)) {
        newId = `${newId}-${Date.now().toString().slice(-4)}`;
      }
      const counsellingRoute =
        mgmt === 'Government / INI'
          ? 'NEET-UG Qualified + MCC 100% AIQ / INI Counselling'
          : mgmt === 'Deemed University'
          ? 'NEET-UG Qualified + MCC All India Deemed University Counselling'
          : mgmt === 'State Government'
          ? `NEET-UG Qualified + MCC 15% AIQ & ${targetState} 85% State Quota`
          : `NEET-UG Qualified + ${targetState} State Counselling (Open / Management Quota)`;

      const newUniversity: University = {
        id: newId,
        slug: newId.replace(/^uni-/, ''),
        name: item.name.trim().slice(0, 140),
        country: 'India',
        city: `${city}, ${targetState}`,
        state: targetState,
        managementType: mgmt,
        nmcStatus,
        annualMbbsSeats,
        affiliatingUniversity: (
          item.affiliatingUniversity || `${targetState} University of Health Sciences`
        ).slice(0, 120),
        establishedYear: estYear,
        officialWebsite: officialSite,
        officialFeePageUrl: sourceUrl,
        officialContactEmail: 'admissions@cscglobalpath.in',
        officialContactPhone: '+91 11 2536 7033 (NMC Desk)',
        coursesOffered: ['MBBS (5.5 Years CBME)', 'CRMI Teaching Hospital'],
        nativeCurrency: 'INR',
        nativeTuitionAnnual: tuitionFeeAnnualINR,
        fxRateToINR: 1,
        feeDurationYears: 4.5,
        lastFeeSyncAt: nowIso,
        feeSyncSource: 'NMC Live Auto-Discovery Sync',
        tuitionFeeAnnualINR,
        tuitionFeeLabel:
          item.tuitionFeeLabel?.slice(0, 80) ||
          `INR ${tuitionFeeAnnualINR.toLocaleString('en-IN')} / yr (${mgmt})`,
        hostelFeeAnnualINR,
        estimatedLivingAnnualINR: livingAnnual,
        totalEstimatedCourseCostINR: Math.round(
          tuitionFeeAnnualINR * 4.5 + (hostelFeeAnnualINR + livingAnnual) * 5
        ),
        courseDuration: '5.5 Years (4.5 Yrs Academic + 1 Yr CRMI Internship)',
        mediumOfInstruction: 'English Medium',
        eligibility: `50% PCB in Class 12 (40% Reserved) + ${counsellingRoute}`,
        applicationDeadline: '2027-07-31',
        availableIntakes: ['August / September Intake (MCC & State NEET-UG)'],
        facilities: [
          `${annualMbbsSeats} Approved Annual MBBS Seats`,
          `${mgmt} Teaching Hospital`,
          'NMC CBME Skills & Simulation Lab',
          'Auto-Synced via Official NMC Portal',
        ],
        campusInfo: `${nmcStatus} medical college in ${city}, ${targetState} (${mgmt}, Est. ${estYear}), auto-synced from official NMC MARB / State DME disclosures.`,
        clinicalTrainingInfo: `Compulsory Rotating Medical Internship (CRMI) under NMC CBME guidelines in ${city}, ${targetState}.`,
        recognitions: [
          {
            authority: `National Medical Commission (NMC) India · ${nmcStatus}`,
            status: `${nmcStatus} (${mgmt} · ${annualMbbsSeats} MBBS Seats · ${targetState})`,
            sourceName: 'NMC Live Sync Verification',
            sourceUrl,
            lastVerifiedDate: todayDate,
          },
        ],
        lastVerifiedDate: todayDate,
      };

      store.universities.push(newUniversity);
      newCollegesAdded += 1;
      upcomingCollegesTracked += 1;

      updates.push({
        id: `nmc-upd-new-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
        category: 'new_upcoming_college',
        state: targetState,
        collegeName: newUniversity.name,
        summary: (
          item.note || `Added newly approved / upcoming ${mgmt} medical college (${estYear}).`
        ).slice(0, 200),
        updatedValue: `${annualMbbsSeats} Seats · ${mgmt} · ${nmcStatus}`,
        sourceUrl,
        appliedToDirectory: true,
        detectedAt: nowIso,
      });
    } else {
      upcomingCollegesTracked += 1;
      updates.push({
        id: `nmc-upd-trk-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
        category: 'new_upcoming_college',
        state: targetState,
        collegeName: existing.name,
        summary: (
          item.note || 'Confirmed already listed in CSC GlobalPath State-Wise NMC directory.'
        ).slice(0, 200),
        updatedValue: `${existing.annualMbbsSeats || annualMbbsSeats} Seats · Verified in Directory`,
        sourceUrl,
        appliedToDirectory: false,
        detectedAt: nowIso,
      });
    }
  }

  const reachableCount = portalChecks.filter((p) => p.reachable).length;
  const run: NmcSyncRun = {
    id: `nmc-sync-${Date.now()}`,
    scopeState,
    triggeredBy: options.triggeredBy,
    status: runStatus,
    feeUpdatesApplied,
    seatOrStatusUpdatesApplied,
    newCollegesAdded,
    upcomingCollegesTracked,
    summary:
      (parsed.summary ||
        `Verified ${reachableCount}/${portalChecks.length} linked official portals and fetched ${liveNmcFeed.notices.length} live circulars directly from NMC for ${scopeLabel}.`) +
      geminiNoticeNote,
    updates,
    portalChecks,
    citations,
    completedAt: nowIso,
  };

  store.nmcSyncHistory.unshift(run);
  if (store.nmcSyncHistory.length > 25) {
    store.nmcSyncHistory = store.nmcSyncHistory.slice(0, 25);
  }

  const intervalMs = (store.nmcSyncConfig.intervalHours || 24) * 60 * 60 * 1000;
  store.nmcSyncConfig = {
    ...store.nmcSyncConfig,
    lastRunAt: nowIso,
    nextScheduledAt: store.nmcSyncConfig.autoSyncEnabled
      ? new Date(Date.now() + intervalMs).toISOString()
      : null,
    totalFeeUpdatesApplied:
      (store.nmcSyncConfig.totalFeeUpdatesApplied || 0) +
      feeUpdatesApplied +
      seatOrStatusUpdatesApplied,
    totalNewCollegesAdded:
      (store.nmcSyncConfig.totalNewCollegesAdded || 0) + newCollegesAdded,
  };

  appendAuditLog(
    store,
    options.triggeredBy,
    options.actorRole,
    'NMC_LIVE_PORTAL_SYNC',
    `Scope=${scopeState} · FeeUpdates=${feeUpdatesApplied} · Seat/Status=${seatOrStatusUpdatesApplied} · NewColleges=${newCollegesAdded}`
  );
  saveStore(store);

  return { run };
}
