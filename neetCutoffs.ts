import type {
  CountryCategory,
  NeetAllotmentMatch,
  NeetCategory,
  NeetCounsellingScope,
  NeetPgAllotmentMatch,
  NeetPgCounsellingScope,
} from '../src/types/csc.ts';

interface ReferenceSeatBand {
  id: string;
  institutionName: string;
  location: string;
  state: string;
  country: CountryCategory;
  pathway: 'India-Govt' | 'India-Deemed';
  quotaLabel: string;
  confirmedTuitionAnnualINR: number;
  estimatedHostelLivingAnnualINR: number;
  // Base General category closing score & AIR
  genScoreMin: number;
  genScoreMax: number;
  genAirMax: number;
  regulatoryNote: string;
  linkedUniversityId?: string;
}

const REFERENCE_INDIA_SEATS: ReferenceSeatBand[] = [
  {
    id: 'seat-aiims-delhi',
    institutionName: 'AIIMS New Delhi',
    location: 'New Delhi',
    state: 'Delhi NCR',
    country: 'India',
    pathway: 'India-Govt',
    quotaLabel: 'MCC 100% Central Institute',
    confirmedTuitionAnnualINR: 6800,
    estimatedHostelLivingAnnualINR: 54000,
    genScoreMin: 705,
    genScoreMax: 720,
    genAirMax: 65,
    regulatoryNote: 'NMC Recognized · Central Autonomous Institute (MCC)',
  },
  {
    id: 'seat-mamc-delhi',
    institutionName: 'Maulana Azad Medical College (MAMC)',
    location: 'New Delhi',
    state: 'Delhi NCR',
    country: 'India',
    pathway: 'India-Govt',
    quotaLabel: 'MCC AIQ 15% / DU 85%',
    confirmedTuitionAnnualINR: 15000,
    estimatedHostelLivingAnnualINR: 60000,
    genScoreMin: 685,
    genScoreMax: 704,
    genAirMax: 1450,
    regulatoryNote: 'NMC Recognized · Delhi University Counselling',
  },
  {
    id: 'seat-kgmu-lucknow',
    institutionName: "King George's Medical University (KGMU)",
    location: 'Lucknow',
    state: 'Uttar Pradesh',
    country: 'India',
    pathway: 'India-Govt',
    quotaLabel: 'AIQ 15% / UP State 85%',
    confirmedTuitionAnnualINR: 54900,
    estimatedHostelLivingAnnualINR: 72000,
    genScoreMin: 668,
    genScoreMax: 688,
    genAirMax: 4200,
    regulatoryNote: 'NMC Recognized · UPDGME / MCC Counselling',
  },
  {
    id: 'seat-bmc-bengaluru',
    institutionName: 'Bangalore Medical College & Research Institute (BMCRI)',
    location: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    pathway: 'India-Govt',
    quotaLabel: 'AIQ 15% / KEA 85%',
    confirmedTuitionAnnualINR: 65100,
    estimatedHostelLivingAnnualINR: 85000,
    genScoreMin: 660,
    genScoreMax: 682,
    genAirMax: 6200,
    regulatoryNote: 'NMC Recognized · KEA / MCC Counselling',
  },
  {
    id: 'seat-grant-mumbai',
    institutionName: 'Grant Government Medical College & JJ Hospital',
    location: 'Mumbai',
    state: 'Maharashtra',
    country: 'India',
    pathway: 'India-Govt',
    quotaLabel: 'AIQ 15% / CET Cell 85%',
    confirmedTuitionAnnualINR: 138000,
    estimatedHostelLivingAnnualINR: 95000,
    genScoreMin: 655,
    genScoreMax: 678,
    genAirMax: 8500,
    regulatoryNote: 'NMC Recognized · Maharashtra CET Cell / MCC',
  },
  {
    id: 'seat-osmania-hyd',
    institutionName: 'Osmania Medical College',
    location: 'Hyderabad',
    state: 'Telangana',
    country: 'India',
    pathway: 'India-Govt',
    quotaLabel: 'AIQ 15% / KNRUHS 85%',
    confirmedTuitionAnnualINR: 60000,
    estimatedHostelLivingAnnualINR: 78000,
    genScoreMin: 642,
    genScoreMax: 668,
    genAirMax: 14500,
    regulatoryNote: 'NMC Recognized · KNRUHS Telangana / MCC',
  },
  {
    id: 'seat-gmc-nagpur',
    institutionName: 'Government Medical College (GMC), Nagpur',
    location: 'Nagpur',
    state: 'Maharashtra',
    country: 'India',
    pathway: 'India-Govt',
    quotaLabel: 'AIQ 15% / State 85%',
    confirmedTuitionAnnualINR: 138000,
    estimatedHostelLivingAnnualINR: 75000,
    genScoreMin: 634,
    genScoreMax: 658,
    genAirMax: 19500,
    regulatoryNote: 'NMC Recognized · State Merit Quota',
  },
  {
    id: 'seat-state-gmc-tier2',
    institutionName: 'State Government Medical Colleges (District / Newly Upgraded GMCs)',
    location: 'State Domicile Centres',
    state: 'State-Specific',
    country: 'India',
    pathway: 'India-Govt',
    quotaLabel: 'AIQ 15% / State Quota 85% (Stray & Mop-Up)',
    confirmedTuitionAnnualINR: 85000,
    estimatedHostelLivingAnnualINR: 68000,
    genScoreMin: 608,
    genScoreMax: 635,
    genAirMax: 29000,
    regulatoryNote: 'NMC Permitted / Recognized State GMCs',
  },
  {
    id: 'seat-kmc-manipal',
    institutionName: 'Kasturba Medical College (KMC), Manipal',
    location: 'Manipal, Karnataka',
    state: 'Karnataka',
    country: 'India',
    pathway: 'India-Deemed',
    quotaLabel: 'MCC Deemed University Open Quota',
    confirmedTuitionAnnualINR: 1770000,
    estimatedHostelLivingAnnualINR: 265000,
    genScoreMin: 565,
    genScoreMax: 615,
    genAirMax: 68000,
    regulatoryNote: 'NMC Recognized · MCC Deemed Counselling',
    linkedUniversityId: 'uni-kmc-manipal-india',
  },
  {
    id: 'seat-jss-mysuru',
    institutionName: 'JSS Medical College, Mysuru',
    location: 'Mysuru, Karnataka',
    state: 'Karnataka',
    country: 'India',
    pathway: 'India-Deemed',
    quotaLabel: 'MCC Deemed University Open Quota',
    confirmedTuitionAnnualINR: 1850000,
    estimatedHostelLivingAnnualINR: 240000,
    genScoreMin: 505,
    genScoreMax: 565,
    genAirMax: 145000,
    regulatoryNote: 'NMC Recognized · MCC Deemed Counselling',
  },
  {
    id: 'seat-kims-bbsr',
    institutionName: 'Kalinga Institute of Medical Sciences (KIMS)',
    location: 'Bhubaneswar, Odisha',
    state: 'Other',
    country: 'India',
    pathway: 'India-Deemed',
    quotaLabel: 'MCC Deemed University Open Quota',
    confirmedTuitionAnnualINR: 1850000,
    estimatedHostelLivingAnnualINR: 215000,
    genScoreMin: 465,
    genScoreMax: 525,
    genAirMax: 215000,
    regulatoryNote: 'NMC Recognized · MCC Deemed Counselling',
  },
  {
    id: 'seat-ims-bhu',
    institutionName: 'Institute of Medical Sciences (IMS-BHU)',
    location: 'Varanasi',
    state: 'Uttar Pradesh',
    country: 'India',
    pathway: 'India-Govt',
    quotaLabel: 'MCC 100% Central University',
    confirmedTuitionAnnualINR: 29800,
    estimatedHostelLivingAnnualINR: 62000,
    genScoreMin: 682,
    genScoreMax: 702,
    genAirMax: 1850,
    regulatoryNote: 'NMC Recognized · Central University Open Merit (MCC)',
  },
  {
    id: 'seat-mmc-chennai',
    institutionName: 'Madras Medical College (MMC)',
    location: 'Chennai',
    state: 'Tamil Nadu',
    country: 'India',
    pathway: 'India-Govt',
    quotaLabel: 'AIQ 15% / TN Selection 85%',
    confirmedTuitionAnnualINR: 18500,
    estimatedHostelLivingAnnualINR: 64000,
    genScoreMin: 662,
    genScoreMax: 686,
    genAirMax: 5400,
    regulatoryNote: 'NMC Recognized · TN DME / MCC Counselling',
  },
  {
    id: 'seat-kem-mumbai',
    institutionName: 'Seth GS Medical College & KEM Hospital',
    location: 'Mumbai',
    state: 'Maharashtra',
    country: 'India',
    pathway: 'India-Govt',
    quotaLabel: 'AIQ 15% / CET Cell 85%',
    confirmedTuitionAnnualINR: 138000,
    estimatedHostelLivingAnnualINR: 95000,
    genScoreMin: 672,
    genScoreMax: 695,
    genAirMax: 3200,
    regulatoryNote: 'NMC Recognized · Maharashtra CET Cell / MCC',
  },
  {
    id: 'seat-private-bcat',
    institutionName: 'Private Medical Colleges — Management / Deemed Round-3 Pool',
    location: 'Karnataka / Maharashtra / UP / TN',
    state: 'State-Specific',
    country: 'India',
    pathway: 'India-Deemed',
    quotaLabel: 'Management / Deemed Stray Vacancy',
    confirmedTuitionAnnualINR: 2150000,
    estimatedHostelLivingAnnualINR: 240000,
    genScoreMin: 265,
    genScoreMax: 465,
    genAirMax: 620000,
    regulatoryNote: 'NMC Permitted · Subject to State/MCC Management Fee Rules',
  },
  {
    id: 'seat-himsr-delhi',
    institutionName: 'Hamdard Institute of Medical Sciences & Research (HIMSR)',
    location: 'New Delhi',
    state: 'Delhi NCR',
    country: 'India',
    pathway: 'India-Deemed',
    quotaLabel: 'MCC Deemed University Open Quota',
    confirmedTuitionAnnualINR: 1600000,
    estimatedHostelLivingAnnualINR: 220000,
    genScoreMin: 550,
    genScoreMax: 605,
    genAirMax: 78000,
    regulatoryNote: 'NMC Recognized · MCC Deemed Counselling',
  },
];

export function estimateAirFromScore(score: number): number {
  const s = Math.max(0, Math.min(720, score));
  if (s >= 715) return Math.max(1, Math.round((720 - s) * 18 + 1));
  if (s >= 680) return Math.round(90 + (715 - s) * 145);
  if (s >= 640) return Math.round(5200 + (680 - s) * 650);
  if (s >= 600) return Math.round(31200 + (640 - s) * 1500);
  if (s >= 500) return Math.round(91200 + (600 - s) * 1950);
  if (s >= 350) return Math.round(286200 + (500 - s) * 2900);
  if (s >= 150) return Math.round(721200 + (350 - s) * 3200);
  return 1450000;
}

function getCategoryOffset(category: NeetCategory): { scoreDelta: number; rankMultiplier: number } {
  switch (category) {
    case 'OBC-NCL':
      return { scoreDelta: -10, rankMultiplier: 1.15 };
    case 'EWS':
      return { scoreDelta: -14, rankMultiplier: 1.22 };
    case 'SC':
      return { scoreDelta: -95, rankMultiplier: 3.4 };
    case 'ST':
      return { scoreDelta: -125, rankMultiplier: 4.6 };
    case 'PwD':
      return { scoreDelta: -210, rankMultiplier: 7.5 };
    default:
      return { scoreDelta: 0, rankMultiplier: 1.0 };
  }
}

export function predictNeetSeats(params: {
  score: number;
  air?: number;
  category: NeetCategory;
  domicileState: string;
  annualBudgetINR: number;
  scope: NeetCounsellingScope;
}) {
  const cleanScore = Math.max(0, Math.min(720, Math.round(params.score)));
  const computedAir =
    params.air && params.air > 0 ? Math.round(params.air) : estimateAirFromScore(cleanScore);
  const isReserved = params.category !== 'General' && params.category !== 'EWS';
  const qualifyingCutoff = isReserved ? 110 : 140;
  const isNmcQualified = cleanScore >= qualifyingCutoff;

  const qualifiedStatus = isNmcQualified
    ? `NEET Qualified (${params.category} indicative benchmark >= ${qualifyingCutoff}) — Eligible for Indian MCC AIQ, State Quota & Deemed MBBS counselling`
    : `Below Indicative NEET Benchmark (${qualifyingCutoff} for ${params.category}) — Verify official NTA scorecard cutoff before counselling`;

  const catOffset = getCategoryOffset(params.category);
  const matches: NeetAllotmentMatch[] = [];

  // Evaluate Indian Govt & Deemed/Private Medical Colleges only
  for (const seat of REFERENCE_INDIA_SEATS) {
    if (params.scope !== 'All' && seat.pathway !== params.scope) continue;
    if (params.annualBudgetINR > 0 && seat.confirmedTuitionAnnualINR > params.annualBudgetINR) continue;

    // State domicile adjustment applies only for Govt State Quota colleges
    const domicileBoost =
      seat.pathway === 'India-Govt' &&
      (seat.state === params.domicileState || seat.state === 'State-Specific')
        ? -12
        : 0;

    // Deemed universities typically have uniform Open MCC merit across categories
    const effectiveDelta =
      seat.pathway === 'India-Deemed'
        ? Math.round(catOffset.scoreDelta * 0.25)
        : catOffset.scoreDelta + domicileBoost;
    const effectiveAirMax =
      seat.pathway === 'India-Deemed'
        ? seat.genAirMax
        : Math.round(seat.genAirMax * catOffset.rankMultiplier * (domicileBoost < 0 ? 1.25 : 1));

    const adjScoreMin = Math.max(qualifyingCutoff, seat.genScoreMin + effectiveDelta);
    const adjScoreMax = Math.min(720, seat.genScoreMax + effectiveDelta);

    let likelihood: NeetAllotmentMatch['likelihood'] | null = null;
    if (cleanScore >= adjScoreMin + 12 || computedAir <= Math.round(effectiveAirMax * 0.78)) {
      likelihood = 'High Chance';
    } else if (cleanScore >= adjScoreMin - 15 || computedAir <= Math.round(effectiveAirMax * 1.15)) {
      likelihood = 'Borderline / Round 2-3';
    } else if (cleanScore >= adjScoreMin - 40 && isNmcQualified) {
      likelihood = 'Stretch / Mop-Up';
    }

    if (likelihood) {
      matches.push({
        id: seat.id,
        institutionName: seat.institutionName,
        location: seat.location,
        country: seat.country,
        pathway: seat.pathway,
        quotaLabel: seat.quotaLabel,
        confirmedTuitionAnnualINR: seat.confirmedTuitionAnnualINR,
        estimatedHostelLivingAnnualINR: seat.estimatedHostelLivingAnnualINR,
        closingScoreMin: adjScoreMin,
        closingScoreMax: adjScoreMax,
        closingAirMax: effectiveAirMax,
        likelihood,
        regulatoryNote: seat.regulatoryNote,
        linkedUniversityId: seat.linkedUniversityId,
      });
    }
  }

  // Sort: High Chance first, then Borderline, then Stretch; India Govt before Deemed
  const rankWeight = { 'High Chance': 0, 'Borderline / Round 2-3': 1, 'Stretch / Mop-Up': 2 };
  const pathWeight = { 'India-Govt': 0, 'India-Deemed': 1 };
  matches.sort((a, b) => {
    const lDiff = rankWeight[a.likelihood] - rankWeight[b.likelihood];
    if (lDiff !== 0) return lDiff;
    return pathWeight[a.pathway] - pathWeight[b.pathway];
  });

  return {
    inputScore: cleanScore,
    estimatedAir: computedAir,
    category: params.category,
    domicileState: params.domicileState,
    qualifiedStatus,
    summary: {
      highChanceCount: matches.filter((m) => m.likelihood === 'High Chance').length,
      borderlineCount: matches.filter((m) => m.likelihood === 'Borderline / Round 2-3').length,
      indiaGovtMatches: matches.filter((m) => m.pathway === 'India-Govt').length,
      indiaDeemedMatches: matches.filter((m) => m.pathway === 'India-Deemed').length,
      totalIndianMatches: matches.length,
    },
    matches,
    disclaimer:
      'Indicative Indian MBBS allotment prediction based on historical MCC AIQ, State Counselling, and Deemed University cutoffs. Final allotment and eligibility remain strictly with MCC, state authorities, NTA, and NMC.',
  };
}

// =========================================================================
// NEET-PG (MD / MS / DNB / OVERSEAS PG) SEAT ALLOTMENT PREDICTOR
// =========================================================================

interface ReferencePgSeatBand {
  id: string;
  institutionName: string;
  specialty: string;
  location: string;
  state: string;
  country: CountryCategory;
  pathway: 'India-PG-Govt' | 'India-DNB' | 'India-PG-Deemed' | 'Overseas-PG';
  quotaLabel: string;
  confirmedTuitionAnnualINR: number;
  estimatedLivingOrStipendNote: string;
  genScoreMin: number;
  genScoreMax: number;
  genRankMax: number;
  regulatoryNote: string;
  linkedUniversityId?: string;
}

const REFERENCE_PG_SEATS: ReferencePgSeatBand[] = [
  {
    id: 'pg-mamc-radio',
    institutionName: 'Maulana Azad Medical College (MAMC) / VMMC & Safdarjung',
    specialty: 'MD Radiodiagnosis',
    location: 'New Delhi',
    state: 'Delhi NCR',
    country: 'India',
    pathway: 'India-PG-Govt',
    quotaLabel: 'MCC AIQ 50% / DU-IPU State 50%',
    confirmedTuitionAnnualINR: 18500,
    estimatedLivingOrStipendNote: 'Govt Stipend: ~₹92,000–1,05,000/mo',
    genScoreMin: 660,
    genScoreMax: 745,
    genRankMax: 420,
    regulatoryNote: 'NMC Recognized PG · MCC AIQ 50%',
  },
  {
    id: 'pg-kem-med',
    institutionName: 'Seth GS Medical College & KEM Hospital',
    specialty: 'MD General Medicine',
    location: 'Mumbai',
    state: 'Maharashtra',
    country: 'India',
    pathway: 'India-PG-Govt',
    quotaLabel: 'MCC AIQ 50% / CET Cell 50%',
    confirmedTuitionAnnualINR: 142000,
    estimatedLivingOrStipendNote: 'Govt Stipend: ~₹84,000–92,000/mo',
    genScoreMin: 632,
    genScoreMax: 710,
    genRankMax: 1650,
    regulatoryNote: 'NMC Recognized PG · Maharashtra CET Cell / MCC',
  },
  {
    id: 'pg-grant-derm',
    institutionName: 'Grant Government Medical College & JJ Hospital',
    specialty: 'MD Dermatology (DVL)',
    location: 'Mumbai',
    state: 'Maharashtra',
    country: 'India',
    pathway: 'India-PG-Govt',
    quotaLabel: 'MCC AIQ 50% / State 50%',
    confirmedTuitionAnnualINR: 142000,
    estimatedLivingOrStipendNote: 'Govt Stipend: ~₹84,000/mo',
    genScoreMin: 625,
    genScoreMax: 695,
    genRankMax: 2100,
    regulatoryNote: 'NMC Recognized PG · State & AIQ Counselling',
  },
  {
    id: 'pg-mmc-paed',
    institutionName: 'Madras Medical College (MMC)',
    specialty: 'MD Paediatrics',
    location: 'Chennai',
    state: 'Tamil Nadu',
    country: 'India',
    pathway: 'India-PG-Govt',
    quotaLabel: 'MCC AIQ 50% / TN Selection 50%',
    confirmedTuitionAnnualINR: 55000,
    estimatedLivingOrStipendNote: 'Govt Stipend: ~₹52,000–60,000/mo',
    genScoreMin: 595,
    genScoreMax: 665,
    genRankMax: 4800,
    regulatoryNote: 'NMC Recognized PG · TN DME / MCC',
  },
  {
    id: 'pg-kgmu-surg',
    institutionName: "King George's Medical University (KGMU)",
    specialty: 'MS General Surgery',
    location: 'Lucknow',
    state: 'Uttar Pradesh',
    country: 'India',
    pathway: 'India-PG-Govt',
    quotaLabel: 'MCC AIQ 50% / UP State 50%',
    confirmedTuitionAnnualINR: 68000,
    estimatedLivingOrStipendNote: 'Govt Stipend: ~₹86,000–94,000/mo',
    genScoreMin: 565,
    genScoreMax: 640,
    genRankMax: 8500,
    regulatoryNote: 'NMC Recognized PG · UPDGME / MCC',
  },
  {
    id: 'pg-osmania-obg',
    institutionName: 'Osmania Medical College',
    specialty: 'MS Obstetrics & Gynaecology',
    location: 'Hyderabad',
    state: 'Telangana',
    country: 'India',
    pathway: 'India-PG-Govt',
    quotaLabel: 'MCC AIQ 50% / KNRUHS 50%',
    confirmedTuitionAnnualINR: 58000,
    estimatedLivingOrStipendNote: 'Govt Stipend: ~₹58,000–65,000/mo',
    genScoreMin: 552,
    genScoreMax: 625,
    genRankMax: 10200,
    regulatoryNote: 'NMC Recognized PG · KNRUHS / MCC',
  },
  {
    id: 'pg-bmcri-ortho',
    institutionName: 'Bangalore Medical College & Research Institute (BMCRI)',
    specialty: 'MS Orthopaedics',
    location: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    pathway: 'India-PG-Govt',
    quotaLabel: 'MCC AIQ 50% / KEA 50%',
    confirmedTuitionAnnualINR: 115000,
    estimatedLivingOrStipendNote: 'Govt Stipend: ~₹55,000–65,000/mo',
    genScoreMin: 545,
    genScoreMax: 620,
    genRankMax: 11500,
    regulatoryNote: 'NMC Recognized PG · KEA / MCC',
  },
  {
    id: 'pg-state-anaesth-ophth',
    institutionName: 'State Government Medical Colleges (MD Anaesthesiology / MS Ophthalmology)',
    specialty: 'MD Anaesthesiology',
    location: 'State Domicile Centres',
    state: 'State-Specific',
    country: 'India',
    pathway: 'India-PG-Govt',
    quotaLabel: 'MCC AIQ 50% / State PG 50% (Round 2–Stray)',
    confirmedTuitionAnnualINR: 95000,
    estimatedLivingOrStipendNote: 'Govt Stipend: ~₹55,000–85,000/mo',
    genScoreMin: 485,
    genScoreMax: 575,
    genRankMax: 24500,
    regulatoryNote: 'NMC Recognized State GMC PG Seats',
  },
  {
    id: 'pg-dnb-apollo-radio',
    institutionName: 'Apollo Hospitals (Chennai / Hyderabad)',
    specialty: 'MD Radiodiagnosis',
    location: 'Chennai & Hyderabad',
    state: 'Tamil Nadu',
    country: 'India',
    pathway: 'India-DNB',
    quotaLabel: 'MCC DNB All India Open',
    confirmedTuitionAnnualINR: 125000,
    estimatedLivingOrStipendNote: 'NBEMS Stipend: ~₹50,000–65,000/mo',
    genScoreMin: 585,
    genScoreMax: 660,
    genRankMax: 5400,
    regulatoryNote: 'NBEMS Accredited DNB · Equivalent to MD/MS (NMC)',
  },
  {
    id: 'pg-dnb-sgrh-med',
    institutionName: 'Sir Ganga Ram Hospital',
    specialty: 'MD General Medicine',
    location: 'New Delhi',
    state: 'Delhi NCR',
    country: 'India',
    pathway: 'India-DNB',
    quotaLabel: 'MCC DNB All India Open',
    confirmedTuitionAnnualINR: 125000,
    estimatedLivingOrStipendNote: 'NBEMS Stipend: ~₹75,000–88,000/mo',
    genScoreMin: 562,
    genScoreMax: 645,
    genRankMax: 8900,
    regulatoryNote: 'NBEMS Accredited DNB Teaching Hospital',
  },
  {
    id: 'pg-dnb-multispec-surg',
    institutionName: 'KIMS / Lilavati / Narayana Multi-Specialty Teaching Hospitals',
    specialty: 'MS General Surgery',
    location: 'Mumbai / Bengaluru / Hyderabad',
    state: 'State-Specific',
    country: 'India',
    pathway: 'India-DNB',
    quotaLabel: 'MCC DNB Round 1–3',
    confirmedTuitionAnnualINR: 125000,
    estimatedLivingOrStipendNote: 'NBEMS Stipend: ~₹52,000–68,000/mo',
    genScoreMin: 495,
    genScoreMax: 585,
    genRankMax: 22000,
    regulatoryNote: 'NBEMS Accredited DNB · Regulated ₹1.25L Fee Cap',
  },
  {
    id: 'pg-dnb-broad-pool',
    institutionName: 'NBEMS Accredited District & Corporate Hospitals (DNB Pool)',
    specialty: 'DNB Broad Specialties',
    location: 'Pan-India NBEMS Centres',
    state: 'State-Specific',
    country: 'India',
    pathway: 'India-DNB',
    quotaLabel: 'MCC DNB Round 2 / Mop-Up',
    confirmedTuitionAnnualINR: 125000,
    estimatedLivingOrStipendNote: 'NBEMS Stipend: ~₹45,000–65,000/mo',
    genScoreMin: 430,
    genScoreMax: 525,
    genRankMax: 42000,
    regulatoryNote: 'NBEMS Accredited DNB · NMC Equivalent',
  },
  {
    id: 'pg-deemed-kmc',
    institutionName: 'Kasturba Medical College (KMC), Manipal — PG',
    specialty: 'MD General Medicine',
    location: 'Manipal, Karnataka',
    state: 'Karnataka',
    country: 'India',
    pathway: 'India-PG-Deemed',
    quotaLabel: 'MCC Deemed PG Management Quota',
    confirmedTuitionAnnualINR: 2850000,
    estimatedLivingOrStipendNote: 'PG Stipend: ~₹45,000/mo',
    genScoreMin: 445,
    genScoreMax: 565,
    genRankMax: 34000,
    regulatoryNote: 'NMC Recognized · MCC Deemed PG Counselling',
    linkedUniversityId: 'uni-kmc-manipal-india',
  },
  {
    id: 'pg-deemed-jss',
    institutionName: 'JSS Medical College, Mysuru — PG Clinical Tracks',
    specialty: 'MS Orthopaedics',
    location: 'Mysuru, Karnataka',
    state: 'Karnataka',
    country: 'India',
    pathway: 'India-PG-Deemed',
    quotaLabel: 'MCC Deemed PG Management Quota',
    confirmedTuitionAnnualINR: 2750000,
    estimatedLivingOrStipendNote: 'PG Stipend: ~₹42,000/mo',
    genScoreMin: 395,
    genScoreMax: 520,
    genRankMax: 52000,
    regulatoryNote: 'NMC Recognized · MCC Deemed PG Counselling',
  },
  {
    id: 'pg-deemed-mopup',
    institutionName: 'Deemed & State Private PG Colleges — Clinical Round-3 Pool',
    specialty: 'MS Ophthalmology',
    location: 'Maharashtra / Karnataka / TN / UP',
    state: 'State-Specific',
    country: 'India',
    pathway: 'India-PG-Deemed',
    quotaLabel: 'Deemed / Private Stray Vacancy',
    confirmedTuitionAnnualINR: 3800000,
    estimatedLivingOrStipendNote: 'Check State Fee Regulatory Authority',
    genScoreMin: 285,
    genScoreMax: 440,
    genRankMax: 98000,
    regulatoryNote: 'NMC Permitted Clinical PG Seats',
  },
  {
    id: 'pg-overseas-germany',
    institutionName: 'Heidelberg / German Teaching Hospitals (Facharzt Residency)',
    specialty: 'DNB Broad Specialties',
    location: 'Baden-Württemberg & Pan-Germany',
    state: 'All India',
    country: 'Germany',
    pathway: 'Overseas-PG',
    quotaLabel: 'Approbation + Salaried Residency Track',
    confirmedTuitionAnnualINR: 150000,
    estimatedLivingOrStipendNote: 'Residency Salary: ~€5,000+/mo post-Approbation',
    genScoreMin: 275,
    genScoreMax: 800,
    genRankMax: 185000,
    regulatoryNote: 'NMC Recognised PG Qualification (Germany/EU) · B2/C1 German Req.',
    linkedUniversityId: 'uni-heidelberg-med',
  },
];

export function estimatePgRankFromScore(score: number): number {
  const s = Math.max(0, Math.min(800, score));
  if (s >= 720) return Math.max(1, Math.round((800 - s) * 2.5 + 1));
  if (s >= 650) return Math.round(200 + (720 - s) * 28);
  if (s >= 580) return Math.round(2160 + (650 - s) * 145);
  if (s >= 500) return Math.round(12310 + (580 - s) * 290);
  if (s >= 400) return Math.round(35510 + (500 - s) * 440);
  if (s >= 275) return Math.round(79510 + (400 - s) * 580);
  return 185000;
}

function getPgCategoryOffset(category: NeetCategory): { scoreDelta: number; rankMultiplier: number } {
  switch (category) {
    case 'OBC-NCL':
      return { scoreDelta: -14, rankMultiplier: 1.18 };
    case 'EWS':
      return { scoreDelta: -18, rankMultiplier: 1.25 };
    case 'SC':
      return { scoreDelta: -95, rankMultiplier: 3.1 };
    case 'ST':
      return { scoreDelta: -130, rankMultiplier: 4.5 };
    case 'PwD':
      return { scoreDelta: -195, rankMultiplier: 6.2 };
    default:
      return { scoreDelta: 0, rankMultiplier: 1.0 };
  }
}

export function predictNeetPgSeats(params: {
  score: number;
  rank?: number;
  category: NeetCategory;
  domicileState: string;
  specialty: string;
  annualBudgetINR: number;
  scope: NeetPgCounsellingScope;
}) {
  const cleanScore = Math.max(0, Math.min(800, Math.round(params.score)));
  const computedRank =
    params.rank && params.rank > 0 ? Math.round(params.rank) : estimatePgRankFromScore(cleanScore);

  const qualifyingCutoff =
    params.category === 'General' || params.category === 'EWS'
      ? 275
      : params.category === 'PwD'
      ? 260
      : 245;
  const isPgQualified = cleanScore >= qualifyingCutoff;

  const qualifiedStatus = isPgQualified
    ? `NEET-PG Qualified (${params.category} 50th/40th percentile benchmark >= ${qualifyingCutoff}/800) — Eligible for MCC AIQ 50%, State PG, DNB & Deemed`
    : `Below Indicative NEET-PG Benchmark (${qualifyingCutoff}/800 for ${params.category}) — Monitor NBEMS revised qualifying percentile notice`;

  const catOffset = getPgCategoryOffset(params.category);
  const specFilter = params.specialty.trim();
  const matches: NeetPgAllotmentMatch[] = [];

  for (const seat of REFERENCE_PG_SEATS) {
    if (params.scope !== 'All' && seat.pathway !== params.scope) continue;
    if (params.annualBudgetINR > 0 && seat.confirmedTuitionAnnualINR > params.annualBudgetINR) continue;
    if (
      specFilter &&
      specFilter !== 'All Specialties' &&
      !seat.specialty.toLowerCase().includes(specFilter.toLowerCase()) &&
      seat.specialty !== 'DNB Broad Specialties'
    ) {
      continue;
    }

    const domicileBoost =
      seat.pathway === 'India-PG-Govt' &&
      (seat.state === params.domicileState || seat.state === 'State-Specific')
        ? -14
        : 0;

    const uniformOpen = seat.pathway === 'India-PG-Deemed' || seat.pathway === 'Overseas-PG';
    const effectiveDelta = uniformOpen
      ? Math.round(catOffset.scoreDelta * 0.2)
      : catOffset.scoreDelta + domicileBoost;
    const effectiveRankMax = uniformOpen
      ? seat.genRankMax
      : Math.round(seat.genRankMax * catOffset.rankMultiplier * (domicileBoost < 0 ? 1.2 : 1));

    const adjScoreMin = Math.max(qualifyingCutoff, seat.genScoreMin + effectiveDelta);
    const adjScoreMax = Math.min(800, seat.genScoreMax + effectiveDelta);

    let likelihood: NeetPgAllotmentMatch['likelihood'] | null = null;
    if (seat.pathway === 'Overseas-PG') {
      likelihood = isPgQualified ? 'High Chance' : 'Borderline / Round 2-3';
    } else if (cleanScore >= adjScoreMin + 15 || computedRank <= Math.round(effectiveRankMax * 0.78)) {
      likelihood = 'High Chance';
    } else if (cleanScore >= adjScoreMin - 18 || computedRank <= Math.round(effectiveRankMax * 1.18)) {
      likelihood = 'Borderline / Round 2-3';
    } else if (cleanScore >= adjScoreMin - 45 && isPgQualified) {
      likelihood = 'Stretch / Mop-Up';
    }

    if (likelihood) {
      matches.push({
        id: seat.id,
        institutionName: seat.institutionName,
        specialty: seat.specialty,
        location: seat.location,
        country: seat.country,
        pathway: seat.pathway,
        quotaLabel: seat.quotaLabel,
        confirmedTuitionAnnualINR: seat.confirmedTuitionAnnualINR,
        estimatedLivingOrStipendNote: seat.estimatedLivingOrStipendNote,
        closingScoreMin: adjScoreMin,
        closingScoreMax: adjScoreMax,
        closingRankMax: effectiveRankMax,
        likelihood,
        regulatoryNote: seat.regulatoryNote,
        linkedUniversityId: seat.linkedUniversityId,
      });
    }
  }

  const rankWeight = { 'High Chance': 0, 'Borderline / Round 2-3': 1, 'Stretch / Mop-Up': 2 };
  const pathWeight = { 'India-PG-Govt': 0, 'India-DNB': 1, 'India-PG-Deemed': 2, 'Overseas-PG': 3 };
  matches.sort((a, b) => {
    const lDiff = rankWeight[a.likelihood] - rankWeight[b.likelihood];
    if (lDiff !== 0) return lDiff;
    return pathWeight[a.pathway] - pathWeight[b.pathway];
  });

  return {
    inputScore: cleanScore,
    estimatedRank: computedRank,
    category: params.category,
    domicileState: params.domicileState,
    specialtyFilter: specFilter || 'All Specialties',
    qualifiedStatus,
    summary: {
      highChanceCount: matches.filter((m) => m.likelihood === 'High Chance').length,
      borderlineCount: matches.filter((m) => m.likelihood === 'Borderline / Round 2-3').length,
      indiaGovtPgMatches: matches.filter((m) => m.pathway === 'India-PG-Govt').length,
      dnbMatches: matches.filter((m) => m.pathway === 'India-DNB').length,
      deemedAndOverseasMatches: matches.filter(
        (m) => m.pathway === 'India-PG-Deemed' || m.pathway === 'Overseas-PG'
      ).length,
    },
    matches,
    disclaimer:
      'Indicative NEET-PG allotment prediction based on historical MCC AIQ 50%, NBEMS DNB, State PG, and Deemed counselling cutoffs. Final PG allotment and eligibility rest strictly with MCC, NBEMS, NMC, and state medical counselling authorities.',
  };
}
