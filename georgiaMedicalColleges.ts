import type { University } from '../src/types/csc.ts';

interface GeorgiaMedicalSeed {
  id: string;
  name: string;
  city: string;
  region: string;
  est: number;
  mgmt: 'Public / State Govt' | 'Private';
  tuitionUSD: number;
  seats: number;
  website: string;
}

const USD_TO_INR = 84.5;

const GEORGIA_MEDICAL_SEEDS: GeorgiaMedicalSeed[] = [
  // PUBLIC / STATE GOVERNMENT (1 additional + TSMU, TSU, BSU, ATSU in seedData = 5 Public total)
  { id: 'ge-ilia-state', name: 'Ilia State University (School of Natural Sciences and Medicine)', city: 'Tbilisi', region: 'Tbilisi', est: 2006, mgmt: 'Public / State Govt', tuitionUSD: 5900, seats: 150, website: 'https://iliauni.edu.ge/en' },

  // PRIVATE NCEQE & WDOMS ACCREDITED MEDICAL UNIVERSITIES (20 additional + DTMU, UG, NVU in seedData = 23 Private total)
  { id: 'ge-seu-tbilisi', name: 'Georgian National University SEU (Faculty of Medicine)', city: 'Tbilisi', region: 'Tbilisi', est: 2001, mgmt: 'Private', tuitionUSD: 5500, seats: 400, website: 'https://www.seu.edu.ge/en' },
  { id: 'ge-eu-tbilisi', name: 'European University (Faculty of Medicine)', city: 'Tbilisi', region: 'Tbilisi', est: 2011, mgmt: 'Private', tuitionUSD: 5500, seats: 350, website: 'https://eu.edu.ge/en' },
  { id: 'ge-ciu-tbilisi', name: 'Caucasus International University (CIU – Faculty of Medicine)', city: 'Tbilisi', region: 'Tbilisi', est: 1995, mgmt: 'Private', tuitionUSD: 5500, seats: 320, website: 'https://ciu.edu.ge' },
  { id: 'ge-cu-tbilisi', name: 'Caucasus University (Caucasus School of Medicine and Healthcare Management)', city: 'Tbilisi', region: 'Tbilisi', est: 2004, mgmt: 'Private', tuitionUSD: 6000, seats: 180, website: 'https://cu.edu.ge/en' },
  { id: 'ge-eeu-tbilisi', name: 'East European University (EEU – Faculty of Healthcare Sciences)', city: 'Tbilisi', region: 'Tbilisi', est: 2012, mgmt: 'Private', tuitionUSD: 5500, seats: 250, website: 'https://eeu.edu.ge/?lang=en' },
  { id: 'ge-tma-tbilisi', name: 'Petre Shotadze Tbilisi Medical Academy (TMA)', city: 'Tbilisi', region: 'Tbilisi', est: 1992, mgmt: 'Private', tuitionUSD: 7000, seats: 200, website: 'https://tma.edu.ge/eng' },
  { id: 'ge-gruni-tbilisi', name: 'Grigol Robakidze University (GRUNI – School of Medicine)', city: 'Tbilisi', region: 'Tbilisi', est: 1992, mgmt: 'Private', tuitionUSD: 5000, seats: 180, website: 'https://gruni.edu.ge' },
  { id: 'ge-gau-tbilisi', name: 'Georgian American University (GAU – Medical School)', city: 'Tbilisi', region: 'Tbilisi', est: 2001, mgmt: 'Private', tuitionUSD: 5500, seats: 220, website: 'https://www.gau.edu.ge/en' },
  { id: 'ge-alte-tbilisi', name: 'Alte University (International School of Medicine)', city: 'Tbilisi', region: 'Tbilisi', est: 2002, mgmt: 'Private', tuitionUSD: 5500, seats: 260, website: 'https://alte.edu.ge/en' },
  { id: 'ge-bau-batumi', name: 'BAU International University, Batumi (School of Medicine)', city: 'Batumi', region: 'Adjara (Batumi)', est: 2015, mgmt: 'Private', tuitionUSD: 6500, seats: 200, website: 'https://bauinternational.edu.ge' },
  { id: 'ge-avicenna-batumi', name: 'Avicenna – Batumi Medical University', city: 'Batumi', region: 'Adjara (Batumi)', est: 2022, mgmt: 'Private', tuitionUSD: 5000, seats: 180, website: 'https://avicenna.edu.ge' },
  { id: 'ge-kwiu-tbilisi', name: 'Ken Walker International University (KWIU – Faculty of Medicine)', city: 'Tbilisi', region: 'Tbilisi', est: 2019, mgmt: 'Private', tuitionUSD: 7200, seats: 150, website: 'https://kwiu.edu.ge' },
  { id: 'ge-geomedi-tbilisi', name: 'Teaching University Geomedi (Faculty of Medicine)', city: 'Tbilisi', region: 'Tbilisi', est: 1998, mgmt: 'Private', tuitionUSD: 5500, seats: 180, website: 'https://geomedi.edu.ge/?lang=en' },
  { id: 'ge-ewtu-tbilisi', name: 'East-West Teaching University (EWTU – School of Medicine)', city: 'Tbilisi', region: 'Tbilisi', est: 2018, mgmt: 'Private', tuitionUSD: 5200, seats: 180, website: 'https://ewuni.edu.ge/en' },
  { id: 'ge-thu-tbilisi', name: 'Tbilisi Humanitarian Teaching University (THU – Faculty of Health Care)', city: 'Tbilisi', region: 'Tbilisi', est: 1992, mgmt: 'Private', tuitionUSD: 4800, seats: 150, website: 'https://thu.edu.ge/en' },
  { id: 'ge-sdasu-tbilisi', name: 'David Aghmashenebeli University of Georgia (SDASU – School of Medicine)', city: 'Tbilisi', region: 'Tbilisi', est: 1991, mgmt: 'Private', tuitionUSD: 4900, seats: 140, website: 'https://sdasu.edu.ge' },
  { id: 'ge-sabauni-tbilisi', name: 'Sulkhan-Saba Orbeliani University (Faculty of Medicine)', city: 'Tbilisi', region: 'Tbilisi', est: 2001, mgmt: 'Private', tuitionUSD: 5000, seats: 120, website: 'https://sabauni.edu.ge/en' },
  { id: 'ge-ibsu-tbilisi', name: 'International Black Sea University (IBSU – School of Medicine)', city: 'Tbilisi', region: 'Tbilisi', est: 1995, mgmt: 'Private', tuitionUSD: 5200, seats: 120, website: 'https://ibsu.edu.ge/en' },
  { id: 'ge-cue-kutaisi', name: 'Central University of Europe (formerly Kutaisi University – UNIK Medicine)', city: 'Kutaisi', region: 'Imereti (Kutaisi)', est: 1991, mgmt: 'Private', tuitionUSD: 4800, seats: 180, website: 'https://unik.edu.ge/en' },
  { id: 'ge-hippocrates-tbilisi', name: 'Tbilisi Medical Teaching University "Hippocrates"', city: 'Tbilisi', region: 'Tbilisi', est: 2003, mgmt: 'Private', tuitionUSD: 4600, seats: 140, website: 'https://hippocrates.edu.ge' },
];

export const GEORGIA_MEDICAL_COLLEGES: University[] = GEORGIA_MEDICAL_SEEDS.map((s) => {
  const tuitionFeeAnnualINR = Math.round(s.tuitionUSD * USD_TO_INR);
  const hostelFeeAnnualINR = 125000;
  const estimatedLivingAnnualINR = 155000;
  const totalEstimatedCourseCostINR = Math.round(
    (tuitionFeeAnnualINR + hostelFeeAnnualINR + estimatedLivingAnnualINR) * 6
  );

  return {
    id: `uni-${s.id}`,
    slug: `${s.id}-georgia`,
    name: s.name,
    country: 'Georgia',
    city: `${s.city}, Georgia`,
    state: s.region,
    managementType: s.mgmt,
    annualMbbsSeats: s.seats,
    affiliatingUniversity: 'NCEQE Georgia Accredited · ECTS 360 Credits (Bologna Process)',
    establishedYear: s.est,
    officialWebsite: s.website,
    officialFeePageUrl: s.website,
    officialContactEmail: 'admissions@cscglobalpath.in',
    officialContactPhone: '+995 32 220 02 20 (Georgia Admissions Desk)',
    coursesOffered: [
      'Medical Doctor (MD / MBBS Equivalent – 6 Years · 360 ECTS)',
      'Dentistry (DMD – 5 Years)',
      'USMLE / PLAB / NExT Clinical Competency Track',
    ],
    nativeCurrency: 'USD',
    nativeTuitionAnnual: s.tuitionUSD,
    fxRateToINR: USD_TO_INR,
    feeDurationYears: 6,
    tuitionFeeAnnualINR,
    tuitionFeeLabel: `USD ${s.tuitionUSD.toLocaleString('en-US')} / yr (~₹${(tuitionFeeAnnualINR / 100000).toFixed(2)}L)`,
    hostelFeeAnnualINR,
    estimatedLivingAnnualINR,
    totalEstimatedCourseCostINR,
    courseDuration: '6 Years (360 ECTS · 100% English Medium · NMC FMGL 2021 Aligned)',
    mediumOfInstruction: '100% English Medium',
    eligibility: '50% PCB in Class 12 (40% Reserved) + Valid NEET-UG Score (No Entrance Exam)',
    applicationDeadline: '2026-09-20',
    availableIntakes: ['September / Fall Intake', 'February / Spring Intake'],
    facilities: [
      `${s.mgmt} NCEQE Accredited Georgian Medical University`,
      '100% English-Medium European ECTS Curriculum',
      'OSCE Clinical Skills & Simulation Centers',
      'Affiliated University Clinics & Partner Hospitals',
    ],
    campusInfo: `${s.mgmt} accredited medical university in ${s.city}, Georgia (Est. ${s.est}) delivering a 6-year 360-ECTS English-medium MD program authorized by NCEQE Georgia and listed in WDOMS.`,
    clinicalTrainingInfo: `Integrated clinical clerkships and final-year supervised hospital practice across partner clinics in ${s.city} aligned with WFME and NMC FMGL 2021 guidelines.`,
    recognitions: [
      {
        authority: 'NCEQE Georgia (WFME Recognized) & WDOMS',
        status: `Authorized ${s.mgmt} Medical University in Georgia (NMC FMGL Aligned)`,
        sourceName: 'NCEQE Georgia & WDOMS',
        sourceUrl: 'https://search.wdoms.org',
        lastVerifiedDate: '2026-11-29',
      },
    ],
    lastVerifiedDate: '2026-11-29',
  };
});
