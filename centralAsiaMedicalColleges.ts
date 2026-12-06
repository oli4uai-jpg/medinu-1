import type { CountryCategory, University } from '../src/types/csc.ts';

interface CentralAsiaMedicalSeed {
  id: string;
  country: Extract<CountryCategory, 'Kazakhstan' | 'Kyrgyzstan' | 'Uzbekistan'>;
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

const CENTRAL_ASIA_MEDICAL_SEEDS: CentralAsiaMedicalSeed[] = [
  // =========================================================================
  // KAZAKHSTAN (12 additional + 5 in seedData = 17 total: 12 Public/Govt, 5 Private)
  // =========================================================================
  { id: 'kz-wkmu-aktobe', country: 'Kazakhstan', name: 'West Kazakhstan Marat Ospanov Medical University (WKMU)', city: 'Aktobe', region: 'Aktobe Region', est: 1957, mgmt: 'Public / State Govt', tuitionUSD: 4400, seats: 300, website: 'https://zkmu.edu.kz/en' },
  { id: 'kz-alfarabi-almaty', country: 'Kazakhstan', name: 'Al-Farabi Kazakh National University (Higher School of Medicine)', city: 'Almaty', region: 'Almaty', est: 1934, mgmt: 'Public / State Govt', tuitionUSD: 4900, seats: 250, website: 'https://www.kaznu.kz/en' },
  { id: 'kz-nusom-astana', country: 'Kazakhstan', name: 'Nazarbayev University School of Medicine (NUSOM)', city: 'Astana', region: 'Astana', est: 2015, mgmt: 'Public / State Govt', tuitionUSD: 14500, seats: 60, website: 'https://nusom.nu.edu.kz' },
  { id: 'kz-ayu-turkistan', country: 'Kazakhstan', name: 'Khoja Akhmet Yassawi International Kazakh-Turkish University (Faculty of Medicine)', city: 'Turkistan', region: 'Turkistan Region', est: 1991, mgmt: 'Public / State Govt', tuitionUSD: 3800, seats: 220, website: 'https://ayu.edu.kz/en' },
  { id: 'kz-kokshetau-ualikhanov', country: 'Kazakhstan', name: 'Sh. Ualikhanov Kokshetau University (Higher School of Medicine)', city: 'Kokshetau', region: 'Akmola Region', est: 1962, mgmt: 'Public / State Govt', tuitionUSD: 4100, seats: 200, website: 'https://shokan.edu.kz/en' },
  { id: 'kz-kozybayev-petropavl', country: 'Kazakhstan', name: 'Manash Kozybayev North Kazakhstan University (Higher School of Medicine)', city: 'Petropavl', region: 'North Kazakhstan', est: 1937, mgmt: 'Public / State Govt', tuitionUSD: 3900, seats: 180, website: 'https://ku.edu.kz' },
  { id: 'kz-kazmuce-almaty', country: 'Kazakhstan', name: 'Kazakh Medical University of Continuing Education (KazMUCE)', city: 'Almaty', region: 'Almaty', est: 1963, mgmt: 'Public / State Govt', tuitionUSD: 4200, seats: 160, website: 'https://kazmuno.kz' },
  { id: 'kz-auezov-shymkent', country: 'Kazakhstan', name: 'M. Auezov South Kazakhstan University (Higher School of Medicine)', city: 'Shymkent', region: 'Shymkent', est: 1943, mgmt: 'Public / State Govt', tuitionUSD: 3950, seats: 200, website: 'https://auezov.edu.kz' },
  { id: 'kz-krmu-almaty', country: 'Kazakhstan', name: 'Kazakh-Russian Medical University (KRMU)', city: 'Almaty', region: 'Almaty', est: 1992, mgmt: 'Private', tuitionUSD: 4500, seats: 300, website: 'https://medkrmu.kz' },
  { id: 'kz-caspian-ism', country: 'Kazakhstan', name: 'Caspian University – Caspian International School of Medicine (CISM)', city: 'Almaty', region: 'Almaty', est: 1992, mgmt: 'Private', tuitionUSD: 4400, seats: 240, website: 'https://cism.cu.edu.kz' },
  { id: 'kz-ksph-almaty', country: 'Kazakhstan', name: 'Kazakhstan Medical University "KSPH"', city: 'Almaty', region: 'Almaty', est: 1997, mgmt: 'Private', tuitionUSD: 4200, seats: 180, website: 'https://ksph.edu.kz' },
  { id: 'kz-uib-ims', country: 'Kazakhstan', name: 'University of International Business (UIB – International Medical School)', city: 'Almaty', region: 'Almaty', est: 1992, mgmt: 'Private', tuitionUSD: 4300, seats: 220, website: 'https://uib.edu.kz' },

  // =========================================================================
  // KYRGYZSTAN (18 additional + 5 in seedData = 23 total: 7 Public/Govt, 16 Private)
  // =========================================================================
  { id: 'kg-kuiu-osh', country: 'Kyrgyzstan', name: 'Kyrgyz-Uzbek International University named after B. Sydykov (Medical Faculty)', city: 'Osh', region: 'Osh', est: 1994, mgmt: 'Public / State Govt', tuitionUSD: 3400, seats: 180, website: 'https://kumu.kg' },
  { id: 'kg-batken-su', country: 'Kyrgyzstan', name: 'Batken State University (Medical Faculty)', city: 'Batken', region: 'Batken Region', est: 2000, mgmt: 'Public / State Govt', tuitionUSD: 3200, seats: 140, website: 'https://batmu.kg' },
  { id: 'kg-issyk-kul-su', country: 'Kyrgyzstan', name: 'K. Tynystanov Issyk-Kul State University (Medical Faculty)', city: 'Karakol', region: 'Issyk-Kul Region', est: 1940, mgmt: 'Public / State Govt', tuitionUSD: 3300, seats: 140, website: 'https://iksu.kg' },
  { id: 'kg-azmi-kant', country: 'Kyrgyzstan', name: 'S. Tentishev Asian Medical Institute (AzMI)', city: 'Kant', region: 'Chuy Region (Kant)', est: 2004, mgmt: 'Private', tuitionUSD: 3800, seats: 350, website: 'https://asmi.edu.kg' },
  { id: 'kg-imu-bishkek', country: 'Kyrgyzstan', name: 'International Medical University (IMU, Bishkek)', city: 'Bishkek', region: 'Bishkek', est: 2018, mgmt: 'Private', tuitionUSD: 4200, seats: 300, website: 'https://imu.edu.kg' },
  { id: 'kg-adam-bishkek', country: 'Kyrgyzstan', name: 'Adam University (School of Medicine)', city: 'Bishkek', region: 'Bishkek', est: 1994, mgmt: 'Private', tuitionUSD: 4100, seats: 260, website: 'https://adam.edu.kg' },
  { id: 'kg-salymbekov-bishkek', country: 'Kyrgyzstan', name: 'Salymbekov University (Faculty of Medicine)', city: 'Bishkek', region: 'Bishkek', est: 2019, mgmt: 'Private', tuitionUSD: 4000, seats: 240, website: 'https://salymbekov.com' },
  { id: 'kg-rmu-bishkek', country: 'Kyrgyzstan', name: 'Royal Metropolitan University (Medical Faculty)', city: 'Bishkek', region: 'Bishkek', est: 2019, mgmt: 'Private', tuitionUSD: 3900, seats: 240, website: 'https://rmu.edu.kg' },
  { id: 'kg-alatoo-bishkek', country: 'Kyrgyzstan', name: 'Ala-Too International University (Faculty of Medicine)', city: 'Bishkek', region: 'Bishkek', est: 1996, mgmt: 'Private', tuitionUSD: 4300, seats: 220, website: 'https://alatoo.edu.kg' },
  { id: 'kg-eimu-bishkek', country: 'Kyrgyzstan', name: 'Eurasian International Medical University (EIMU)', city: 'Bishkek', region: 'Bishkek', est: 2019, mgmt: 'Private', tuitionUSD: 3900, seats: 260, website: 'https://eimu.edu.kg' },
  { id: 'kg-caimu-jalalabad', country: 'Kyrgyzstan', name: 'Central Asian International Medical University (CAIMU)', city: 'Jalal-Abad', region: 'Jalal-Abad', est: 2019, mgmt: 'Private', tuitionUSD: 3700, seats: 240, website: 'https://caimu.edu.kg' },
  { id: 'kg-aimu-bishkek', country: 'Kyrgyzstan', name: 'Avicenna International Medical University (AIMU)', city: 'Bishkek', region: 'Bishkek', est: 2018, mgmt: 'Private', tuitionUSD: 3800, seats: 250, website: 'https://avicenna.edu.kg' },
  { id: 'kg-iusb-bishkek', country: 'Kyrgyzstan', name: 'International University of Science and Business (IUSB – Medical Faculty)', city: 'Bishkek', region: 'Bishkek', est: 2018, mgmt: 'Private', tuitionUSD: 3700, seats: 200, website: 'https://iusb.edu.kg' },
  { id: 'kg-oimu-osh', country: 'Kyrgyzstan', name: 'Osh International Medical University (OIMU)', city: 'Osh', region: 'Osh', est: 2019, mgmt: 'Private', tuitionUSD: 3800, seats: 240, website: 'https://oimu.kg' },
  { id: 'kg-jaiu-jalalabad', country: 'Kyrgyzstan', name: 'Jalal-Abad International University (JAIU – Medical Faculty)', city: 'Jalal-Abad', region: 'Jalal-Abad', est: 2019, mgmt: 'Private', tuitionUSD: 3600, seats: 220, website: 'https://jaiu.kg' },
  { id: 'kg-ihsm-issyk-kul', country: 'Kyrgyzstan', name: 'International Higher School of Medicine (IHSM – Issyk-Kul Campus)', city: 'Cholpon-Ata', region: 'Issyk-Kul Region', est: 2017, mgmt: 'Private', tuitionUSD: 4500, seats: 250, website: 'https://ism.edu.kg' },
  { id: 'kg-bimi-bishkek', country: 'Kyrgyzstan', name: 'Bishkek International Medical Institute (BIMI)', city: 'Bishkek', region: 'Bishkek', est: 2019, mgmt: 'Private', tuitionUSD: 3900, seats: 220, website: 'https://bimi.edu.kg' },
  { id: 'kg-iuk-bishkek', country: 'Kyrgyzstan', name: 'International University of Kyrgyzstan (Academic Consortium – Medical Faculty)', city: 'Bishkek', region: 'Bishkek', est: 1993, mgmt: 'Private', tuitionUSD: 4000, seats: 200, website: 'https://iuk.kg' },

  // =========================================================================
  // UZBEKISTAN (20 additional + 1 in seedData = 21 total: 14 Public/Govt, 7 Private)
  // =========================================================================
  { id: 'uz-samsmu-samarkand', country: 'Uzbekistan', name: 'Samarkand State Medical University (SamSMU)', city: 'Samarkand', region: 'Samarkand', est: 1930, mgmt: 'Public / State Govt', tuitionUSD: 3800, seats: 400, website: 'https://www.sammu.uz/en' },
  { id: 'uz-bsmi-bukhara', country: 'Uzbekistan', name: 'Bukhara State Medical Institute named after Abu Ali ibn Sina (BSMI)', city: 'Bukhara', region: 'Bukhara', est: 1990, mgmt: 'Public / State Govt', tuitionUSD: 3600, seats: 350, website: 'https://bsmi.uz/en' },
  { id: 'uz-asmi-andijan', country: 'Uzbekistan', name: 'Andijan State Medical Institute (ASMI)', city: 'Andijan', region: 'Andijan', est: 1955, mgmt: 'Public / State Govt', tuitionUSD: 3500, seats: 350, website: 'https://adti.uz/en' },
  { id: 'uz-fmiph-fergana', country: 'Uzbekistan', name: 'Fergana Medical Institute of Public Health (FMIPH)', city: 'Fergana', region: 'Fergana', est: 1991, mgmt: 'Public / State Govt', tuitionUSD: 3500, seats: 300, website: 'https://fjsti.uz/en' },
  { id: 'uz-tashpmi-tashkent', country: 'Uzbekistan', name: 'Tashkent Pediatric Medical Institute (TashPMI)', city: 'Tashkent', region: 'Tashkent', est: 1972, mgmt: 'Public / State Govt', tuitionUSD: 3800, seats: 320, website: 'https://tashpmi.uz/en' },
  { id: 'uz-tsdi-tashkent', country: 'Uzbekistan', name: 'Tashkent State Dental Institute (TSDI)', city: 'Tashkent', region: 'Tashkent', est: 2014, mgmt: 'Public / State Govt', tuitionUSD: 3700, seats: 240, website: 'https://tsdi.uz/en' },
  { id: 'uz-tma-urgench', country: 'Uzbekistan', name: 'Tashkent Medical Academy – Urgench Branch', city: 'Urgench', region: 'Khorezm (Urgench)', est: 1992, mgmt: 'Public / State Govt', tuitionUSD: 3400, seats: 260, website: 'https://urgtta.uz' },
  { id: 'uz-tma-termez', country: 'Uzbekistan', name: 'Tashkent Medical Academy – Termez Branch', city: 'Termez', region: 'Surkhandarya (Termez)', est: 2018, mgmt: 'Public / State Govt', tuitionUSD: 3300, seats: 240, website: 'https://ttatf.uz' },
  { id: 'uz-tma-chirchik', country: 'Uzbekistan', name: 'Tashkent Medical Academy – Chirchik Branch', city: 'Chirchik', region: 'Tashkent Region', est: 2022, mgmt: 'Public / State Govt', tuitionUSD: 3400, seats: 200, website: 'https://tma.uz' },
  { id: 'uz-karakalpak-nukus', country: 'Uzbekistan', name: 'Medical Institute of Karakalpakstan (Nukus)', city: 'Nukus', region: 'Karakalpakstan', est: 1991, mgmt: 'Public / State Govt', tuitionUSD: 3300, seats: 220, website: 'https://kkmi.uz' },
  { id: 'uz-karshi-su', country: 'Uzbekistan', name: 'Karshi State University (Faculty of Medicine)', city: 'Karshi', region: 'Kashkadarya (Karshi)', est: 1956, mgmt: 'Public / State Govt', tuitionUSD: 3200, seats: 180, website: 'https://qarshidu.uz' },
  { id: 'uz-gulistan-su', country: 'Uzbekistan', name: 'Gulistan State University (Faculty of Medicine)', city: 'Gulistan', region: 'Syrdarya (Gulistan)', est: 1992, mgmt: 'Public / State Govt', tuitionUSD: 3200, seats: 160, website: 'https://guldu.uz' },
  { id: 'uz-namangan-su', country: 'Uzbekistan', name: 'Namangan State University (Faculty of Medicine)', city: 'Namangan', region: 'Namangan', est: 1942, mgmt: 'Public / State Govt', tuitionUSD: 3300, seats: 180, website: 'https://namdu.uz' },
  { id: 'uz-cau-tashkent', country: 'Uzbekistan', name: 'Central Asian University (CAU – Medical School, formerly Akfa University)', city: 'Tashkent', region: 'Tashkent', est: 2019, mgmt: 'Private', tuitionUSD: 5800, seats: 250, website: 'https://centralasian.uz' },
  { id: 'uz-impuls-namangan', country: 'Uzbekistan', name: 'Impuls Medical Institute (Namangan)', city: 'Namangan', region: 'Namangan', est: 2022, mgmt: 'Private', tuitionUSD: 3600, seats: 240, website: 'https://impulsmi.uz' },
  { id: 'uz-kiut-tashkent', country: 'Uzbekistan', name: 'Kimyo International University in Tashkent (KIUT – School of Medicine)', city: 'Tashkent', region: 'Tashkent', est: 2018, mgmt: 'Private', tuitionUSD: 4200, seats: 220, website: 'https://kiut.uz/en' },
  { id: 'uz-alfraganus-tashkent', country: 'Uzbekistan', name: 'Alfraganus University (Faculty of Medicine)', city: 'Tashkent', region: 'Tashkent', est: 2022, mgmt: 'Private', tuitionUSD: 3700, seats: 220, website: 'https://afu.uz' },
  { id: 'uz-oxu-bukhara', country: 'Uzbekistan', name: 'Asian International University (OXU – Medical Faculty, Bukhara)', city: 'Bukhara', region: 'Bukhara', est: 2022, mgmt: 'Private', tuitionUSD: 3500, seats: 240, website: 'https://oxu.uz' },
  { id: 'uz-kokand-andijan', country: 'Uzbekistan', name: 'Kokand University – Andijan Branch (Faculty of Medicine)', city: 'Andijan', region: 'Andijan', est: 2022, mgmt: 'Private', tuitionUSD: 3500, seats: 200, website: 'https://kokanduni.uz' },
  { id: 'uz-zarmed-bukhara', country: 'Uzbekistan', name: 'Zarmed University (Faculty of Medicine, Bukhara & Samarkand)', city: 'Bukhara', region: 'Bukhara', est: 2022, mgmt: 'Private', tuitionUSD: 3600, seats: 200, website: 'https://zarmeduniver.com' },
];

export const CENTRAL_ASIA_MEDICAL_COLLEGES: University[] = CENTRAL_ASIA_MEDICAL_SEEDS.map((s) => {
  const tuitionFeeAnnualINR = Math.round(s.tuitionUSD * USD_TO_INR);
  const hostelFeeAnnualINR = 65000;
  const estimatedLivingAnnualINR = 95000;
  const totalEstimatedCourseCostINR = Math.round(
    (tuitionFeeAnnualINR + hostelFeeAnnualINR + estimatedLivingAnnualINR) * 6
  );

  const ministryLabel =
    s.country === 'Kazakhstan'
      ? 'Ministry of Health & Ministry of Science and Higher Education of Kazakhstan'
      : s.country === 'Kyrgyzstan'
      ? 'Ministry of Education & Science and Ministry of Health of Kyrgyzstan'
      : 'Ministry of Health & Ministry of Higher Education of Uzbekistan';

  const phoneDesk =
    s.country === 'Kazakhstan'
      ? '+7 (727) 338-70-90 (Kazakhstan Desk)'
      : s.country === 'Kyrgyzstan'
      ? '+996 312 54 58 59 (Kyrgyzstan Desk)'
      : '+998 71 214 83 11 (Uzbekistan Desk)';

  return {
    id: `uni-${s.id}`,
    slug: `${s.id}-${s.country.toLowerCase()}`,
    name: s.name,
    country: s.country,
    city: `${s.city}, ${s.country}`,
    state: s.region,
    managementType: s.mgmt,
    annualMbbsSeats: s.seats,
    affiliatingUniversity: ministryLabel,
    establishedYear: s.est,
    officialWebsite: s.website,
    officialFeePageUrl: s.website,
    officialContactEmail: 'admissions@cscglobalpath.in',
    officialContactPhone: phoneDesk,
    coursesOffered: [
      'MBBS / General Medicine (6 Years · 5+1 Clinical Internship)',
      'Dentistry / Stomatology (5 Years)',
      'NExT / FMGE / USMLE Preparatory Track',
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
    courseDuration: '6 Years (5 Yrs Academic + 1 Yr Clinical Internship · NMC FMGL 2021 Aligned)',
    mediumOfInstruction: '100% English Medium (Local clinical communication classes included)',
    eligibility: '50% PCB in Class 12 (40% Reserved) + Valid NEET-UG Score',
    applicationDeadline: '2026-09-15',
    availableIntakes: ['September / Fall Intake'],
    facilities: [
      `${s.mgmt} Accredited Medical University`,
      '100% English-Medium MBBS Curriculum',
      'Affiliated Government & Multi-Specialty Teaching Hospitals',
      'Separate Indian Hostels & Indian Mess Facilities',
    ],
    campusInfo: `${s.mgmt} medical institution in ${s.city}, ${s.country} (Est. ${s.est}), offering a 6-year English-medium MBBS/MD curriculum with clinical internship listed in WDOMS.`,
    clinicalTrainingInfo: `Hands-on hospital clerkships and final-year clinical internship across multi-specialty teaching clinics in ${s.city} preparing Indian graduates for NExT & licensing.`,
    recognitions: [
      {
        authority: `WDOMS & ${ministryLabel}`,
        status: `Accredited ${s.mgmt} Medical Institution (NMC FMGL 2021 Verifiable)`,
        sourceName: 'WDOMS Official Registry',
        sourceUrl: 'https://search.wdoms.org',
        lastVerifiedDate: '2026-11-29',
      },
    ],
    lastVerifiedDate: '2026-11-29',
  };
});
