import type { University } from '../src/types/csc.ts';

interface NepalMedicalSeed {
  id: string;
  name: string;
  city: string;
  province: string;
  est: number;
  mgmt: 'Public / State Govt' | 'Federal / Military Govt' | 'Private';
  university: string;
  seats: number;
  tuitionUSD: number;
  website: string;
}

const USD_TO_INR = 84.5;

const NEPAL_MEDICAL_SEEDS: NepalMedicalSeed[] = [
  // PUBLIC / GOVERNMENT & MILITARY MEDICAL COLLEGES IN NEPAL (8 additional + KUSMS in seedData = 9 Govt/Public total)
  { id: 'np-iom-tribhuvan', name: 'Tribhuvan University – Institute of Medicine (IOM, Maharajgunj Medical Campus)', city: 'Kathmandu', province: 'Bagmati Province', est: 1972, mgmt: 'Public / State Govt', university: 'Tribhuvan University (TU)', seats: 100, tuitionUSD: 14500, website: 'https://iom.edu.np' },
  { id: 'np-bpkihs-dharan', name: 'B.P. Koirala Institute of Health Sciences (BPKIHS)', city: 'Dharan', province: 'Koshi Province', est: 1993, mgmt: 'Public / State Govt', university: 'BPKIHS (Autonomous Deemed University)', seats: 100, tuitionUSD: 15000, website: 'https://www.bpkihs.edu' },
  { id: 'np-pahs-patan', name: 'Patan Academy of Health Sciences (PAHS – School of Medicine)', city: 'Lalitpur (Patan)', province: 'Bagmati Province', est: 2008, mgmt: 'Public / State Govt', university: 'Patan Academy of Health Sciences (PAHS)', seats: 65, tuitionUSD: 14000, website: 'https://www.pahs.edu.np' },
  { id: 'np-kahs-jumla', name: 'Karnali Academy of Health Sciences (KAHS)', city: 'Jumla', province: 'Karnali Province', est: 2011, mgmt: 'Public / State Govt', university: 'Karnali Academy of Health Sciences (KAHS)', seats: 50, tuitionUSD: 13500, website: 'https://kahs.edu.np' },
  { id: 'np-poahs-pokhara', name: 'Pokhara Academy of Health Sciences (PoAHS)', city: 'Pokhara', province: 'Gandaki Province', est: 2015, mgmt: 'Public / State Govt', university: 'Pokhara Academy of Health Sciences (PoAHS)', seats: 50, tuitionUSD: 13500, website: 'https://pahs.gov.np' },
  { id: 'np-rahs-dang', name: 'Rapti Academy of Health Sciences (RAHS)', city: 'Ghorahi, Dang', province: 'Lumbini Province', est: 2017, mgmt: 'Public / State Govt', university: 'Rapti Academy of Health Sciences (RAHS)', seats: 50, tuitionUSD: 13500, website: 'https://rahs.edu.np' },
  { id: 'np-mihs-janakpur', name: 'Madhesh Institute of Health Sciences (MIHS)', city: 'Janakpur', province: 'Madhesh Province', est: 2021, mgmt: 'Public / State Govt', university: 'Madhesh Institute of Health Sciences (MIHS)', seats: 50, tuitionUSD: 13500, website: 'https://mihs.edu.np' },
  { id: 'np-naihs-kathmandu', name: 'Nepalese Army Institute of Health Sciences (NAIHS – College of Medicine)', city: 'Kathmandu', province: 'Bagmati Province', est: 2010, mgmt: 'Federal / Military Govt', university: 'Tribhuvan University (TU)', seats: 100, tuitionUSD: 14800, website: 'https://www.naihs.edu.np' },

  // PRIVATE MEDICAL COLLEGES IN NEPAL (16 total — MEC & NMC Nepal Approved)
  { id: 'np-mcoms-pokhara', name: 'Manipal College of Medical Sciences (MCOMS), Pokhara', city: 'Pokhara', province: 'Gandaki Province', est: 1994, mgmt: 'Private', university: 'Kathmandu University (KU)', seats: 100, tuitionUSD: 15000, website: 'https://manipalpokhara.edu.np' },
  { id: 'np-cms-bharatpur', name: 'College of Medical Sciences (CMS), Bharatpur', city: 'Bharatpur, Chitwan', province: 'Bagmati Province', est: 1993, mgmt: 'Private', university: 'Kathmandu University (KU)', seats: 100, tuitionUSD: 14500, website: 'https://cmsnepal.edu.np' },
  { id: 'np-kmc-kathmandu', name: 'Kathmandu Medical College (KMC), Sinamangal', city: 'Kathmandu', province: 'Bagmati Province', est: 1997, mgmt: 'Private', university: 'Kathmandu University (KU)', seats: 100, tuitionUSD: 14500, website: 'https://kmc.edu.np' },
  { id: 'np-nmc-jorpati', name: 'Nepal Medical College (NMC), Jorpati', city: 'Kathmandu', province: 'Bagmati Province', est: 1997, mgmt: 'Private', university: 'Kathmandu University (KU)', seats: 100, tuitionUSD: 14200, website: 'https://www.nmcth.edu' },
  { id: 'np-ngmc-nepalgunj', name: 'Nepalgunj Medical College (NGMC), Kohalpur', city: 'Nepalgunj / Kohalpur', province: 'Lumbini Province', est: 1996, mgmt: 'Private', university: 'Kathmandu University (KU)', seats: 100, tuitionUSD: 13800, website: 'https://www.ngmc.edu.np' },
  { id: 'np-nobel-biratnagar', name: 'Nobel Medical College Teaching Hospital', city: 'Biratnagar', province: 'Koshi Province', est: 2004, mgmt: 'Private', university: 'Kathmandu University (KU)', seats: 100, tuitionUSD: 14000, website: 'https://nobelmedicalcollege.com.np' },
  { id: 'np-lmc-palpa', name: 'Lumbini Medical College & Teaching Hospital (LMC)', city: 'Tansen, Palpa', province: 'Lumbini Province', est: 2005, mgmt: 'Private', university: 'Kathmandu University (KU)', seats: 100, tuitionUSD: 13800, website: 'https://lmc.edu.np' },
  { id: 'np-bmcth-biratnagar', name: 'Birat Medical College Teaching Hospital (BMCTH)', city: 'Biratnagar', province: 'Koshi Province', est: 2014, mgmt: 'Private', university: 'Kathmandu University (KU)', seats: 100, tuitionUSD: 13800, website: 'https://biratmedicalcollege.edu.np' },
  { id: 'np-devdaha-rupandehi', name: 'Devdaha Medical College & Research Institute (DMCRI)', city: 'Devdaha, Rupandehi', province: 'Lumbini Province', est: 2008, mgmt: 'Private', university: 'Kathmandu University (KU)', seats: 75, tuitionUSD: 13500, website: 'https://devdahamedicalcollege.edu.np' },
  { id: 'np-bc-birtamode', name: 'B&C Medical College Teaching Hospital & Research Center', city: 'Birtamode, Jhapa', province: 'Koshi Province', est: 2015, mgmt: 'Private', university: 'Kathmandu University (KU)', seats: 50, tuitionUSD: 13800, website: 'https://bnchospital.edu.np' },
  { id: 'np-nmc-birgunj', name: 'National Medical College (NMC), Birgunj', city: 'Birgunj', province: 'Madhesh Province', est: 2001, mgmt: 'Private', university: 'Tribhuvan University (TU)', seats: 100, tuitionUSD: 13800, website: 'https://nmcbir.edu.np' },
  { id: 'np-ucms-bhairahawa', name: 'Universal College of Medical Sciences (UCMS), Bhairahawa', city: 'Bhairahawa', province: 'Lumbini Province', est: 1998, mgmt: 'Private', university: 'Tribhuvan University (TU)', seats: 100, tuitionUSD: 13800, website: 'https://ucms.com.np' },
  { id: 'np-cmc-chitwan', name: 'Chitwan Medical College (CMC), Bharatpur', city: 'Bharatpur, Chitwan', province: 'Bagmati Province', est: 2006, mgmt: 'Private', university: 'Tribhuvan University (TU)', seats: 100, tuitionUSD: 14200, website: 'https://cmc.edu.np' },
  { id: 'np-gmc-pokhara', name: 'Gandaki Medical College Teaching Hospital & Research Center (GMC)', city: 'Pokhara', province: 'Gandaki Province', est: 2007, mgmt: 'Private', university: 'Tribhuvan University (TU)', seats: 100, tuitionUSD: 14000, website: 'https://gmc.edu.np' },
  { id: 'np-kist-lalitpur', name: 'KIST Medical College & Teaching Hospital', city: 'Lalitpur (Imadol)', province: 'Bagmati Province', est: 2006, mgmt: 'Private', university: 'Tribhuvan University (TU)', seats: 100, tuitionUSD: 14200, website: 'https://kistmcth.edu.np' },
  { id: 'np-jmc-janakpur', name: 'Janaki Medical College (JMC)', city: 'Janakpur', province: 'Madhesh Province', est: 2003, mgmt: 'Private', university: 'Tribhuvan University (TU)', seats: 50, tuitionUSD: 13200, website: 'https://janakimedicalcollege.edu.np' },
];

export const NEPAL_MEDICAL_COLLEGES: University[] = NEPAL_MEDICAL_SEEDS.map((s) => {
  const tuitionFeeAnnualINR = Math.round(s.tuitionUSD * USD_TO_INR);
  const hostelFeeAnnualINR = 110000;
  const estimatedLivingAnnualINR = 95000;
  const totalEstimatedCourseCostINR = Math.round(
    tuitionFeeAnnualINR * 4.5 + (hostelFeeAnnualINR + estimatedLivingAnnualINR) * 5.5
  );

  return {
    id: `uni-${s.id}`,
    slug: `${s.id}-nepal`,
    name: s.name,
    country: 'Nepal',
    city: `${s.city}, ${s.province}`,
    state: s.province,
    managementType: s.mgmt,
    annualMbbsSeats: s.seats,
    affiliatingUniversity: s.university,
    establishedYear: s.est,
    officialWebsite: s.website,
    officialFeePageUrl: 'https://mec.gov.np',
    officialContactEmail: 'admissions@cscglobalpath.in',
    officialContactPhone: '+977 1 6639416 (MEC Nepal Admissions Desk)',
    coursesOffered: [
      'MBBS (5.5 Years: 4.5 Yrs Academic + 1 Yr Compulsory Rotating Internship)',
      'BDS / Nursing & Allied Health Sciences',
      'MD / MS Postgraduate Residency',
    ],
    nativeCurrency: 'USD',
    nativeTuitionAnnual: s.tuitionUSD,
    fxRateToINR: USD_TO_INR,
    feeDurationYears: 4.5,
    tuitionFeeAnnualINR,
    tuitionFeeLabel: `USD ${s.tuitionUSD.toLocaleString('en-US')} / yr Foreign Quota (~₹${(tuitionFeeAnnualINR / 100000).toFixed(2)}L)`,
    hostelFeeAnnualINR,
    estimatedLivingAnnualINR,
    totalEstimatedCourseCostINR,
    courseDuration: '5.5 Years (4.5 Yrs Academic + 1 Yr Internship · Indian MBBS Pattern)',
    mediumOfInstruction: '100% English Medium (Indian Textbooks & Clinical Pattern)',
    eligibility: '50% PCB in Class 12 + Valid NEET-UG Score + MEC Nepal Foreign Matching (MECEE-BL / NEET)',
    applicationDeadline: '2026-09-30',
    availableIntakes: ['October / November Intake (MEC Nepal Centralized Matching)'],
    facilities: [
      `${s.seats} MEC Approved Annual MBBS Seats`,
      `${s.mgmt} Multi-Specialty Teaching Hospital`,
      'Same Disease Profile, Textbooks & Clinical Pattern as India',
      'No Visa Required for Indian Nationals · Indian Veg/Non-Veg Hostel Mess',
    ],
    campusInfo: `${s.mgmt} MEC & Nepal Medical Council accredited medical college in ${s.city}, ${s.province} (Est. ${s.est}), affiliated with ${s.university}.`,
    clinicalTrainingInfo: `Clinical clerkships and 1-year compulsory rotating internship at affiliated teaching hospitals in ${s.city}, following an Indian-equivalent MBBS syllabus ideal for NExT/FMGE.`,
    recognitions: [
      {
        authority: 'Medical Education Commission (MEC) Nepal, Nepal Medical Council & WDOMS',
        status: `Accredited ${s.mgmt} Medical College (${s.university} · NMC FMGL 2021 Aligned)`,
        sourceName: 'MEC Nepal & Nepal Medical Council',
        sourceUrl: 'https://mec.gov.np',
        lastVerifiedDate: '2026-11-29',
      },
    ],
    lastVerifiedDate: '2026-11-29',
  };
});
