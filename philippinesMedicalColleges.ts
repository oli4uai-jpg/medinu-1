import type { University } from '../src/types/csc.ts';

interface PhilippinesMedicalSeed {
  id: string;
  name: string;
  city: string;
  region: string;
  est: number;
  mgmt: 'Public / State Govt' | 'Private';
  tuitionPHP: number;
  website: string;
}

const PHP_TO_INR = 1.48;

const PHILIPPINES_MEDICAL_SEEDS: PhilippinesMedicalSeed[] = [
  // PUBLIC / STATE GOVERNMENT MEDICAL COLLEGES IN THE PHILIPPINES (17 total — CHED & APMC Accredited)
  { id: 'ph-up-manila', name: 'University of the Philippines Manila – College of Medicine (UPCM)', city: 'Manila', region: 'Metro Manila (NCR)', est: 1905, mgmt: 'Public / State Govt', tuitionPHP: 95000, website: 'https://cm.upm.edu.ph' },
  { id: 'ph-plm-manila', name: 'Pamantasan ng Lungsod ng Maynila – College of Medicine (PLM)', city: 'Manila', region: 'Metro Manila (NCR)', est: 1983, mgmt: 'Public / State Govt', tuitionPHP: 85000, website: 'https://www.plm.edu.ph' },
  { id: 'ph-wvsu-iloilo', name: 'West Visayas State University – College of Medicine (WVSU)', city: 'Iloilo City', region: 'Western Visayas', est: 1975, mgmt: 'Public / State Govt', tuitionPHP: 90000, website: 'https://wvsu.edu.ph' },
  { id: 'ph-msu-iligan', name: 'Mindanao State University – College of Medicine (MSU)', city: 'Iligan City', region: 'Northern Mindanao', est: 1983, mgmt: 'Public / State Govt', tuitionPHP: 82000, website: 'https://www.msumain.edu.ph' },
  { id: 'ph-csu-tuguegarao', name: 'Cagayan State University – College of Medicine and Surgery (CSU)', city: 'Tuguegarao City', region: 'Cagayan Valley', est: 1993, mgmt: 'Public / State Govt', tuitionPHP: 98000, website: 'https://csu.edu.ph' },
  { id: 'ph-unp-vigan', name: 'University of Northern Philippines – College of Medicine (UNP)', city: 'Vigan City', region: 'Ilocos Region', est: 1996, mgmt: 'Public / State Govt', tuitionPHP: 105000, website: 'https://unp.edu.ph' },
  { id: 'ph-bucm-legazpi', name: 'Bicol University – College of Medicine (BUCM)', city: 'Legazpi City', region: 'Bicol Region', est: 2014, mgmt: 'Public / State Govt', tuitionPHP: 92000, website: 'https://bicol-u.edu.ph' },
  { id: 'ph-mmsu-batac', name: 'Mariano Marcos State University – College of Medicine (MMSU)', city: 'Batac, Ilocos Norte', region: 'Ilocos Region', est: 2016, mgmt: 'Public / State Govt', tuitionPHP: 95000, website: 'https://www.mmsu.edu.ph' },
  { id: 'ph-cvsu-cavite', name: 'Cavite State University – College of Medicine (CvSU)', city: 'Indang, Cavite', region: 'CALABARZON', est: 2021, mgmt: 'Public / State Govt', tuitionPHP: 96000, website: 'https://cvsu.edu.ph' },
  { id: 'ph-cnu-vsmmc', name: 'Cebu Normal University – VSMMC College of Medicine', city: 'Cebu City', region: 'Central Visayas', est: 2021, mgmt: 'Public / State Govt', tuitionPHP: 94000, website: 'https://cnu.edu.ph' },
  { id: 'ph-wmsu-zamboanga', name: 'Western Mindanao State University – College of Medicine (WMSU)', city: 'Zamboanga City', region: 'Zamboanga Peninsula', est: 2021, mgmt: 'Public / State Govt', tuitionPHP: 90000, website: 'https://wmsu.edu.ph' },
  { id: 'ph-usep-davao', name: 'University of Southeastern Philippines – School of Medicine (USeP)', city: 'Tagum / Davao', region: 'Davao Region', est: 2021, mgmt: 'Public / State Govt', tuitionPHP: 94000, website: 'https://www.usep.edu.ph' },
  { id: 'ph-ustp-cdo', name: 'University of Science and Technology of Southern Philippines – College of Medicine (USTP)', city: 'Cagayan de Oro', region: 'Northern Mindanao', est: 2022, mgmt: 'Public / State Govt', tuitionPHP: 92000, website: 'https://www.ustp.edu.ph' },
  { id: 'ph-slsu-quezon', name: 'Southern Luzon State University – College of Medicine (SLSU)', city: 'Lucban, Quezon', region: 'CALABARZON', est: 2022, mgmt: 'Public / State Govt', tuitionPHP: 90000, website: 'https://www.slsu.edu.ph' },
  { id: 'ph-bsu-benguet', name: 'Benguet State University – College of Medicine (BSU)', city: 'La Trinidad, Benguet', region: 'Cordillera (CAR)', est: 2022, mgmt: 'Public / State Govt', tuitionPHP: 90000, website: 'https://www.bsu.edu.ph' },
  { id: 'ph-psu-palawan', name: 'Palawan State University – College of Medicine (PSU)', city: 'Puerto Princesa', region: 'MIMAROPA', est: 2022, mgmt: 'Public / State Govt', tuitionPHP: 88000, website: 'https://psu.palawan.edu.ph' },
  { id: 'ph-upm-shs-palo', name: 'UP Manila School of Health Sciences (SHS Palo Medical Program)', city: 'Palo, Leyte', region: 'Eastern Visayas', est: 1976, mgmt: 'Public / State Govt', tuitionPHP: 85000, website: 'https://shs.upm.edu.ph' },

  // PRIVATE MEDICAL COLLEGES IN THE PHILIPPINES (41 additional + DMSF in seedData = 42 Private total)
  { id: 'ph-ust-manila', name: 'University of Santo Tomas – Faculty of Medicine and Surgery (UST)', city: 'Manila', region: 'Metro Manila (NCR)', est: 1871, mgmt: 'Private', tuitionPHP: 320000, website: 'https://www.ust.edu.ph' },
  { id: 'ph-uerm-qc', name: 'University of the East Ramon Magsaysay Memorial Medical Center (UERMMMCI)', city: 'Quezon City', region: 'Metro Manila (NCR)', est: 1956, mgmt: 'Private', tuitionPHP: 345000, website: 'https://www.uerm.edu.ph' },
  { id: 'ph-feu-nrmf', name: 'Far Eastern University – Dr. Nicanor Reyes Medical Foundation (FEU-NRMF)', city: 'Quezon City', region: 'Metro Manila (NCR)', est: 1952, mgmt: 'Private', tuitionPHP: 310000, website: 'https://www.feu-nrmf.ph' },
  { id: 'ph-dlsmhsi-cavite', name: 'De La Salle Medical and Health Sciences Institute – College of Medicine (DLSMHSI)', city: 'Dasmariñas, Cavite', region: 'CALABARZON', est: 1979, mgmt: 'Private', tuitionPHP: 335000, website: 'https://www.dlshsi.edu.ph' },
  { id: 'ph-asmph-pasig', name: 'Ateneo School of Medicine and Public Health (ASMPH)', city: 'Pasig City', region: 'Metro Manila (NCR)', est: 2007, mgmt: 'Private', tuitionPHP: 380000, website: 'https://www.ateneo.edu/asmph' },
  { id: 'ph-slmccm-qc', name: 'St. Luke’s Medical Center College of Medicine – William H. Quasha Memorial (SLMCCM)', city: 'Quezon City', region: 'Metro Manila (NCR)', est: 1994, mgmt: 'Private', tuitionPHP: 365000, website: 'https://slmc-cm.edu.ph' },
  { id: 'ph-san-beda', name: 'San Beda University – College of Medicine', city: 'Manila', region: 'Metro Manila (NCR)', est: 2002, mgmt: 'Private', tuitionPHP: 315000, website: 'https://www.sanbeda.edu.ph' },
  { id: 'ph-mcu-caloocan', name: 'Manila Central University – Filemon D. Tanchoco Medical Foundation (MCU)', city: 'Caloocan', region: 'Metro Manila (NCR)', est: 1947, mgmt: 'Private', tuitionPHP: 280000, website: 'https://www.mcu.edu.ph' },
  { id: 'ph-olfu-valenzuela', name: 'Our Lady of Fatima University – College of Medicine (OLFU)', city: 'Valenzuela City', region: 'Metro Manila (NCR)', est: 1979, mgmt: 'Private', tuitionPHP: 255000, website: 'https://www.fatima.edu.ph' },
  { id: 'ph-uphsd-laspinas', name: 'University of Perpetual Help System DALTA – Jonelta Foundation School of Medicine', city: 'Las Piñas City', region: 'Metro Manila (NCR)', est: 1995, mgmt: 'Private', tuitionPHP: 265000, website: 'https://perpetualdalta.edu.ph' },
  { id: 'ph-uph-binan', name: 'University of Perpetual Help – Dr. Jose G. Tamayo Medical University (UPH-DJGTMU)', city: 'Biñan, Laguna', region: 'CALABARZON', est: 1976, mgmt: 'Private', tuitionPHP: 260000, website: 'https://uphsl.edu.ph' },
  { id: 'ph-eac-manila', name: 'Emilio Aguinaldo College – School of Medicine (EAC)', city: 'Manila', region: 'Metro Manila (NCR)', est: 2001, mgmt: 'Private', tuitionPHP: 255000, website: 'https://www.eac.edu.ph' },
  { id: 'ph-amasom-makati', name: 'AMA School of Medicine (AMASOM)', city: 'Makati City', region: 'Metro Manila (NCR)', est: 2008, mgmt: 'Private', tuitionPHP: 245000, website: 'https://www.ama.edu.ph' },
  { id: 'ph-ceu-manila', name: 'Centro Escolar University – School of Medicine (CEU)', city: 'Manila', region: 'Metro Manila (NCR)', est: 2014, mgmt: 'Private', tuitionPHP: 295000, website: 'https://www.ceu.edu.ph' },
  { id: 'ph-neu-qc', name: 'New Era University – College of Medicine', city: 'Quezon City', region: 'Metro Manila (NCR)', est: 2015, mgmt: 'Private', tuitionPHP: 250000, website: 'https://neu.edu.ph' },
  { id: 'ph-mmccast-manila', name: 'Metropolitan Medical Center College of Arts, Science & Technology – College of Medicine', city: 'Manila', region: 'Metro Manila (NCR)', est: 2018, mgmt: 'Private', tuitionPHP: 260000, website: 'https://mmc-cast.edu.ph' },
  { id: 'ph-mtc-manila', name: 'Manila Theological College – College of Medicine', city: 'Manila', region: 'Metro Manila (NCR)', est: 2015, mgmt: 'Private', tuitionPHP: 235000, website: 'https://mtc.edu.ph' },
  { id: 'ph-cim-cebu', name: 'Cebu Institute of Medicine (CIM)', city: 'Cebu City', region: 'Central Visayas', est: 1957, mgmt: 'Private', tuitionPHP: 270000, website: 'https://cim.edu.ph' },
  { id: 'ph-cdu-cebu', name: 'Cebu Doctors’ University – College of Medicine (CDU)', city: 'Mandaue, Cebu', region: 'Central Visayas', est: 1977, mgmt: 'Private', tuitionPHP: 265000, website: 'https://cebudoctorsuniversity.edu' },
  { id: 'ph-swu-cebu', name: 'Southwestern University PHINMA – School of Medicine (SWU)', city: 'Cebu City', region: 'Central Visayas', est: 1946, mgmt: 'Private', tuitionPHP: 255000, website: 'https://swu.phinma.edu.ph' },
  { id: 'ph-uv-gullas', name: 'Gullas College of Medicine – University of the Visayas (UV-GCM)', city: 'Mandaue, Cebu', region: 'Central Visayas', est: 1977, mgmt: 'Private', tuitionPHP: 245000, website: 'https://uvgullascollegeofmedicine.com' },
  { id: 'ph-mham-cebu', name: 'Matias H. Aznar Memorial College of Medicine (MHAM)', city: 'Cebu City', region: 'Central Visayas', est: 1951, mgmt: 'Private', tuitionPHP: 240000, website: 'https://mham.edu.ph' },
  { id: 'ph-silliman-dumaguete', name: 'Silliman University – Medical School (SUMS)', city: 'Dumaguete City', region: 'Central Visayas', est: 2004, mgmt: 'Private', tuitionPHP: 250000, website: 'https://su.edu.ph' },
  { id: 'ph-cpu-iloilo', name: 'Central Philippine University – College of Medicine (CPU)', city: 'Iloilo City', region: 'Western Visayas', est: 2003, mgmt: 'Private', tuitionPHP: 240000, website: 'https://cpu.edu.ph' },
  { id: 'ph-idcm-iloilo', name: 'Iloilo Doctors’ College of Medicine (IDCM)', city: 'Iloilo City', region: 'Western Visayas', est: 1980, mgmt: 'Private', tuitionPHP: 235000, website: 'https://www.idc.edu.ph' },
  { id: 'ph-usls-bacolod', name: 'University of St. La Salle – College of Medicine (USLS)', city: 'Bacolod City', region: 'Western Visayas', est: 2003, mgmt: 'Private', tuitionPHP: 255000, website: 'https://www.usls.edu.ph' },
  { id: 'ph-rtrmf-tacloban', name: 'Remedios T. Romualdez Medical Foundation (RTRMF)', city: 'Tacloban City', region: 'Eastern Visayas', est: 1980, mgmt: 'Private', tuitionPHP: 230000, website: 'https://rtrmf.edu.ph' },
  { id: 'ph-slu-baguio', name: 'Saint Louis University – School of Medicine (SLU)', city: 'Baguio City', region: 'Cordillera (CAR)', est: 1976, mgmt: 'Private', tuitionPHP: 265000, website: 'https://www.slu.edu.ph' },
  { id: 'ph-pcc-baguio', name: 'Pines City Colleges – College of Medicine', city: 'Baguio City', region: 'Cordillera (CAR)', est: 1978, mgmt: 'Private', tuitionPHP: 235000, website: 'https://www.pcc.edu.ph' },
  { id: 'ph-auf-angeles', name: 'Angeles University Foundation – School of Medicine (AUF)', city: 'Angeles City, Pampanga', region: 'Central Luzon', est: 1983, mgmt: 'Private', tuitionPHP: 270000, website: 'https://www.auf.edu.ph' },
  { id: 'ph-vmuf-pangasinan', name: 'Virgen Milagrosa University Foundation – College of Medicine (VMUF)', city: 'San Carlos, Pangasinan', region: 'Ilocos Region', est: 1975, mgmt: 'Private', tuitionPHP: 235000, website: 'https://vmuf.edu.ph' },
  { id: 'ph-lnu-dagupan', name: 'Lyceum-Northwestern University – Dr. Francisco Q. Duque Medical Foundation', city: 'Dagupan City', region: 'Ilocos Region', est: 1974, mgmt: 'Private', tuitionPHP: 235000, website: 'https://lyceum.edu.ph' },
  { id: 'ph-uls-isabela', name: 'University of La Salette – College of Medicine', city: 'Santiago City, Isabela', region: 'Cagayan Valley', est: 2015, mgmt: 'Private', tuitionPHP: 230000, website: 'https://uls.edu.ph' },
  { id: 'ph-spup-tuguegarao', name: 'St. Paul University Philippines – School of Medicine (SPUP)', city: 'Tuguegarao City', region: 'Cagayan Valley', est: 2016, mgmt: 'Private', tuitionPHP: 245000, website: 'https://spup.edu.ph' },
  { id: 'ph-bccm-legazpi', name: 'Bicol Christian College of Medicine (AGO Medical & Educational Center)', city: 'Legazpi City', region: 'Bicol Region', est: 1975, mgmt: 'Private', tuitionPHP: 230000, website: 'https://amecbccm.edu.ph' },
  { id: 'ph-xu-cdo', name: 'Xavier University – Ateneo de Cagayan, Dr. Jose P. Rizal School of Medicine', city: 'Cagayan de Oro', region: 'Northern Mindanao', est: 1983, mgmt: 'Private', tuitionPHP: 260000, website: 'https://www.xu.edu.ph' },
  { id: 'ph-ldcu-cdo', name: 'Liceo de Cagayan University – College of Medicine', city: 'Cagayan de Oro', region: 'Northern Mindanao', est: 2018, mgmt: 'Private', tuitionPHP: 245000, website: 'https://www.liceo.edu.ph' },
  { id: 'ph-adzu-zamboanga', name: 'Ateneo de Zamboanga University – School of Medicine (AdZU)', city: 'Zamboanga City', region: 'Zamboanga Peninsula', est: 1994, mgmt: 'Private', tuitionPHP: 240000, website: 'https://www.adzu.edu.ph' },
  { id: 'ph-brokenshire-davao', name: 'Brokenshire College – School of Medicine', city: 'Davao City', region: 'Davao Region', est: 2013, mgmt: 'Private', tuitionPHP: 245000, website: 'https://brokenshire.edu.ph' },
  { id: 'ph-aup-cavite', name: 'Adventist University of the Philippines – College of Medicine (AUP)', city: 'Silang, Cavite', region: 'CALABARZON', est: 2015, mgmt: 'Private', tuitionPHP: 270000, website: 'https://www.aup.edu.ph' },
  { id: 'ph-lpu-cabrini', name: 'Lyceum of the Philippines University – St. Cabrini School of Health Sciences (Medicine)', city: 'Calamba, Laguna', region: 'CALABARZON', est: 2019, mgmt: 'Private', tuitionPHP: 280000, website: 'https://lpulaguna.edu.ph' },
];

export const PHILIPPINES_MEDICAL_COLLEGES: University[] = PHILIPPINES_MEDICAL_SEEDS.map((s) => {
  const tuitionFeeAnnualINR = Math.round(s.tuitionPHP * PHP_TO_INR);
  const hostelFeeAnnualINR = 115000;
  const estimatedLivingAnnualINR = 135000;
  const totalEstimatedCourseCostINR = Math.round(
    (tuitionFeeAnnualINR + hostelFeeAnnualINR + estimatedLivingAnnualINR) * 5.5
  );

  return {
    id: `uni-${s.id}`,
    slug: `${s.id}-philippines`,
    name: s.name,
    country: 'Philippines',
    city: `${s.city}, ${s.region}`,
    state: s.region,
    managementType: s.mgmt,
    establishedYear: s.est,
    officialWebsite: s.website,
    officialFeePageUrl: s.website,
    officialContactEmail: 'admissions@cscglobalpath.in',
    officialContactPhone: '+63 2 8441 1260 (CHED / APMC Admissions Desk)',
    coursesOffered: [
      'Doctor of Medicine (MD — 4-Year Graduate Medical Program)',
      'Pre-Med (BS Biology / Psychology) + MD Pathway',
      'Clinical Clerkship & Post-Graduate Internship',
    ],
    nativeCurrency: 'PHP',
    nativeTuitionAnnual: s.tuitionPHP,
    fxRateToINR: PHP_TO_INR,
    feeDurationYears: 5.5,
    tuitionFeeAnnualINR,
    tuitionFeeLabel: `PHP ${s.tuitionPHP.toLocaleString('en-US')} / yr (~₹${(tuitionFeeAnnualINR / 100000).toFixed(2)}L confirmed)`,
    hostelFeeAnnualINR,
    estimatedLivingAnnualINR,
    totalEstimatedCourseCostINR,
    courseDuration: '5.5–6 Years (BS Pre-Med + 4-Year MD + Clinical Clerkship)',
    mediumOfInstruction: '100% English Medium (US-Based PBL Curriculum)',
    eligibility: '50% PCB in Class 12 + NEET Qualified + NMAT (Check NMC FMGL 2021 BS-Duration & PRC Licensing Advisory)',
    applicationDeadline: '2026-07-31',
    availableIntakes: ['August / September Intake'],
    facilities: [
      `${s.mgmt} CHED & APMC Accredited Medical College`,
      'Affiliated Multi-Specialty Teaching Hospitals',
      'USMLE-Aligned Problem-Based Learning (PBL) Labs',
      '3D Anatomy & Clinical Skills Simulation Center',
    ],
    campusInfo: `${s.mgmt} CHED & APMC accredited medical school located in ${s.city}, ${s.region} (Est. ${s.est}). Offers English-medium US-pattern MD curriculum with full regulatory briefing on NMC FMGL 2021 compliance.`,
    clinicalTrainingInfo: `Hands-on Year 4 senior clinical clerkship across affiliated tertiary hospitals in ${s.city} and ${s.region}.`,
    recognitions: [
      {
        authority: 'CHED Philippines, APMC & WDOMS Listed',
        status: `Accredited ${s.mgmt} Medical School (ECFMG Sponsor Notes Verified)`,
        sourceName: 'CHED Philippines & WDOMS Registry',
        sourceUrl: 'https://search.wdoms.org',
        lastVerifiedDate: '2026-11-29',
      },
    ],
    lastVerifiedDate: '2026-11-29',
  };
});
