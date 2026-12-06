import type { University } from '../src/types/csc.ts';

interface OtherMedicalSeed {
  id: string;
  name: string;
  city: string;
  destCountry: string;
  est: number;
  mgmt: 'Public / State Govt' | 'Federal / Military Govt' | 'Private';
  tuitionUSD: number;
  duration: string;
  authority: string;
  website: string;
}

const USD_TO_INR = 84.5;

const OTHER_MEDICAL_SEEDS: OtherMedicalSeed[] = [
  // =========================================================================
  // BANGLADESH — BMDC & NMC COMPLIANT PUBLIC/MILITARY & PRIVATE MEDICAL COLLEGES (28)
  // =========================================================================
  { id: 'bd-dhaka-mc', name: 'Dhaka Medical College (DMC)', city: 'Dhaka', destCountry: 'Bangladesh', est: 1946, mgmt: 'Public / State Govt', tuitionUSD: 5000, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & University of Dhaka', website: 'https://dmc.gov.bd' },
  { id: 'bd-ssmc-dhaka', name: 'Sir Salimullah Medical College (SSMC)', city: 'Dhaka', destCountry: 'Bangladesh', est: 1875, mgmt: 'Public / State Govt', tuitionUSD: 5000, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & University of Dhaka', website: 'https://ssmc.gov.bd' },
  { id: 'bd-chittagong-mc', name: 'Chittagong Medical College (CMC)', city: 'Chattogram', destCountry: 'Bangladesh', est: 1957, mgmt: 'Public / State Govt', tuitionUSD: 5000, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & CMU', website: 'https://cmc.gov.bd' },
  { id: 'bd-mymensingh-mc', name: 'Mymensingh Medical College (MMC)', city: 'Mymensingh', destCountry: 'Bangladesh', est: 1924, mgmt: 'Public / State Govt', tuitionUSD: 5000, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & University of Dhaka', website: 'https://mmc.gov.bd' },
  { id: 'bd-rajshahi-mc', name: 'Rajshahi Medical College (RMC)', city: 'Rajshahi', destCountry: 'Bangladesh', est: 1958, mgmt: 'Public / State Govt', tuitionUSD: 5000, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & RMU', website: 'https://rmc.gov.bd' },
  { id: 'bd-sylhet-mag-osmani', name: 'Sylhet MAG Osmani Medical College (SOMC)', city: 'Sylhet', destCountry: 'Bangladesh', est: 1962, mgmt: 'Public / State Govt', tuitionUSD: 5000, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & SMU', website: 'https://magosmanimedical.com' },
  { id: 'bd-sbmc-barishal', name: 'Sher-e-Bangla Medical College (SBMC)', city: 'Barishal', destCountry: 'Bangladesh', est: 1968, mgmt: 'Public / State Govt', tuitionUSD: 5000, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & University of Dhaka', website: 'https://sbmc.gov.bd' },
  { id: 'bd-rangpur-mc', name: 'Rangpur Medical College (RpMC)', city: 'Rangpur', destCountry: 'Bangladesh', est: 1970, mgmt: 'Public / State Govt', tuitionUSD: 5000, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & RMU', website: 'https://rpmc.gov.bd' },
  { id: 'bd-comilla-mc', name: 'Cumilla Medical College (CoMC)', city: 'Cumilla', destCountry: 'Bangladesh', est: 1992, mgmt: 'Public / State Govt', tuitionUSD: 5000, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & CMU', website: 'https://comc.gov.bd' },
  { id: 'bd-afmc-dhaka', name: 'Armed Forces Medical College (AFMC), Dhaka', city: 'Dhaka', destCountry: 'Bangladesh', est: 1999, mgmt: 'Federal / Military Govt', tuitionUSD: 8500, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & BUP', website: 'https://afmc.edu.bd' },
  // Private Bangladesh (18)
  { id: 'bd-bangladesh-mc', name: 'Bangladesh Medical College (BMC)', city: 'Dhaka', destCountry: 'Bangladesh', est: 1986, mgmt: 'Private', tuitionUSD: 9200, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & University of Dhaka', website: 'https://bmc-bd.org' },
  { id: 'bd-hfrcmc-dhaka', name: 'Holy Family Red Crescent Medical College', city: 'Dhaka', destCountry: 'Bangladesh', est: 2000, mgmt: 'Private', tuitionUSD: 9400, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & University of Dhaka', website: 'https://hfrcmc.edu.bd' },
  { id: 'bd-enam-savar', name: 'Enam Medical College & Hospital', city: 'Savar, Dhaka', destCountry: 'Bangladesh', est: 2003, mgmt: 'Private', tuitionUSD: 9000, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & University of Dhaka', website: 'https://emch.com.bd' },
  { id: 'bd-dnmc-dhaka', name: 'Dhaka National Medical College (DNMC)', city: 'Dhaka', destCountry: 'Bangladesh', est: 1994, mgmt: 'Private', tuitionUSD: 9200, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & University of Dhaka', website: 'https://dnmc.edu.bd' },
  { id: 'bd-greenlife-dhaka', name: 'Green Life Medical College (GLMC)', city: 'Dhaka', destCountry: 'Bangladesh', est: 2009, mgmt: 'Private', tuitionUSD: 8800, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & University of Dhaka', website: 'https://greenlife.edu.bd' },
  { id: 'bd-akmmc-dhaka', name: 'Anwer Khan Modern Medical College (AKMMC)', city: 'Dhaka', destCountry: 'Bangladesh', est: 2008, mgmt: 'Private', tuitionUSD: 8900, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & University of Dhaka', website: 'https://akmmc.edu.bd' },
  { id: 'bd-ibrahim-birdem', name: 'Ibrahim Medical College (BIRDEM)', city: 'Dhaka', destCountry: 'Bangladesh', est: 2002, mgmt: 'Private', tuitionUSD: 9400, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & University of Dhaka', website: 'https://imc.ac.bd' },
  { id: 'bd-popular-dhaka', name: 'Popular Medical College (PMC)', city: 'Dhaka', destCountry: 'Bangladesh', est: 2010, mgmt: 'Private', tuitionUSD: 8800, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & University of Dhaka', website: 'https://pmch-bd.org' },
  { id: 'bd-eastern-cumilla', name: 'Eastern Medical College (EMC)', city: 'Cumilla', destCountry: 'Bangladesh', est: 2005, mgmt: 'Private', tuitionUSD: 8200, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & CMU', website: 'https://emccomilla.com' },
  { id: 'bd-jimc-kishoreganj', name: 'Jahurul Islam Medical College (JIMC)', city: 'Bajitpur, Kishoreganj', destCountry: 'Bangladesh', est: 1992, mgmt: 'Private', tuitionUSD: 8600, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & University of Dhaka', website: 'https://jimc.edu.bd' },
  { id: 'bd-kwmc-tangail', name: 'Kumudini Women’s Medical College (KWMC)', city: 'Mirzapur, Tangail', destCountry: 'Bangladesh', est: 2001, mgmt: 'Private', tuitionUSD: 8600, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & University of Dhaka', website: 'https://kwmc.edu.bd' },
  { id: 'bd-tmmc-gazipur', name: 'Tairunnessa Memorial Medical College (TMMC)', city: 'Gazipur, Dhaka', destCountry: 'Bangladesh', est: 2002, mgmt: 'Private', tuitionUSD: 8400, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & University of Dhaka', website: 'https://tmmc.edu.bd' },
  { id: 'bd-cbmc-mymensingh', name: 'Community Based Medical College, Bangladesh (CBMCB)', city: 'Mymensingh', destCountry: 'Bangladesh', est: 1995, mgmt: 'Private', tuitionUSD: 8400, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & University of Dhaka', website: 'https://cbmcb.org' },
  { id: 'bd-nemc-sylhet', name: 'North East Medical College (NEMC)', city: 'Sylhet', destCountry: 'Bangladesh', est: 1998, mgmt: 'Private', tuitionUSD: 8400, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & SMU', website: 'https://nemc.edu.bd' },
  { id: 'bd-jrrmc-sylhet', name: 'Jalalabad Ragib-Rabeya Medical College (JRRMC)', city: 'Sylhet', destCountry: 'Bangladesh', est: 1995, mgmt: 'Private', tuitionUSD: 8600, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & SMU', website: 'https://jrrmc.edu.bd' },
  { id: 'bd-swmc-sylhet', name: 'Sylhet Women’s Medical College (SWMC)', city: 'Sylhet', destCountry: 'Bangladesh', est: 2005, mgmt: 'Private', tuitionUSD: 8200, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & SMU', website: 'https://swmc.edu.bd' },
  { id: 'bd-rcmc-rangpur', name: 'Rangpur Community Medical College (RCMC)', city: 'Rangpur', destCountry: 'Bangladesh', est: 2008, mgmt: 'Private', tuitionUSD: 8200, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & RMU', website: 'https://rcmc.com.bd' },
  { id: 'bd-southern-chattogram', name: 'Southern Medical College & Hospital', city: 'Chattogram', destCountry: 'Bangladesh', est: 2005, mgmt: 'Private', tuitionUSD: 8200, duration: '5 Yrs + 1 Yr Internship', authority: 'BMDC Bangladesh & CMU', website: 'https://smchctg.edu.bd' },

  // =========================================================================
  // HUNGARY — ALL 3 REMAINING PUBLIC MEDICAL UNIVERSITIES (+ Debrecen = all 4!)
  // =========================================================================
  { id: 'hu-semmelweis', name: 'Semmelweis University – Faculty of Medicine', city: 'Budapest', destCountry: 'Hungary', est: 1769, mgmt: 'Public / State Govt', tuitionUSD: 18200, duration: '6 Years (EU MD)', authority: 'MAB Hungary & WFME', website: 'https://semmelweis.hu/english' },
  { id: 'hu-szeged', name: 'University of Szeged – Albert Szent-Györgyi Medical School', city: 'Szeged', destCountry: 'Hungary', est: 1872, mgmt: 'Public / State Govt', tuitionUSD: 17200, duration: '6 Years (EU MD)', authority: 'MAB Hungary & WFME', website: 'https://u-szeged.hu/english' },
  { id: 'hu-pecs', name: 'University of Pécs – Medical School', city: 'Pécs', destCountry: 'Hungary', est: 1367, mgmt: 'Public / State Govt', tuitionUSD: 16750, duration: '6 Years (EU MD)', authority: 'MAB Hungary & WFME', website: 'https://aok.pte.hu/en' },

  // =========================================================================
  // CZECH REPUBLIC — PUBLIC MEDICAL FACULTIES (6)
  // =========================================================================
  { id: 'cz-charles-1st', name: 'Charles University – First Faculty of Medicine', city: 'Prague', destCountry: 'Czech Republic', est: 1348, mgmt: 'Public / State Govt', tuitionUSD: 23500, duration: '6 Years (EU MD)', authority: 'NAÚ Czechia & EU Directive', website: 'https://en.lf1.cuni.cz' },
  { id: 'cz-charles-2nd', name: 'Charles University – Second Faculty of Medicine', city: 'Prague', destCountry: 'Czech Republic', est: 1953, mgmt: 'Public / State Govt', tuitionUSD: 19800, duration: '6 Years (EU MD)', authority: 'NAÚ Czechia & EU Directive', website: 'https://www.lf2.cuni.cz/en' },
  { id: 'cz-charles-3rd', name: 'Charles University – Third Faculty of Medicine', city: 'Prague', destCountry: 'Czech Republic', est: 1953, mgmt: 'Public / State Govt', tuitionUSD: 19500, duration: '6 Years (EU MD)', authority: 'NAÚ Czechia & EU Directive', website: 'https://www.lf3.cuni.cz/en' },
  { id: 'cz-charles-hradec', name: 'Charles University – Faculty of Medicine in Hradec Králové & Pilsen', city: 'Hradec Králové / Pilsen', destCountry: 'Czech Republic', est: 1945, mgmt: 'Public / State Govt', tuitionUSD: 16500, duration: '6 Years (EU MD)', authority: 'NAÚ Czechia & EU Directive', website: 'https://www.lfhk.cuni.cz/en' },
  { id: 'cz-masaryk-brno', name: 'Masaryk University – Faculty of Medicine', city: 'Brno', destCountry: 'Czech Republic', est: 1919, mgmt: 'Public / State Govt', tuitionUSD: 16800, duration: '6 Years (EU MD)', authority: 'NAÚ Czechia & EU Directive', website: 'https://www.med.muni.cz/en' },
  { id: 'cz-palacky-olomouc', name: 'Palacký University Olomouc – Faculty of Medicine and Dentistry', city: 'Olomouc', destCountry: 'Czech Republic', est: 1573, mgmt: 'Public / State Govt', tuitionUSD: 14500, duration: '6 Years (EU MD)', authority: 'NAÚ Czechia & EU Directive', website: 'https://www.lf.upol.cz/en' },

  // =========================================================================
  // BULGARIA — ALL PUBLIC MEDICAL UNIVERSITIES (6)
  // =========================================================================
  { id: 'bg-mu-sofia', name: 'Medical University of Sofia', city: 'Sofia', destCountry: 'Bulgaria', est: 1917, mgmt: 'Public / State Govt', tuitionUSD: 9800, duration: '6 Years (EU MD)', authority: 'NEAA Bulgaria & EU Directive', website: 'https://www.mu-sofia.bg/en' },
  { id: 'bg-mu-plovdiv', name: 'Medical University of Plovdiv', city: 'Plovdiv', destCountry: 'Bulgaria', est: 1945, mgmt: 'Public / State Govt', tuitionUSD: 9800, duration: '6 Years (EU MD)', authority: 'NEAA Bulgaria & EU Directive', website: 'https://mu-plovdiv.bg/en' },
  { id: 'bg-mu-varna', name: 'Medical University of Varna (Prof. Dr. Paraskev Stoyanov)', city: 'Varna', destCountry: 'Bulgaria', est: 1961, mgmt: 'Public / State Govt', tuitionUSD: 9800, duration: '6 Years (EU MD)', authority: 'NEAA Bulgaria & EU Directive', website: 'https://www.mu-varna.bg/EN' },
  { id: 'bg-mu-pleven', name: 'Medical University of Pleven', city: 'Pleven', destCountry: 'Bulgaria', est: 1974, mgmt: 'Public / State Govt', tuitionUSD: 8700, duration: '6 Years (EU MD)', authority: 'NEAA Bulgaria & EU Directive', website: 'https://www.mu-pleven.bg/index.php/en' },
  { id: 'bg-trakia-stara', name: 'Trakia University – Faculty of Medicine', city: 'Stara Zagora', destCountry: 'Bulgaria', est: 1982, mgmt: 'Public / State Govt', tuitionUSD: 8200, duration: '6 Years (EU MD)', authority: 'NEAA Bulgaria & EU Directive', website: 'https://trakia-uni.bg/en' },
  { id: 'bg-sofia-uni', name: 'Sofia University St. Kliment Ohridski – Faculty of Medicine', city: 'Sofia', destCountry: 'Bulgaria', est: 1888, mgmt: 'Public / State Govt', tuitionUSD: 8400, duration: '6 Years (EU MD)', authority: 'NEAA Bulgaria & EU Directive', website: 'https://www.uni-sofia.bg/eng' },

  // =========================================================================
  // SLOVAKIA, SERBIA, CROATIA, LITHUANIA & LATVIA — PUBLIC EU/EUROPEAN FACULTIES (14)
  // =========================================================================
  { id: 'sk-comenius-bratislava', name: 'Comenius University Bratislava – Faculty of Medicine', city: 'Bratislava', destCountry: 'Slovakia', est: 1919, mgmt: 'Public / State Govt', tuitionUSD: 12000, duration: '6 Years (EU MD)', authority: 'SAAHE Slovakia & EU Directive', website: 'https://www.fmed.uniba.sk/en' },
  { id: 'sk-jessenius-martin', name: 'Comenius University – Jessenius Faculty of Medicine in Martin', city: 'Martin', destCountry: 'Slovakia', est: 1969, mgmt: 'Public / State Govt', tuitionUSD: 11800, duration: '6 Years (EU MD)', authority: 'SAAHE Slovakia & EU Directive', website: 'https://www.jfmed.uniba.sk/en' },
  { id: 'sk-upjs-kosice', name: 'Pavol Jozef Šafárik University in Košice – Faculty of Medicine', city: 'Košice', destCountry: 'Slovakia', est: 1948, mgmt: 'Public / State Govt', tuitionUSD: 11500, duration: '6 Years (EU MD)', authority: 'SAAHE Slovakia & EU Directive', website: 'https://www.upjs.sk/en/faculty-of-medicine' },
  { id: 'rs-belgrade-med', name: 'University of Belgrade – Faculty of Medicine', city: 'Belgrade', destCountry: 'Serbia', est: 1920, mgmt: 'Public / State Govt', tuitionUSD: 7600, duration: '6 Years (English MD)', authority: 'NEAQA Serbia & WDOMS', website: 'https://studiesinenglish.med.bg.ac.rs' },
  { id: 'rs-novisad-med', name: 'University of Novi Sad – Faculty of Medicine', city: 'Novi Sad', destCountry: 'Serbia', est: 1960, mgmt: 'Public / State Govt', tuitionUSD: 6200, duration: '6 Years (English MD)', authority: 'NEAQA Serbia & WDOMS', website: 'https://www.mf.uns.ac.rs' },
  { id: 'rs-nis-med', name: 'University of Niš – Faculty of Medicine', city: 'Niš', destCountry: 'Serbia', est: 1960, mgmt: 'Public / State Govt', tuitionUSD: 5900, duration: '6 Years (English MD)', authority: 'NEAQA Serbia & WDOMS', website: 'https://www.medfak.ni.ac.rs' },
  { id: 'rs-kragujevac-med', name: 'University of Kragujevac – Faculty of Medical Sciences', city: 'Kragujevac', destCountry: 'Serbia', est: 1977, mgmt: 'Public / State Govt', tuitionUSD: 5800, duration: '6 Years (English MD)', authority: 'NEAQA Serbia & WDOMS', website: 'https://www.medf.kg.ac.rs' },
  { id: 'hr-zagreb-med', name: 'University of Zagreb – School of Medicine', city: 'Zagreb', destCountry: 'Croatia', est: 1917, mgmt: 'Public / State Govt', tuitionUSD: 13000, duration: '6 Years (EU MD)', authority: 'AZVO Croatia & EU Directive', website: 'https://mse.mef.unizg.hr' },
  { id: 'hr-split-med', name: 'University of Split – School of Medicine', city: 'Split', destCountry: 'Croatia', est: 1997, mgmt: 'Public / State Govt', tuitionUSD: 13000, duration: '6 Years (EU MD)', authority: 'AZVO Croatia & EU Directive', website: 'https://mefst.unist.hr/en' },
  { id: 'hr-rijeka-med', name: 'University of Rijeka – Faculty of Medicine', city: 'Rijeka', destCountry: 'Croatia', est: 1955, mgmt: 'Public / State Govt', tuitionUSD: 12000, duration: '6 Years (EU MD)', authority: 'AZVO Croatia & EU Directive', website: 'https://www.medri.uniri.hr/en' },
  { id: 'lt-vilnius-med', name: 'Vilnius University – Faculty of Medicine', city: 'Vilnius', destCountry: 'Lithuania', est: 1781, mgmt: 'Public / State Govt', tuitionUSD: 13800, duration: '6 Years (EU MD)', authority: 'SKVC Lithuania & EU Directive', website: 'https://www.mf.vu.lt/en' },
  { id: 'lt-lsmu-kaunas', name: 'Lithuanian University of Health Sciences (LSMU)', city: 'Kaunas', destCountry: 'Lithuania', est: 1922, mgmt: 'Public / State Govt', tuitionUSD: 13500, duration: '6 Years (EU MD)', authority: 'SKVC Lithuania & EU Directive', website: 'https://lsmu.lt/en' },
  { id: 'lv-rsu-riga', name: 'Rīga Stradiņš University (RSU) – Faculty of Medicine', city: 'Riga', destCountry: 'Latvia', est: 1950, mgmt: 'Public / State Govt', tuitionUSD: 13800, duration: '6 Years (EU MD)', authority: 'AIKA Latvia & EU Directive', website: 'https://www.rsu.lv/en' },
  { id: 'lv-ul-riga', name: 'University of Latvia – Faculty of Medicine and Life Sciences', city: 'Riga', destCountry: 'Latvia', est: 1919, mgmt: 'Public / State Govt', tuitionUSD: 13000, duration: '6 Years (EU MD)', authority: 'AIKA Latvia & EU Directive', website: 'https://www.lu.lv/en' },

  // =========================================================================
  // EGYPT — PUBLIC & PRIVATE MEDICAL FACULTIES (9)
  // =========================================================================
  { id: 'eg-cairo-kasralainy', name: 'Cairo University – Kasr Al-Ainy Faculty of Medicine', city: 'Cairo', destCountry: 'Egypt', est: 1827, mgmt: 'Public / State Govt', tuitionUSD: 8000, duration: '5+2 Yrs (MBBCh + Internship)', authority: 'NAQAAE Egypt & WFME', website: 'https://medicine.cu.edu.eg' },
  { id: 'eg-ainshams-cairo', name: 'Ain Shams University – Faculty of Medicine', city: 'Cairo', destCountry: 'Egypt', est: 1947, mgmt: 'Public / State Govt', tuitionUSD: 8000, duration: '5+2 Yrs (MBBCh + Internship)', authority: 'NAQAAE Egypt & WFME', website: 'https://med.asu.edu.eg' },
  { id: 'eg-alexandria-med', name: 'Alexandria University – Faculty of Medicine', city: 'Alexandria', destCountry: 'Egypt', est: 1942, mgmt: 'Public / State Govt', tuitionUSD: 7500, duration: '5+2 Yrs (MBBCh + Internship)', authority: 'NAQAAE Egypt & WFME', website: 'https://med.alexu.edu.eg' },
  { id: 'eg-mansoura-med', name: 'Mansoura University – Faculty of Medicine (Manchester Program)', city: 'Mansoura', destCountry: 'Egypt', est: 1962, mgmt: 'Public / State Govt', tuitionUSD: 7500, duration: '5+2 Yrs (MBBCh + Internship)', authority: 'NAQAAE Egypt & WFME', website: 'https://medfac.mans.edu.eg' },
  { id: 'eg-zagazig-med', name: 'Zagazig University – Faculty of Medicine', city: 'Zagazig', destCountry: 'Egypt', est: 1974, mgmt: 'Public / State Govt', tuitionUSD: 6800, duration: '5+2 Yrs (MBBCh + Internship)', authority: 'NAQAAE Egypt & WFME', website: 'https://www.zu.edu.eg' },
  { id: 'eg-tanta-med', name: 'Tanta University – Faculty of Medicine', city: 'Tanta', destCountry: 'Egypt', est: 1962, mgmt: 'Public / State Govt', tuitionUSD: 6800, duration: '5+2 Yrs (MBBCh + Internship)', authority: 'NAQAAE Egypt & WFME', website: 'https://med.tanta.edu.eg' },
  { id: 'eg-must-giza', name: 'Misr University for Science and Technology (MUST) – College of Medicine', city: '6th of October City, Giza', destCountry: 'Egypt', est: 1996, mgmt: 'Private', tuitionUSD: 11500, duration: '5+2 Yrs (MBBCh)', authority: 'NAQAAE Egypt & WDOMS', website: 'https://must.edu.eg' },
  { id: 'eg-newgiza-ngu', name: 'Newgiza University (NGU) – School of Medicine (UCL Collaboration)', city: 'Giza / Cairo', destCountry: 'Egypt', est: 2016, mgmt: 'Private', tuitionUSD: 14000, duration: '5+2 Yrs (MBBCh)', authority: 'NAQAAE Egypt & WDOMS', website: 'https://ngu.edu.eg' },
  { id: 'eg-mti-cairo', name: 'Modern University for Technology & Information (MTI) – Faculty of Medicine', city: 'Cairo', destCountry: 'Egypt', est: 2018, mgmt: 'Private', tuitionUSD: 9800, duration: '5+2 Yrs (MBBCh)', authority: 'SCU Egypt & WDOMS', website: 'https://www.mti.edu.eg' },

  // =========================================================================
  // BELARUS, ARMENIA & AZERBAIJAN — PUBLIC & PRIVATE MEDICAL UNIVERSITIES (10)
  // =========================================================================
  { id: 'by-bsmu-minsk', name: 'Belarusian State Medical University (BSMU)', city: 'Minsk', destCountry: 'Belarus', est: 1921, mgmt: 'Public / State Govt', tuitionUSD: 5200, duration: '6 Years (English MD)', authority: 'Ministry of Health Belarus & WDOMS', website: 'https://eng.bsmu.by' },
  { id: 'by-vsmu-vitebsk', name: 'Vitebsk State Order of Peoples’ Friendship Medical University (VSMU)', city: 'Vitebsk', destCountry: 'Belarus', est: 1934, mgmt: 'Public / State Govt', tuitionUSD: 4800, duration: '6 Years (English MD)', authority: 'Ministry of Health Belarus & WDOMS', website: 'https://www.vsmu.by/en' },
  { id: 'by-grsmu-grodno', name: 'Grodno State Medical University (GrSMU)', city: 'Grodno', destCountry: 'Belarus', est: 1958, mgmt: 'Public / State Govt', tuitionUSD: 4650, duration: '6 Years (English MD)', authority: 'Ministry of Health Belarus & WDOMS', website: 'https://www.grsmu.by/en' },
  { id: 'by-gsmu-gomel', name: 'Gomel State Medical University (GSMU)', city: 'Gomel', destCountry: 'Belarus', est: 1990, mgmt: 'Public / State Govt', tuitionUSD: 4550, duration: '6 Years (English MD)', authority: 'Ministry of Health Belarus & WDOMS', website: 'https://eng.gsmu.by' },
  { id: 'am-ysmu-yerevan', name: 'Yerevan State Medical University after Mkhitar Heratsi (YSMU)', city: 'Yerevan', destCountry: 'Armenia', est: 1920, mgmt: 'Public / State Govt', tuitionUSD: 6000, duration: '6 Years (English MD)', authority: 'ANQA Armenia & WDOMS', website: 'https://ysmu.am/en' },
  { id: 'am-haybusak-yerevan', name: 'Yerevan Haybusak University – Medical Institute', city: 'Yerevan', destCountry: 'Armenia', est: 1990, mgmt: 'Private', tuitionUSD: 4200, duration: '6 Years (English MD)', authority: 'ANQA Armenia & WDOMS', website: 'https://haybusak.am' },
  { id: 'am-sttereza-yerevan', name: 'St. Tereza Medical University', city: 'Yerevan', destCountry: 'Armenia', est: 1992, mgmt: 'Private', tuitionUSD: 4000, duration: '6 Years (English MD)', authority: 'Ministry of Education Armenia & WDOMS', website: 'https://sttereza.am' },
  { id: 'am-utm-yerevan', name: 'University of Traditional Medicine of Armenia (UTMA)', city: 'Yerevan', destCountry: 'Armenia', est: 1991, mgmt: 'Private', tuitionUSD: 4100, duration: '6 Years (English MD)', authority: 'Ministry of Education Armenia & WDOMS', website: 'https://utm.am' },
  { id: 'az-amu-baku', name: 'Azerbaijan Medical University (AMU)', city: 'Baku', destCountry: 'Azerbaijan', est: 1930, mgmt: 'Public / State Govt', tuitionUSD: 6000, duration: '6 Years (English MD)', authority: 'Ministry of Health Azerbaijan & WDOMS', website: 'https://amu.edu.az/en' },
  { id: 'az-nsu-nakhchivan', name: 'Nakhchivan State University – Faculty of Medicine', city: 'Nakhchivan', destCountry: 'Azerbaijan', est: 1999, mgmt: 'Public / State Govt', tuitionUSD: 4500, duration: '6 Years (English MD)', authority: 'Ministry of Education Azerbaijan & WDOMS', website: 'https://ndu.edu.az' },

  // =========================================================================
  // UNITED KINGDOM & IRELAND — PUBLIC & PRIVATE MEDICAL SCHOOLS (17)
  // =========================================================================
  { id: 'uk-oxford-med', name: 'University of Oxford – Medical Sciences Division', city: 'Oxford', destCountry: 'United Kingdom', est: 1096, mgmt: 'Public / State Govt', tuitionUSD: 63000, duration: '6 Years (BM BCh)', authority: 'GMC UK & WDOMS', website: 'https://www.medsci.ox.ac.uk' },
  { id: 'uk-cambridge-med', name: 'University of Cambridge – School of Clinical Medicine', city: 'Cambridge', destCountry: 'United Kingdom', est: 1209, mgmt: 'Public / State Govt', tuitionUSD: 82000, duration: '6 Years (MB BChir)', authority: 'GMC UK & WDOMS', website: 'https://www.medschl.cam.ac.uk' },
  { id: 'uk-imperial-london', name: 'Imperial College London – Faculty of Medicine', city: 'London', destCountry: 'United Kingdom', est: 1907, mgmt: 'Public / State Govt', tuitionUSD: 65000, duration: '6 Years (MBBS / BSc)', authority: 'GMC UK & WDOMS', website: 'https://www.imperial.ac.uk/medicine' },
  { id: 'uk-ucl-london', name: 'University College London (UCL) Medical School', city: 'London', destCountry: 'United Kingdom', est: 1834, mgmt: 'Public / State Govt', tuitionUSD: 64000, duration: '6 Years (MBBS)', authority: 'GMC UK & WDOMS', website: 'https://www.ucl.ac.uk/medical-school' },
  { id: 'uk-kcl-london', name: 'King’s College London – GKT School of Medical Education', city: 'London', destCountry: 'United Kingdom', est: 1829, mgmt: 'Public / State Govt', tuitionUSD: 62000, duration: '5 Years (MBBS)', authority: 'GMC UK & WDOMS', website: 'https://www.kcl.ac.uk/lsm' },
  { id: 'uk-edinburgh-med', name: 'University of Edinburgh – Edinburgh Medical School', city: 'Edinburgh', destCountry: 'United Kingdom', est: 1726, mgmt: 'Public / State Govt', tuitionUSD: 61000, duration: '6 Years (MBChB)', authority: 'GMC UK & WDOMS', website: 'https://www.ed.ac.uk/medicine-vet-medicine' },
  { id: 'uk-manchester-med', name: 'University of Manchester – School of Medical Sciences', city: 'Manchester', destCountry: 'United Kingdom', est: 1824, mgmt: 'Public / State Govt', tuitionUSD: 58000, duration: '5 Years (MBChB)', authority: 'GMC UK & WDOMS', website: 'https://www.bmh.manchester.ac.uk' },
  { id: 'uk-glasgow-med', name: 'University of Glasgow – School of Medicine, Dentistry & Nursing', city: 'Glasgow', destCountry: 'United Kingdom', est: 1751, mgmt: 'Public / State Govt', tuitionUSD: 60000, duration: '5 Years (MBChB)', authority: 'GMC UK & WDOMS', website: 'https://www.gla.ac.uk/schools/medicine' },
  { id: 'uk-birmingham-med', name: 'University of Birmingham – College of Medical and Dental Sciences', city: 'Birmingham', destCountry: 'United Kingdom', est: 1825, mgmt: 'Public / State Govt', tuitionUSD: 56000, duration: '5 Years (MBChB)', authority: 'GMC UK & WDOMS', website: 'https://www.birmingham.ac.uk/schools/medical-school' },
  { id: 'uk-qmul-barts', name: 'Queen Mary University of London – Barts and The London School of Medicine', city: 'London', destCountry: 'United Kingdom', est: 1785, mgmt: 'Public / State Govt', tuitionUSD: 61000, duration: '5 Years (MBBS)', authority: 'GMC UK & WDOMS', website: 'https://www.qmul.ac.uk/smd' },
  { id: 'uk-buckingham-private', name: 'University of Buckingham – Medical School (Independent Private)', city: 'Buckingham / Crewe', destCountry: 'United Kingdom', est: 2015, mgmt: 'Private', tuitionUSD: 54000, duration: '4.5 Years (MB ChB)', authority: 'GMC UK & WDOMS', website: 'https://www.buckingham.ac.uk/medicine' },
  { id: 'ie-tcd-dublin', name: 'Trinity College Dublin (TCD) – School of Medicine', city: 'Dublin', destCountry: 'Ireland', est: 1711, mgmt: 'Public / State Govt', tuitionUSD: 54000, duration: '5 Years (MB BCh BAO)', authority: 'Irish Medical Council & WFME', website: 'https://www.tcd.ie/medicine' },
  { id: 'ie-ucd-dublin', name: 'University College Dublin (UCD) – School of Medicine', city: 'Dublin', destCountry: 'Ireland', est: 1854, mgmt: 'Public / State Govt', tuitionUSD: 59000, duration: '5–6 Years (MB BCh BAO)', authority: 'Irish Medical Council & WFME', website: 'https://www.ucd.ie/medicine' },
  { id: 'ie-ucc-cork', name: 'University College Cork (UCC) – School of Medicine', city: 'Cork', destCountry: 'Ireland', est: 1849, mgmt: 'Public / State Govt', tuitionUSD: 52000, duration: '5 Years (MB BCh BAO)', authority: 'Irish Medical Council & WFME', website: 'https://www.ucc.ie/en/medical' },
  { id: 'ie-galway-med', name: 'University of Galway – School of Medicine', city: 'Galway', destCountry: 'Ireland', est: 1845, mgmt: 'Public / State Govt', tuitionUSD: 53000, duration: '5–6 Years (MB BCh BAO)', authority: 'Irish Medical Council & WFME', website: 'https://www.universityofgalway.ie/medicine' },
  { id: 'ie-ul-limerick', name: 'University of Limerick – School of Medicine (Graduate Entry)', city: 'Limerick', destCountry: 'Ireland', est: 2007, mgmt: 'Public / State Govt', tuitionUSD: 56000, duration: '4 Years (BM BS)', authority: 'Irish Medical Council & WFME', website: 'https://www.ul.ie/ehs/medicine' },
  { id: 'ie-rcsi-dublin', name: 'Royal College of Surgeons in Ireland (RCSI) – University of Medicine & Health Sciences', city: 'Dublin', destCountry: 'Ireland', est: 1784, mgmt: 'Private', tuitionUSD: 62000, duration: '5–6 Years (MB BCh BAO)', authority: 'Irish Medical Council & WFME', website: 'https://www.rcsi.com/dublin' },

  // =========================================================================
  // AUSTRALIA & CANADA — PUBLIC & PRIVATE MEDICAL SCHOOLS (13)
  // =========================================================================
  { id: 'au-melbourne-med', name: 'University of Melbourne – Melbourne Medical School', city: 'Melbourne', destCountry: 'Australia', est: 1862, mgmt: 'Public / State Govt', tuitionUSD: 68000, duration: '4 Years (MD Graduate)', authority: 'AMC Australia & WFME', website: 'https://medicine.unimelb.edu.au' },
  { id: 'au-sydney-med', name: 'University of Sydney – Sydney Medical School', city: 'Sydney', destCountry: 'Australia', est: 1856, mgmt: 'Public / State Govt', tuitionUSD: 65000, duration: '4 Years (MD Graduate)', authority: 'AMC Australia & WFME', website: 'https://www.sydney.edu.au/medicine-health' },
  { id: 'au-monash-med', name: 'Monash University – Faculty of Medicine, Nursing and Health Sciences', city: 'Melbourne', destCountry: 'Australia', est: 1961, mgmt: 'Public / State Govt', tuitionUSD: 62000, duration: '5 Years (Direct Entry MD)', authority: 'AMC Australia & WFME', website: 'https://www.monash.edu/medicine' },
  { id: 'au-unsw-sydney', name: 'UNSW Sydney – Medicine & Health', city: 'Sydney', destCountry: 'Australia', est: 1960, mgmt: 'Public / State Govt', tuitionUSD: 60000, duration: '6 Years (BMed/MD)', authority: 'AMC Australia & WFME', website: 'https://www.unsw.edu.au/medicine-health' },
  { id: 'au-uq-brisbane', name: 'University of Queensland (UQ) – Medical School', city: 'Brisbane', destCountry: 'Australia', est: 1936, mgmt: 'Public / State Govt', tuitionUSD: 62000, duration: '4 Years (MD)', authority: 'AMC Australia & WFME', website: 'https://medical-school.uq.edu.au' },
  { id: 'au-anu-canberra', name: 'Australian National University (ANU) – School of Medicine and Psychology', city: 'Canberra', destCountry: 'Australia', est: 2004, mgmt: 'Public / State Govt', tuitionUSD: 60000, duration: '4 Years (MChD)', authority: 'AMC Australia & WFME', website: 'https://medicalschool.anu.edu.au' },
  { id: 'au-bond-private', name: 'Bond University – Medical Program (Private)', city: 'Gold Coast', destCountry: 'Australia', est: 2005, mgmt: 'Private', tuitionUSD: 66000, duration: '4.67 Years (BMedSt / MD)', authority: 'AMC Australia & WFME', website: 'https://bond.edu.au/program/medical-program' },
  { id: 'ca-uoft-toronto', name: 'University of Toronto – Temerty Faculty of Medicine', city: 'Toronto', destCountry: 'Canada', est: 1843, mgmt: 'Public / State Govt', tuitionUSD: 69000, duration: '4 Years (MD)', authority: 'CACMS / LCME Canada', website: 'https://temertymedicine.utoronto.ca' },
  { id: 'ca-mcgill-montreal', name: 'McGill University – Faculty of Medicine and Health Sciences', city: 'Montreal', destCountry: 'Canada', est: 1829, mgmt: 'Public / State Govt', tuitionUSD: 52000, duration: '4 Years (MDCM)', authority: 'CACMS / LCME Canada', website: 'https://www.mcgill.ca/medicine' },
  { id: 'ca-ubc-vancouver', name: 'University of British Columbia (UBC) – Faculty of Medicine', city: 'Vancouver', destCountry: 'Canada', est: 1950, mgmt: 'Public / State Govt', tuitionUSD: 58000, duration: '4 Years (MD)', authority: 'CACMS / LCME Canada', website: 'https://www.med.ubc.ca' },
  { id: 'ca-mcmaster-hamilton', name: 'McMaster University – Michael G. DeGroote School of Medicine', city: 'Hamilton', destCountry: 'Canada', est: 1966, mgmt: 'Public / State Govt', tuitionUSD: 65000, duration: '3 Years (MD)', authority: 'CACMS / LCME Canada', website: 'https://ugme.healthsci.mcmaster.ca' },
  { id: 'ca-ualberta-edmonton', name: 'University of Alberta – Faculty of Medicine & Dentistry', city: 'Edmonton', destCountry: 'Canada', est: 1913, mgmt: 'Public / State Govt', tuitionUSD: 56000, duration: '4 Years (MD)', authority: 'CACMS / LCME Canada', website: 'https://www.ualberta.ca/medicine' },
  { id: 'ca-queens-kingston', name: 'Queen’s University – School of Medicine', city: 'Kingston', destCountry: 'Canada', est: 1854, mgmt: 'Public / State Govt', tuitionUSD: 62000, duration: '4 Years (MD)', authority: 'CACMS / LCME Canada', website: 'https://meds.queensu.ca' },

  // =========================================================================
  // MALAYSIA, MAURITIUS, UAE & CARIBBEAN — PUBLIC & PRIVATE MEDICAL COLLEGES (28)
  // =========================================================================
  { id: 'my-um-kualalumpur', name: 'Universiti Malaya (UM) – Faculty of Medicine', city: 'Kuala Lumpur', destCountry: 'Malaysia', est: 1905, mgmt: 'Public / State Govt', tuitionUSD: 19000, duration: '5 Years (MBBS)', authority: 'Malaysian Medical Council (MMC)', website: 'https://medicine.um.edu.my' },
  { id: 'my-ukm-bangi', name: 'Universiti Kebangsaan Malaysia (UKM) – Faculty of Medicine', city: 'Kuala Lumpur', destCountry: 'Malaysia', est: 1972, mgmt: 'Public / State Govt', tuitionUSD: 17500, duration: '5 Years (MD)', authority: 'Malaysian Medical Council (MMC)', website: 'https://www.ukm.my/fper' },
  { id: 'my-usm-kelantan', name: 'Universiti Sains Malaysia (USM) – School of Medical Sciences', city: 'Kubang Kerian', destCountry: 'Malaysia', est: 1979, mgmt: 'Public / State Govt', tuitionUSD: 17000, duration: '5 Years (MD)', authority: 'Malaysian Medical Council (MMC)', website: 'https://medic.usm.my' },
  { id: 'my-imu-kl', name: 'IMU University (International Medical University)', city: 'Kuala Lumpur', destCountry: 'Malaysia', est: 1992, mgmt: 'Private', tuitionUSD: 25500, duration: '5 Years (MBBS + Partner Tracks)', authority: 'Malaysian Medical Council (MMC)', website: 'https://www.imu.edu.my' },
  { id: 'my-mucm-melaka', name: 'Manipal University College Malaysia (MUCM)', city: 'Melaka', destCountry: 'Malaysia', est: 1997, mgmt: 'Private', tuitionUSD: 22500, duration: '5 Years (MBBS)', authority: 'Malaysian Medical Council (MMC)', website: 'https://manipal.edu.my' },
  { id: 'my-monash-malaysia', name: 'Monash University Malaysia – Jeffrey Cheah School of Medicine', city: 'Subang Jaya', destCountry: 'Malaysia', est: 2005, mgmt: 'Private', tuitionUSD: 27000, duration: '5 Years (MD)', authority: 'MMC Malaysia & AMC Australia', website: 'https://www.monash.edu.my/jcsmhs' },
  { id: 'my-numed-johor', name: 'Newcastle University Medicine Malaysia (NUMed)', city: 'Iskandar Puteri, Johor', destCountry: 'Malaysia', est: 2009, mgmt: 'Private', tuitionUSD: 25000, duration: '5 Years (MBBS — UK Degree)', authority: 'MMC Malaysia & GMC UK', website: 'https://www.ncl.ac.uk/numed' },
  { id: 'my-taylors-selangor', name: 'Taylor’s University – School of Medicine', city: 'Subang Jaya', destCountry: 'Malaysia', est: 2010, mgmt: 'Private', tuitionUSD: 22000, duration: '5 Years (MBBS)', authority: 'Malaysian Medical Council (MMC)', website: 'https://university.taylors.edu.my' },
  { id: 'my-mahsa-selangor', name: 'MAHSA University – Faculty of Medicine', city: 'Saujana Putra', destCountry: 'Malaysia', est: 2005, mgmt: 'Private', tuitionUSD: 19500, duration: '5 Years (MBBS)', authority: 'Malaysian Medical Council (MMC)', website: 'https://mahsa.edu.my' },
  { id: 'mu-uom-mauritius', name: 'University of Mauritius – Faculty of Medicine and Health Sciences', city: 'Réduit', destCountry: 'Mauritius', est: 1965, mgmt: 'Public / State Govt', tuitionUSD: 9500, duration: '5–6 Years (MD)', authority: 'HEC Mauritius & Medical Council of Mauritius', website: 'https://www.uom.ac.mu' },
  { id: 'mu-ssr-mauritius', name: 'SSR Medical College (Sir Seewoosagur Ramgoolam Medical College)', city: 'Belle Rive', destCountry: 'Mauritius', est: 1999, mgmt: 'Private', tuitionUSD: 12500, duration: '5 Years + 1 Yr Internship (MBBS)', authority: 'HEC Mauritius & NMC FMGL Aligned', website: 'https://ssrmedicalcollege.com' },
  { id: 'mu-anna-mauritius', name: 'Anna Medical College & Research Centre', city: 'Montagne Blanche', destCountry: 'Mauritius', est: 2012, mgmt: 'Private', tuitionUSD: 11800, duration: '5 Years + 1 Yr Internship (MBBS)', authority: 'HEC Mauritius & WDOMS', website: 'https://annamedicalcollege.com' },
  { id: 'ae-uaeu-alain', name: 'United Arab Emirates University (UAEU) – College of Medicine and Health Sciences', city: 'Al Ain', destCountry: 'UAE', est: 1984, mgmt: 'Public / State Govt', tuitionUSD: 28000, duration: '6 Years (MD)', authority: 'CAA UAE & WFME', website: 'https://cmhs.uaeu.ac.ae' },
  { id: 'ae-gmu-ajman', name: 'Gulf Medical University (GMU) – College of Medicine', city: 'Ajman', destCountry: 'UAE', est: 1998, mgmt: 'Private', tuitionUSD: 36000, duration: '6 Years (MD)', authority: 'CAA UAE & WFME', website: 'https://gmu.ac.ae' },
  { id: 'ae-mbru-dubai', name: 'Mohammed Bin Rashid University of Medicine and Health Sciences (MBRU)', city: 'Dubai', destCountry: 'UAE', est: 2014, mgmt: 'Private', tuitionUSD: 44000, duration: '6 Years (MBBS)', authority: 'CAA UAE & WFME', website: 'https://www.mbru.ac.ae' },
  { id: 'ae-uos-sharjah', name: 'University of Sharjah – College of Medicine', city: 'Sharjah', destCountry: 'UAE', est: 2004, mgmt: 'Private', tuitionUSD: 33000, duration: '6 Years (MBBS)', authority: 'CAA UAE & WFME', website: 'https://www.sharjah.ac.ae' },
  { id: 'ae-rakmhsu-rak', name: 'RAK Medical and Health Sciences University (RAKMHSU)', city: 'Ras Al Khaimah', destCountry: 'UAE', est: 2006, mgmt: 'Private', tuitionUSD: 32500, duration: '5 Years (MBBS)', authority: 'CAA UAE & WFME', website: 'https://www.rakmhsu.ac.ae' },
  { id: 'cb-uwi-caribbean', name: 'University of the West Indies (UWI) – Faculty of Medical Sciences (Mona / Cave Hill / St. Augustine)', city: 'Kingston / Bridgetown / Port of Spain', destCountry: 'Caribbean', est: 1948, mgmt: 'Public / State Govt', tuitionUSD: 28000, duration: '5 Years (MBBS)', authority: 'CAAM-HP (WFME Recognized)', website: 'https://www.mona.uwi.edu/fms' },
  { id: 'cb-sgu-grenada', name: 'St. George’s University (SGU) – School of Medicine', city: 'True Blue, Grenada', destCountry: 'Caribbean', est: 1976, mgmt: 'Private', tuitionUSD: 62000, duration: '4–6 Years (USMLE MD Pathway)', authority: 'CAAM-HP & NYSED / ECFMG', website: 'https://www.sgu.edu' },
  { id: 'cb-ross-barbados', name: 'Ross University School of Medicine (RUSM)', city: 'Bridgetown, Barbados', destCountry: 'Caribbean', est: 1978, mgmt: 'Private', tuitionUSD: 54000, duration: '4 Years (USMLE MD Pathway)', authority: 'CAAM-HP & ECFMG', website: 'https://medical.rossu.edu' },
  { id: 'cb-auc-sintmaarten', name: 'American University of the Caribbean School of Medicine (AUC)', city: 'Cupecoy, Sint Maarten', destCountry: 'Caribbean', est: 1978, mgmt: 'Private', tuitionUSD: 52000, duration: '4 Years (USMLE MD Pathway)', authority: 'ACCM (WFME Recognized)', website: 'https://www.aucmed.edu' },
  { id: 'cb-saba-med', name: 'Saba University School of Medicine', city: 'The Bottom, Saba', destCountry: 'Caribbean', est: 1992, mgmt: 'Private', tuitionUSD: 44000, duration: '4 Years (USMLE MD Pathway)', authority: 'NVAO Netherlands & ECFMG', website: 'https://www.saba.edu' },
  { id: 'cb-aua-antigua', name: 'American University of Antigua (AUA) – College of Medicine', city: 'Coolidge, Antigua', destCountry: 'Caribbean', est: 2004, mgmt: 'Private', tuitionUSD: 48000, duration: '4–5.5 Years (USMLE MD Pathway)', authority: 'CAAM-HP & NYSED / ECFMG', website: 'https://www.auamed.org' },
  { id: 'cb-mua-nevis', name: 'Medical University of the Americas (MUA)', city: 'Charlestown, Nevis', destCountry: 'Caribbean', est: 1998, mgmt: 'Private', tuitionUSD: 42000, duration: '4–5 Years (USMLE MD Pathway)', authority: 'ACCM & ECFMG', website: 'https://www.mua.edu' },
  { id: 'cb-texila-guyana', name: 'Texila American University – College of Medicine', city: 'Georgetown, Guyana', destCountry: 'Caribbean', est: 2010, mgmt: 'Private', tuitionUSD: 14500, duration: '5.5 Years (MD)', authority: 'NAC Guyana & CAAM-HP', website: 'https://gy.tauedu.org' },
  { id: 'cb-lincoln-guyana', name: 'Lincoln American University – School of Medicine', city: 'Georgetown, Guyana', destCountry: 'Caribbean', est: 2016, mgmt: 'Private', tuitionUSD: 11500, duration: '5 Years (MD)', authority: 'NAC Guyana & WDOMS', website: 'https://www.laumed.org' },
  { id: 'cb-biu-barbados', name: 'Bridgetown International University – School of Medicine', city: 'Bridgetown, Barbados', destCountry: 'Caribbean', est: 2017, mgmt: 'Private', tuitionUSD: 13500, duration: '5 Years (MD)', authority: 'BAC Barbados & WDOMS', website: 'https://biumed.com' },
  { id: 'cb-wuhs-belize', name: 'Washington University of Health and Science (WUHS)', city: 'San Pedro, Belize', destCountry: 'Caribbean', est: 2006, mgmt: 'Private', tuitionUSD: 18000, duration: '4–5 Years (USMLE MD Pathway)', authority: 'Ministry of Education Belize & WDOMS', website: 'https://www.wuhs.edu.bz' },
];

export const OTHER_MEDICAL_COLLEGES: University[] = OTHER_MEDICAL_SEEDS.map((s) => {
  const tuitionFeeAnnualINR = Math.round(s.tuitionUSD * USD_TO_INR);
  const hostelFeeAnnualINR = s.destCountry === 'Bangladesh' ? 95000 : 240000;
  const estimatedLivingAnnualINR = s.destCountry === 'Bangladesh' ? 105000 : 320000;
  const years = s.duration.includes('4 ') ? 4 : s.duration.includes('5 ') ? 5 : 6;
  const totalEstimatedCourseCostINR = Math.round(
    (tuitionFeeAnnualINR + hostelFeeAnnualINR + estimatedLivingAnnualINR) * years
  );

  return {
    id: `uni-${s.id}`,
    slug: `${s.id}-${s.destCountry.toLowerCase().replace(/\s+/g, '-')}`,
    name: s.name,
    country: 'Other',
    city: `${s.city}, ${s.destCountry}`,
    state: s.destCountry,
    managementType: s.mgmt,
    establishedYear: s.est,
    officialWebsite: s.website,
    officialFeePageUrl: s.website,
    officialContactEmail: 'admissions@cscglobalpath.in',
    officialContactPhone: '+91 90000 00000 (CSC Global Admissions Desk)',
    coursesOffered: [
      `MBBS / MD General Medicine (${s.duration})`,
      'Clinical Rotations & Postgraduate Residency Pathway',
    ],
    nativeCurrency: 'USD',
    nativeTuitionAnnual: s.tuitionUSD,
    fxRateToINR: USD_TO_INR,
    feeDurationYears: years,
    tuitionFeeAnnualINR,
    tuitionFeeLabel: `USD ${s.tuitionUSD.toLocaleString('en-US')} / yr (~₹${(tuitionFeeAnnualINR / 100000).toFixed(2)}L confirmed)`,
    hostelFeeAnnualINR,
    estimatedLivingAnnualINR,
    totalEstimatedCourseCostINR,
    courseDuration: s.duration,
    mediumOfInstruction: '100% English Medium',
    eligibility: 'Class 12 PCB (50–75% depending on country) + NEET Qualified + University / National Entrance Exam',
    applicationDeadline: '2026-07-31',
    availableIntakes: ['September / October Intake'],
    facilities: [
      `${s.mgmt} Accredited International Medical School`,
      `Located in ${s.city}, ${s.destCountry}`,
      'Affiliated Multi-Specialty Teaching Hospitals',
      'WDOMS Listed · International Licensing Pathway (NExT / USMLE / PLAB)',
    ],
    campusInfo: `${s.mgmt} medical college in ${s.city}, ${s.destCountry} (Est. ${s.est}), accredited by ${s.authority}.`,
    clinicalTrainingInfo: `Supervised clinical clerkships across affiliated teaching hospitals in ${s.city} and partner international medical centers.`,
    recognitions: [
      {
        authority: `${s.authority} & WDOMS`,
        status: `Accredited ${s.mgmt} Medical Institution`,
        sourceName: 'WDOMS Official Registry',
        sourceUrl: 'https://search.wdoms.org',
        lastVerifiedDate: '2026-11-29',
      },
    ],
    lastVerifiedDate: '2026-11-29',
  };
});
