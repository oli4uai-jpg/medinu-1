import type { University } from '../src/types/csc.ts';

interface UsMedicalSchoolSeed {
  id: string;
  name: string;
  city: string;
  state: string;
  est: number;
  mgmt: 'Public / State Govt' | 'Federal / Military Govt' | 'Private';
  accred: 'LCME (MD)' | 'COCA (DO)';
  seats: number;
  tuitionUSD: number;
  website: string;
  note?: string;
}

const USD_TO_INR = 84.5;

const US_MEDICAL_SCHOOL_SEEDS: UsMedicalSchoolSeed[] = [
  // ALABAMA (4)
  { id: 'al-uab-heersink', name: 'University of Alabama at Birmingham (UAB) Heersink School of Medicine', city: 'Birmingham', state: 'Alabama', est: 1859, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 186, tuitionUSD: 62500, website: 'https://www.uab.edu/medicine' },
  { id: 'al-usa-whiddon', name: 'University of South Alabama Frederick P. Whiddon College of Medicine', city: 'Mobile', state: 'Alabama', est: 1972, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 80, tuitionUSD: 63800, website: 'https://www.southalabama.edu/colleges/com' },
  { id: 'al-acom', name: 'Alabama College of Osteopathic Medicine (ACOM)', city: 'Dothan', state: 'Alabama', est: 2013, mgmt: 'Private', accred: 'COCA (DO)', seats: 210, tuitionUSD: 61500, website: 'https://www.acom.edu' },
  { id: 'al-vcom-auburn', name: 'Edward Via College of Osteopathic Medicine (VCOM) – Auburn', city: 'Auburn', state: 'Alabama', est: 2015, mgmt: 'Private', accred: 'COCA (DO)', seats: 162, tuitionUSD: 52800, website: 'https://www.vcom.edu/locations/auburn' },

  // ARIZONA (5)
  { id: 'az-ua-tucson', name: 'University of Arizona College of Medicine – Tucson', city: 'Tucson', state: 'Arizona', est: 1967, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 120, tuitionUSD: 61800, website: 'https://medicine.arizona.edu' },
  { id: 'az-ua-phoenix', name: 'University of Arizona College of Medicine – Phoenix', city: 'Phoenix', state: 'Arizona', est: 2007, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 120, tuitionUSD: 61800, website: 'https://phoenixmed.arizona.edu' },
  { id: 'az-mayo-alix', name: 'Mayo Clinic Alix School of Medicine – Arizona Campus', city: 'Scottsdale', state: 'Arizona', est: 2017, mgmt: 'Private', accred: 'LCME (MD)', seats: 50, tuitionUSD: 66900, website: 'https://college.mayo.edu/academics/school-of-medicine' },
  { id: 'az-azcom', name: 'Midwestern University Arizona College of Osteopathic Medicine (AZCOM)', city: 'Glendale', state: 'Arizona', est: 1995, mgmt: 'Private', accred: 'COCA (DO)', seats: 250, tuitionUSD: 81400, website: 'https://www.midwestern.edu/academics/degrees-and-programs/doctor-of-osteopathic-medicine-az' },
  { id: 'az-atsu-soma', name: 'A.T. Still University School of Osteopathic Medicine in Arizona (ATSU-SOMA)', city: 'Mesa', state: 'Arizona', est: 2007, mgmt: 'Private', accred: 'COCA (DO)', seats: 160, tuitionUSD: 65800, website: 'https://www.atsu.edu/school-of-osteopathic-medicine-in-arizona' },

  // ARKANSAS (4)
  { id: 'ar-uams', name: 'University of Arkansas for Medical Sciences (UAMS) College of Medicine', city: 'Little Rock', state: 'Arkansas', est: 1879, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 174, tuitionUSD: 68200, website: 'https://medicine.uams.edu' },
  { id: 'ar-alice-walton', name: 'Alice L. Walton School of Medicine', city: 'Bentonville', state: 'Arkansas', est: 2025, mgmt: 'Private', accred: 'LCME (MD)', seats: 48, tuitionUSD: 0, website: 'https://www.alwmedschool.org', note: 'Tuition waived for inaugural five cohorts' },
  { id: 'ar-nyitcom-astate', name: 'NYIT College of Osteopathic Medicine at Arkansas State University', city: 'Jonesboro', state: 'Arkansas', est: 2016, mgmt: 'Private', accred: 'COCA (DO)', seats: 115, tuitionUSD: 65200, website: 'https://www.nyit.edu/medicine/arkansas' },
  { id: 'ar-arcom', name: 'Arkansas College of Osteopathic Medicine (ARCOM)', city: 'Fort Smith', state: 'Arkansas', est: 2017, mgmt: 'Private', accred: 'COCA (DO)', seats: 150, tuitionUSD: 52500, website: 'https://arcom.achehealth.edu' },

  // CALIFORNIA (16 additional + UCLA in seedData = 17 total)
  { id: 'ca-ucsf', name: 'University of California, San Francisco (UCSF) School of Medicine', city: 'San Francisco', state: 'California', est: 1864, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 170, tuitionUSD: 54900, website: 'https://medschool.ucsf.edu' },
  { id: 'ca-ucsd', name: 'University of California, San Diego (UCSD) School of Medicine', city: 'La Jolla', state: 'California', est: 1968, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 140, tuitionUSD: 55100, website: 'https://medschool.ucsd.edu' },
  { id: 'ca-ucdavis', name: 'University of California, Davis (UC Davis) School of Medicine', city: 'Sacramento', state: 'California', est: 1966, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 135, tuitionUSD: 54800, website: 'https://health.ucdavis.edu/medschool' },
  { id: 'ca-ucirvine', name: 'University of California, Irvine (UCI) School of Medicine', city: 'Irvine', state: 'California', est: 1896, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 104, tuitionUSD: 55200, website: 'https://medschool.uci.edu' },
  { id: 'ca-ucr', name: 'University of California, Riverside (UCR) School of Medicine', city: 'Riverside', state: 'California', est: 2013, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 90, tuitionUSD: 54600, website: 'https://medschool.ucr.edu' },
  { id: 'ca-stanford', name: 'Stanford University School of Medicine', city: 'Stanford', state: 'California', est: 1908, mgmt: 'Private', accred: 'LCME (MD)', seats: 90, tuitionUSD: 68200, website: 'https://med.stanford.edu' },
  { id: 'ca-usc-keck', name: 'Keck School of Medicine of the University of Southern California (USC)', city: 'Los Angeles', state: 'California', est: 1885, mgmt: 'Private', accred: 'LCME (MD)', seats: 186, tuitionUSD: 71900, website: 'https://keck.usc.edu' },
  { id: 'ca-loma-linda', name: 'Loma Linda University School of Medicine', city: 'Loma Linda', state: 'California', est: 1909, mgmt: 'Private', accred: 'LCME (MD)', seats: 175, tuitionUSD: 66400, website: 'https://medicine.llu.edu' },
  { id: 'ca-kaiser', name: 'Kaiser Permanente Bernard J. Tyson School of Medicine', city: 'Pasadena', state: 'California', est: 2020, mgmt: 'Private', accred: 'LCME (MD)', seats: 50, tuitionUSD: 0, website: 'https://medschool.kp.org', note: 'Tuition waived for eligible entering cohorts' },
  { id: 'ca-cusm', name: 'California University of Science and Medicine (CUSM) School of Medicine', city: 'Colton', state: 'California', est: 2018, mgmt: 'Private', accred: 'LCME (MD)', seats: 130, tuitionUSD: 67800, website: 'https://www.cusm.edu' },
  { id: 'ca-cnsu', name: 'California Northstate University College of Medicine', city: 'Elk Grove', state: 'California', est: 2015, mgmt: 'Private', accred: 'LCME (MD)', seats: 120, tuitionUSD: 73500, website: 'https://medicine.cnsu.edu' },
  { id: 'ca-charles-drew', name: 'Charles R. Drew University of Medicine and Science College of Medicine', city: 'Los Angeles', state: 'California', est: 2023, mgmt: 'Private', accred: 'LCME (MD)', seats: 60, tuitionUSD: 72000, website: 'https://www.cdrewu.edu/academics/colleges/college-of-medicine' },
  { id: 'ca-westernu-comp', name: 'Western University of Health Sciences COMP (Pomona)', city: 'Pomona', state: 'California', est: 1977, mgmt: 'Private', accred: 'COCA (DO)', seats: 224, tuitionUSD: 66800, website: 'https://www.westernu.edu/osteopathic' },
  { id: 'ca-tucom', name: 'Touro University California College of Osteopathic Medicine (TUCOM)', city: 'Vallejo', state: 'California', est: 1997, mgmt: 'Private', accred: 'COCA (DO)', seats: 135, tuitionUSD: 65900, website: 'https://tu.edu/programs/osteopathic-medicine' },
  { id: 'ca-chsu-com', name: 'California Health Sciences University College of Osteopathic Medicine (CHSU-COM)', city: 'Clovis', state: 'California', est: 2020, mgmt: 'Private', accred: 'COCA (DO)', seats: 150, tuitionUSD: 63500, website: 'https://osteopathic.chsu.edu' },

  // COLORADO (2)
  { id: 'co-cu-anschutz', name: 'University of Colorado School of Medicine (Anschutz Medical Campus)', city: 'Aurora', state: 'Colorado', est: 1883, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 184, tuitionUSD: 68900, website: 'https://medschool.cuanschutz.edu' },
  { id: 'co-rvucom', name: 'Rocky Vista University College of Osteopathic Medicine – Colorado', city: 'Parker', state: 'Colorado', est: 2006, mgmt: 'Private', accred: 'COCA (DO)', seats: 162, tuitionUSD: 66400, website: 'https://www.rvu.edu/co' },

  // CONNECTICUT (3)
  { id: 'ct-uconn', name: 'University of Connecticut (UConn) School of Medicine', city: 'Farmington', state: 'Connecticut', est: 1961, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 110, tuitionUSD: 74900, website: 'https://medicine.uconn.edu' },
  { id: 'ct-yale', name: 'Yale School of Medicine', city: 'New Haven', state: 'Connecticut', est: 1810, mgmt: 'Private', accred: 'LCME (MD)', seats: 104, tuitionUSD: 71900, website: 'https://medicine.yale.edu' },
  { id: 'ct-quinnipiac', name: 'Frank H. Netter MD School of Medicine at Quinnipiac University', city: 'North Haven', state: 'Connecticut', est: 2013, mgmt: 'Private', accred: 'LCME (MD)', seats: 95, tuitionUSD: 66500, website: 'https://www.qu.edu/schools/medicine' },

  // DISTRICT OF COLUMBIA (3)
  { id: 'dc-gwu', name: 'George Washington University School of Medicine and Health Sciences', city: 'Washington, D.C.', state: 'District of Columbia', est: 1824, mgmt: 'Private', accred: 'LCME (MD)', seats: 180, tuitionUSD: 69900, website: 'https://smhs.gwu.edu' },
  { id: 'dc-georgetown', name: 'Georgetown University School of Medicine', city: 'Washington, D.C.', state: 'District of Columbia', est: 1851, mgmt: 'Private', accred: 'LCME (MD)', seats: 205, tuitionUSD: 72100, website: 'https://som.georgetown.edu' },
  { id: 'dc-howard', name: 'Howard University College of Medicine', city: 'Washington, D.C.', state: 'District of Columbia', est: 1868, mgmt: 'Private', accred: 'LCME (MD)', seats: 120, tuitionUSD: 58400, website: 'https://medicine.howard.edu' },

  // FLORIDA (11)
  { id: 'fl-uf', name: 'University of Florida College of Medicine', city: 'Gainesville', state: 'Florida', est: 1956, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 135, tuitionUSD: 66800, website: 'https://med.ufl.edu' },
  { id: 'fl-fsu', name: 'Florida State University College of Medicine', city: 'Tallahassee', state: 'Florida', est: 2000, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 120, tuitionUSD: 64900, website: 'https://med.fsu.edu' },
  { id: 'fl-usf-morsani', name: 'University of South Florida (USF) Health Morsani College of Medicine', city: 'Tampa', state: 'Florida', est: 1971, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 180, tuitionUSD: 57900, website: 'https://health.usf.edu/medicine' },
  { id: 'fl-ucf', name: 'University of Central Florida (UCF) College of Medicine', city: 'Orlando', state: 'Florida', est: 2006, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 120, tuitionUSD: 57200, website: 'https://med.ucf.edu' },
  { id: 'fl-fiu', name: 'Florida International University (FIU) Herbert Wertheim College of Medicine', city: 'Miami', state: 'Florida', est: 2006, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 120, tuitionUSD: 68100, website: 'https://medicine.fiu.edu' },
  { id: 'fl-fau', name: 'Florida Atlantic University (FAU) Charles E. Schmidt College of Medicine', city: 'Boca Raton', state: 'Florida', est: 2010, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 64, tuitionUSD: 68400, website: 'https://med.fau.edu' },
  { id: 'fl-miami-miller', name: 'University of Miami Leonard M. Miller School of Medicine', city: 'Miami', state: 'Florida', est: 1952, mgmt: 'Private', accred: 'LCME (MD)', seats: 200, tuitionUSD: 56200, website: 'https://med.miami.edu' },
  { id: 'fl-nsu-md', name: 'Nova Southeastern University Dr. Kiran C. Patel College of Allopathic Medicine (NSU MD)', city: 'Davie', state: 'Florida', est: 2018, mgmt: 'Private', accred: 'LCME (MD)', seats: 55, tuitionUSD: 69900, website: 'https://md.nova.edu' },
  { id: 'fl-nsu-kpcom', name: 'Nova Southeastern University Dr. Kiran C. Patel College of Osteopathic Medicine (KPCOM)', city: 'Fort Lauderdale', state: 'Florida', est: 1979, mgmt: 'Private', accred: 'COCA (DO)', seats: 400, tuitionUSD: 67800, website: 'https://osteopathic.nova.edu' },
  { id: 'fl-lecom-bradenton', name: 'Lake Erie College of Osteopathic Medicine (LECOM) – Bradenton', city: 'Bradenton', state: 'Florida', est: 2004, mgmt: 'Private', accred: 'COCA (DO)', seats: 200, tuitionUSD: 42500, website: 'https://lecom.edu/campuses/bradenton' },
  { id: 'fl-ocom', name: 'Orlando College of Osteopathic Medicine (OCOM)', city: 'Winter Garden', state: 'Florida', est: 2024, mgmt: 'Private', accred: 'COCA (DO)', seats: 97, tuitionUSD: 60500, website: 'https://ocom.org' },

  // GEORGIA (6)
  { id: 'ga-mcg-augusta', name: 'Medical College of Georgia at Augusta University', city: 'Augusta', state: 'Georgia', est: 1828, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 264, tuitionUSD: 60400, website: 'https://www.augusta.edu/mcg' },
  { id: 'ga-emory', name: 'Emory University School of Medicine', city: 'Atlanta', state: 'Georgia', est: 1854, mgmt: 'Private', accred: 'LCME (MD)', seats: 140, tuitionUSD: 58900, website: 'https://med.emory.edu' },
  { id: 'ga-mercer', name: 'Mercer University School of Medicine', city: 'Macon', state: 'Georgia', est: 1982, mgmt: 'Private', accred: 'LCME (MD)', seats: 160, tuitionUSD: 49800, website: 'https://medicine.mercer.edu' },
  { id: 'ga-morehouse', name: 'Morehouse School of Medicine', city: 'Atlanta', state: 'Georgia', est: 1975, mgmt: 'Private', accred: 'LCME (MD)', seats: 120, tuitionUSD: 60800, website: 'https://www.msm.edu' },
  { id: 'ga-pcom-ga', name: 'Philadelphia College of Osteopathic Medicine – Georgia (PCOM Georgia)', city: 'Suwanee', state: 'Georgia', est: 2005, mgmt: 'Private', accred: 'COCA (DO)', seats: 135, tuitionUSD: 62200, website: 'https://www.pcom.edu/campuses/georgia-campus' },
  { id: 'ga-pcom-south', name: 'Philadelphia College of Osteopathic Medicine – South Georgia (PCOM South Georgia)', city: 'Moultrie', state: 'Georgia', est: 2019, mgmt: 'Private', accred: 'COCA (DO)', seats: 59, tuitionUSD: 62200, website: 'https://www.pcom.edu/campuses/south-georgia' },

  // HAWAII (1)
  { id: 'hi-jabsom', name: 'University of Hawaii John A. Burns School of Medicine (JABSOM)', city: 'Honolulu', state: 'Hawaii', est: 1965, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 77, tuitionUSD: 71900, website: 'https://jabsom.hawaii.edu' },

  // IDAHO (1)
  { id: 'id-icom', name: 'Idaho College of Osteopathic Medicine (ICOM)', city: 'Meridian', state: 'Idaho', est: 2018, mgmt: 'Private', accred: 'COCA (DO)', seats: 162, tuitionUSD: 62800, website: 'https://www.icom.edu' },

  // ILLINOIS (9)
  { id: 'il-uic', name: 'University of Illinois College of Medicine (Chicago / Peoria / Rockford)', city: 'Chicago', state: 'Illinois', est: 1881, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 300, tuitionUSD: 82400, website: 'https://medicine.uic.edu' },
  { id: 'il-siu', name: 'Southern Illinois University School of Medicine', city: 'Springfield', state: 'Illinois', est: 1970, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 72, tuitionUSD: 76900, website: 'https://www.siumed.edu' },
  { id: 'il-carle', name: 'Carle Illinois College of Medicine (University of Illinois Urbana-Champaign)', city: 'Urbana', state: 'Illinois', est: 2015, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 64, tuitionUSD: 77800, website: 'https://medicine.illinois.edu' },
  { id: 'il-uchicago', name: 'University of Chicago Pritzker School of Medicine', city: 'Chicago', state: 'Illinois', est: 1927, mgmt: 'Private', accred: 'LCME (MD)', seats: 90, tuitionUSD: 65800, website: 'https://pritzker.uchicago.edu' },
  { id: 'il-northwestern', name: 'Northwestern University Feinberg School of Medicine', city: 'Chicago', state: 'Illinois', est: 1859, mgmt: 'Private', accred: 'LCME (MD)', seats: 160, tuitionUSD: 73400, website: 'https://www.feinberg.northwestern.edu' },
  { id: 'il-rush', name: 'Rush Medical College of Rush University', city: 'Chicago', state: 'Illinois', est: 1837, mgmt: 'Private', accred: 'LCME (MD)', seats: 144, tuitionUSD: 61500, website: 'https://www.rushu.rush.edu/rush-medical-college' },
  { id: 'il-loyola', name: 'Loyola University Chicago Stritch School of Medicine', city: 'Maywood', state: 'Illinois', est: 1909, mgmt: 'Private', accred: 'LCME (MD)', seats: 170, tuitionUSD: 68200, website: 'https://www.luc.edu/stritch' },
  { id: 'il-rfums', name: 'Chicago Medical School at Rosalind Franklin University of Medicine and Science', city: 'North Chicago', state: 'Illinois', est: 1912, mgmt: 'Private', accred: 'LCME (MD)', seats: 190, tuitionUSD: 67900, website: 'https://www.rosalindfranklin.edu/academics/chicago-medical-school' },
  { id: 'il-ccom', name: 'Midwestern University Chicago College of Osteopathic Medicine (CCOM)', city: 'Downers Grove', state: 'Illinois', est: 1900, mgmt: 'Private', accred: 'COCA (DO)', seats: 200, tuitionUSD: 81400, website: 'https://www.midwestern.edu/academics/degrees-and-programs/doctor-of-osteopathic-medicine-il' },

  // INDIANA (2)
  { id: 'in-iu', name: 'Indiana University School of Medicine', city: 'Indianapolis', state: 'Indiana', est: 1903, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 365, tuitionUSD: 63200, website: 'https://medicine.iu.edu' },
  { id: 'in-mucom', name: 'Marian University Tom and Julie Wood College of Osteopathic Medicine (MU-WCOM)', city: 'Indianapolis', state: 'Indiana', est: 2013, mgmt: 'Private', accred: 'COCA (DO)', seats: 162, tuitionUSD: 63400, website: 'https://www.marian.edu/osteopathic-medical-school' },

  // IOWA (2)
  { id: 'ia-carver', name: 'University of Iowa Roy J. and Lucille A. Carver College of Medicine', city: 'Iowa City', state: 'Iowa', est: 1870, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 152, tuitionUSD: 60400, website: 'https://medicine.uiowa.edu' },
  { id: 'ia-dmucom', name: 'Des Moines University College of Osteopathic Medicine (DMU-COM)', city: 'West Des Moines', state: 'Iowa', est: 1898, mgmt: 'Private', accred: 'COCA (DO)', seats: 220, tuitionUSD: 61800, website: 'https://www.dmu.edu/com' },

  // KANSAS (2)
  { id: 'ks-ku', name: 'University of Kansas School of Medicine', city: 'Kansas City', state: 'Kansas', est: 1905, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 211, tuitionUSD: 71900, website: 'https://www.kumc.edu/school-of-medicine.html' },
  { id: 'ks-kansascom', name: 'Kansas Health Science University – Kansas College of Osteopathic Medicine (KansasCOM)', city: 'Wichita', state: 'Kansas', est: 2022, mgmt: 'Private', accred: 'COCA (DO)', seats: 120, tuitionUSD: 58900, website: 'https://kansascom.kansashsc.org' },

  // KENTUCKY (3)
  { id: 'ky-uk', name: 'University of Kentucky College of Medicine', city: 'Lexington', state: 'Kentucky', est: 1960, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 200, tuitionUSD: 73400, website: 'https://medicine.uky.edu' },
  { id: 'ky-uofl', name: 'University of Louisville School of Medicine', city: 'Louisville', state: 'Kentucky', est: 1837, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 162, tuitionUSD: 68200, website: 'https://louisville.edu/medicine' },
  { id: 'ky-kycom', name: 'University of Pikeville Kentucky College of Osteopathic Medicine (KYCOM)', city: 'Pikeville', state: 'Kentucky', est: 1997, mgmt: 'Private', accred: 'COCA (DO)', seats: 140, tuitionUSD: 53800, website: 'https://www.upike.edu/osteopathic-medicine' },

  // LOUISIANA (4)
  { id: 'la-lsu-nola', name: 'Louisiana State University (LSU) Health New Orleans School of Medicine', city: 'New Orleans', state: 'Louisiana', est: 1931, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 200, tuitionUSD: 62500, website: 'https://www.medschool.lsuhsc.edu' },
  { id: 'la-lsu-shreveport', name: 'Louisiana State University (LSU) Health Shreveport School of Medicine', city: 'Shreveport', state: 'Louisiana', est: 1969, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 150, tuitionUSD: 60200, website: 'https://www.lsuhs.edu/our-schools/school-of-medicine' },
  { id: 'la-tulane', name: 'Tulane University School of Medicine', city: 'New Orleans', state: 'Louisiana', est: 1834, mgmt: 'Private', accred: 'LCME (MD)', seats: 190, tuitionUSD: 73600, website: 'https://medicine.tulane.edu' },
  { id: 'la-vcom', name: 'Edward Via College of Osteopathic Medicine (VCOM) – Louisiana', city: 'Monroe', state: 'Louisiana', est: 2020, mgmt: 'Private', accred: 'COCA (DO)', seats: 150, tuitionUSD: 52800, website: 'https://www.vcom.edu/locations/louisiana' },

  // MAINE (1)
  { id: 'me-unecom', name: 'University of New England College of Osteopathic Medicine (UNECOM)', city: 'Portland', state: 'Maine', est: 1978, mgmt: 'Private', accred: 'COCA (DO)', seats: 178, tuitionUSD: 65200, website: 'https://www.une.edu/com' },

  // MARYLAND (3 additional + Johns Hopkins in seedData = 4 total)
  { id: 'md-umd', name: 'University of Maryland School of Medicine', city: 'Baltimore', state: 'Maryland', est: 1807, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 150, tuitionUSD: 69900, website: 'https://www.medschool.umaryland.edu' },
  { id: 'md-usuhs', name: 'Uniformed Services University of the Health Sciences (USUHS) F. Edward Hébert School of Medicine', city: 'Bethesda', state: 'Maryland', est: 1972, mgmt: 'Federal / Military Govt', accred: 'LCME (MD)', seats: 171, tuitionUSD: 0, website: 'https://medschool.usuhs.edu', note: 'Federal US Military Medical School (tuition-free with active duty service commitment)' },
  { id: 'md-meritus', name: 'Meritus School of Osteopathic Medicine (MSOM)', city: 'Hagerstown', state: 'Maryland', est: 2025, mgmt: 'Private', accred: 'COCA (DO)', seats: 90, tuitionUSD: 59500, website: 'https://www.msom.org' },

  // MASSACHUSETTS (4)
  { id: 'ma-umass', name: 'UMass Chan Medical School', city: 'Worcester', state: 'Massachusetts', est: 1962, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 225, tuitionUSD: 67800, website: 'https://www.umassmed.edu' },
  { id: 'ma-harvard', name: 'Harvard Medical School', city: 'Boston', state: 'Massachusetts', est: 1782, mgmt: 'Private', accred: 'LCME (MD)', seats: 165, tuitionUSD: 71600, website: 'https://hms.harvard.edu' },
  { id: 'ma-bu', name: 'Boston University Chobanian & Avedisian School of Medicine', city: 'Boston', state: 'Massachusetts', est: 1848, mgmt: 'Private', accred: 'LCME (MD)', seats: 160, tuitionUSD: 71900, website: 'https://www.bumc.bu.edu/camed' },
  { id: 'ma-tufts', name: 'Tufts University School of Medicine', city: 'Boston', state: 'Massachusetts', est: 1893, mgmt: 'Private', accred: 'LCME (MD)', seats: 200, tuitionUSD: 72400, website: 'https://medicine.tufts.edu' },

  // MICHIGAN (7)
  { id: 'mi-umich', name: 'University of Michigan Medical School', city: 'Ann Arbor', state: 'Michigan', est: 1850, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 168, tuitionUSD: 70500, website: 'https://medschool.umich.edu' },
  { id: 'mi-msu-chm', name: 'Michigan State University College of Human Medicine', city: 'East Lansing', state: 'Michigan', est: 1964, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 190, tuitionUSD: 65200, website: 'https://humanmedicine.msu.edu' },
  { id: 'mi-wayne', name: 'Wayne State University School of Medicine', city: 'Detroit', state: 'Michigan', est: 1868, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 300, tuitionUSD: 68900, website: 'https://www.med.wayne.edu' },
  { id: 'mi-cmu', name: 'Central Michigan University College of Medicine', city: 'Mount Pleasant', state: 'Michigan', est: 2013, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 104, tuitionUSD: 71400, website: 'https://www.cmich.edu/academics/colleges/college-of-medicine' },
  { id: 'mi-ouwb', name: 'Oakland University William Beaumont School of Medicine (OUWB)', city: 'Rochester', state: 'Michigan', est: 2011, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 125, tuitionUSD: 58900, website: 'https://www.oakland.edu/medicine' },
  { id: 'mi-wmed', name: 'Western Michigan University Homer Stryker M.D. School of Medicine (WMed)', city: 'Kalamazoo', state: 'Michigan', est: 2014, mgmt: 'Private', accred: 'LCME (MD)', seats: 84, tuitionUSD: 69900, website: 'https://wmed.edu' },
  { id: 'mi-msu-com', name: 'Michigan State University College of Osteopathic Medicine (MSUCOM)', city: 'East Lansing', state: 'Michigan', est: 1969, mgmt: 'Public / State Govt', accred: 'COCA (DO)', seats: 300, tuitionUSD: 74500, website: 'https://osteopathicmedicine.msu.edu' },

  // MINNESOTA (2)
  { id: 'mn-umn', name: 'University of Minnesota Medical School (Twin Cities & Duluth)', city: 'Minneapolis', state: 'Minnesota', est: 1888, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 240, tuitionUSD: 63200, website: 'https://med.umn.edu' },
  { id: 'mn-mayo', name: 'Mayo Clinic Alix School of Medicine – Minnesota Campus', city: 'Rochester', state: 'Minnesota', est: 1972, mgmt: 'Private', accred: 'LCME (MD)', seats: 54, tuitionUSD: 66900, website: 'https://college.mayo.edu/academics/school-of-medicine' },

  // MISSISSIPPI (2)
  { id: 'ms-ummc', name: 'University of Mississippi School of Medicine', city: 'Jackson', state: 'Mississippi', est: 1903, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 165, tuitionUSD: 64200, website: 'https://www.umc.edu/som' },
  { id: 'ms-wcucom', name: 'William Carey University College of Osteopathic Medicine (WCUCOM)', city: 'Hattiesburg', state: 'Mississippi', est: 2009, mgmt: 'Private', accred: 'COCA (DO)', seats: 200, tuitionUSD: 49800, website: 'https://www.wmcarey.edu/college/osteopathic-medicine' },

  // MISSOURI (6)
  { id: 'mo-mizzou', name: 'University of Missouri – Columbia School of Medicine', city: 'Columbia', state: 'Missouri', est: 1872, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 128, tuitionUSD: 67800, website: 'https://medicine.missouri.edu' },
  { id: 'mo-umkc', name: 'University of Missouri – Kansas City (UMKC) School of Medicine', city: 'Kansas City', state: 'Missouri', est: 1971, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 125, tuitionUSD: 74800, website: 'https://med.umkc.edu' },
  { id: 'mo-washu', name: 'Washington University School of Medicine in St. Louis', city: 'St. Louis', state: 'Missouri', est: 1891, mgmt: 'Private', accred: 'LCME (MD)', seats: 124, tuitionUSD: 69900, website: 'https://medicine.wustl.edu' },
  { id: 'mo-slu', name: 'Saint Louis University School of Medicine', city: 'St. Louis', state: 'Missouri', est: 1836, mgmt: 'Private', accred: 'LCME (MD)', seats: 180, tuitionUSD: 67400, website: 'https://www.slu.edu/medicine' },
  { id: 'mo-atsu-kcom', name: 'A.T. Still University Kirksville College of Osteopathic Medicine (ATSU-KCOM)', city: 'Kirksville', state: 'Missouri', est: 1892, mgmt: 'Private', accred: 'COCA (DO)', seats: 172, tuitionUSD: 65800, website: 'https://www.atsu.edu/kirksville-college-of-osteopathic-medicine' },
  { id: 'mo-kcu', name: 'Kansas City University College of Osteopathic Medicine (KCU-COM)', city: 'Kansas City', state: 'Missouri', est: 1916, mgmt: 'Private', accred: 'COCA (DO)', seats: 432, tuitionUSD: 58900, website: 'https://www.kansascity.edu/programs/college-of-osteopathic-medicine' },

  // MONTANA (2)
  { id: 'mt-rvu-mcom', name: 'Rocky Vista University Montana College of Osteopathic Medicine (MCOM)', city: 'Billings', state: 'Montana', est: 2023, mgmt: 'Private', accred: 'COCA (DO)', seats: 80, tuitionUSD: 66400, website: 'https://www.rvu.edu/mcom' },
  { id: 'mt-touro-mt', name: 'Touro College of Osteopathic Medicine – Montana', city: 'Great Falls', state: 'Montana', est: 2023, mgmt: 'Private', accred: 'COCA (DO)', seats: 125, tuitionUSD: 64500, website: 'https://tourocom.touro.edu/montana' },

  // NEBRASKA (2)
  { id: 'ne-unmc', name: 'University of Nebraska Medical Center (UNMC) College of Medicine', city: 'Omaha', state: 'Nebraska', est: 1881, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 132, tuitionUSD: 71800, website: 'https://www.unmc.edu/com' },
  { id: 'ne-creighton', name: 'Creighton University School of Medicine (Omaha & Phoenix)', city: 'Omaha', state: 'Nebraska', est: 1892, mgmt: 'Private', accred: 'LCME (MD)', seats: 260, tuitionUSD: 69900, website: 'https://www.creighton.edu/medicine' },

  // NEVADA (3)
  { id: 'nv-unr', name: 'University of Nevada, Reno School of Medicine', city: 'Reno', state: 'Nevada', est: 1969, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 70, tuitionUSD: 62500, website: 'https://med.unr.edu' },
  { id: 'nv-unlv', name: 'Kirk Kerkorian School of Medicine at UNLV', city: 'Las Vegas', state: 'Nevada', est: 2017, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 66, tuitionUSD: 61800, website: 'https://www.unlv.edu/medicine' },
  { id: 'nv-tuncom', name: 'Touro University Nevada College of Osteopathic Medicine (TUNCOM)', city: 'Henderson', state: 'Nevada', est: 2004, mgmt: 'Private', accred: 'COCA (DO)', seats: 180, tuitionUSD: 65500, website: 'https://tun.touro.edu/programs/osteopathic-medicine' },

  // NEW HAMPSHIRE (1)
  { id: 'nh-dartmouth', name: 'Geisel School of Medicine at Dartmouth', city: 'Hanover', state: 'New Hampshire', est: 1797, mgmt: 'Private', accred: 'LCME (MD)', seats: 92, tuitionUSD: 71900, website: 'https://geiselmed.dartmouth.edu' },

  // NEW JERSEY (5)
  { id: 'nj-rutgers-njms', name: 'Rutgers New Jersey Medical School (NJMS)', city: 'Newark', state: 'New Jersey', est: 1954, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 178, tuitionUSD: 71400, website: 'https://njms.rutgers.edu' },
  { id: 'nj-rutgers-rwjms', name: 'Rutgers Robert Wood Johnson Medical School (RWJMS)', city: 'Piscataway', state: 'New Jersey', est: 1961, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 165, tuitionUSD: 71400, website: 'https://rwjms.rutgers.edu' },
  { id: 'nj-cooper-rowan', name: 'Cooper Medical School of Rowan University (CMSRU)', city: 'Camden', state: 'New Jersey', est: 2012, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 112, tuitionUSD: 72200, website: 'https://cmsru.rowan.edu' },
  { id: 'nj-hackensack', name: 'Hackensack Meridian School of Medicine', city: 'Nutley', state: 'New Jersey', est: 2018, mgmt: 'Private', accred: 'LCME (MD)', seats: 165, tuitionUSD: 73800, website: 'https://www.hmsom.edu' },
  { id: 'nj-rowan-virtua', name: 'Rowan-Virtua School of Osteopathic Medicine (Rowan-Virtua SOM)', city: 'Stratford', state: 'New Jersey', est: 1976, mgmt: 'Public / State Govt', accred: 'COCA (DO)', seats: 288, tuitionUSD: 73400, website: 'https://som.rowan.edu' },

  // NEW MEXICO (2)
  { id: 'nm-unm', name: 'University of New Mexico School of Medicine', city: 'Albuquerque', state: 'New Mexico', est: 1964, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 103, tuitionUSD: 52600, website: 'https://hsc.unm.edu/medicine' },
  { id: 'nm-burrell', name: 'Burrell College of Osteopathic Medicine (Las Cruces & Melbourne)', city: 'Las Cruces', state: 'New Mexico', est: 2016, mgmt: 'Private', accred: 'COCA (DO)', seats: 162, tuitionUSD: 65800, website: 'https://burrell.edu' },

  // NEW YORK (18)
  { id: 'ny-suny-downstate', name: 'SUNY Downstate Health Sciences University College of Medicine', city: 'Brooklyn', state: 'New York', est: 1860, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 200, tuitionUSD: 71400, website: 'https://www.downstate.edu/education-training/college-of-medicine' },
  { id: 'ny-suny-upstate', name: 'SUNY Upstate Medical University Alan and Marlene Norton College of Medicine', city: 'Syracuse', state: 'New York', est: 1834, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 170, tuitionUSD: 71400, website: 'https://www.upstate.edu/com' },
  { id: 'ny-stony-brook', name: 'Renaissance School of Medicine at Stony Brook University', city: 'Stony Brook', state: 'New York', est: 1971, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 136, tuitionUSD: 71400, website: 'https://renaissance.stonybrookmedicine.edu' },
  { id: 'ny-buffalo', name: 'Jacobs School of Medicine and Biomedical Sciences at University at Buffalo', city: 'Buffalo', state: 'New York', est: 1846, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 180, tuitionUSD: 71400, website: 'https://medicine.buffalo.edu' },
  { id: 'ny-cuny', name: 'CUNY School of Medicine', city: 'New York', state: 'New York', est: 2016, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 70, tuitionUSD: 68500, website: 'https://www.ccny.cuny.edu/csom' },
  { id: 'ny-columbia', name: 'Columbia University Vagelos College of Physicians and Surgeons', city: 'New York', state: 'New York', est: 1767, mgmt: 'Private', accred: 'LCME (MD)', seats: 140, tuitionUSD: 73800, website: 'https://www.vagelos.columbia.edu' },
  { id: 'ny-weill-cornell', name: 'Weill Cornell Medical College', city: 'New York', state: 'New York', est: 1898, mgmt: 'Private', accred: 'LCME (MD)', seats: 106, tuitionUSD: 71500, website: 'https://weill.cornell.edu' },
  { id: 'ny-nyu-grossman', name: 'NYU Grossman School of Medicine', city: 'New York', state: 'New York', est: 1841, mgmt: 'Private', accred: 'LCME (MD)', seats: 102, tuitionUSD: 0, website: 'https://med.nyu.edu', note: 'Full-tuition scholarships awarded to all MD students' },
  { id: 'ny-nyu-li', name: 'NYU Grossman Long Island School of Medicine', city: 'Mineola', state: 'New York', est: 2019, mgmt: 'Private', accred: 'LCME (MD)', seats: 24, tuitionUSD: 0, website: 'https://medli.nyu.edu', note: '3-year primary-care MD with full-tuition scholarship' },
  { id: 'ny-mount-sinai', name: 'Icahn School of Medicine at Mount Sinai', city: 'New York', state: 'New York', est: 1963, mgmt: 'Private', accred: 'LCME (MD)', seats: 140, tuitionUSD: 68500, website: 'https://icahn.mssm.edu' },
  { id: 'ny-einstein', name: 'Albert Einstein College of Medicine', city: 'Bronx', state: 'New York', est: 1955, mgmt: 'Private', accred: 'LCME (MD)', seats: 183, tuitionUSD: 0, website: 'https://einsteinmed.edu', note: 'Tuition-free MD program funded via $1B endowment' },
  { id: 'ny-rochester', name: 'University of Rochester School of Medicine and Dentistry', city: 'Rochester', state: 'New York', est: 1925, mgmt: 'Private', accred: 'LCME (MD)', seats: 104, tuitionUSD: 69900, website: 'https://www.urmc.rochester.edu/education/md.aspx' },
  { id: 'ny-hofstra', name: 'Donald and Barbara Zucker School of Medicine at Hofstra/Northwell', city: 'Hempstead', state: 'New York', est: 2008, mgmt: 'Private', accred: 'LCME (MD)', seats: 100, tuitionUSD: 63900, website: 'https://medicine.hofstra.edu' },
  { id: 'ny-albany', name: 'Albany Medical College', city: 'Albany', state: 'New York', est: 1839, mgmt: 'Private', accred: 'LCME (MD)', seats: 145, tuitionUSD: 66800, website: 'https://www.albanymed.org/education/medical-college' },
  { id: 'ny-nymc', name: 'New York Medical College (NYMC)', city: 'Valhalla', state: 'New York', est: 1860, mgmt: 'Private', accred: 'LCME (MD)', seats: 215, tuitionUSD: 67800, website: 'https://www.nymc.edu/school-of-medicine-som' },
  { id: 'ny-nyitcom', name: 'New York Institute of Technology College of Osteopathic Medicine (NYITCOM)', city: 'Old Westbury', state: 'New York', est: 1977, mgmt: 'Private', accred: 'COCA (DO)', seats: 310, tuitionUSD: 65200, website: 'https://www.nyit.edu/medicine' },
  { id: 'ny-tourocom', name: 'Touro College of Osteopathic Medicine (TouroCOM – Harlem & Middletown)', city: 'New York', state: 'New York', est: 2007, mgmt: 'Private', accred: 'COCA (DO)', seats: 270, tuitionUSD: 64500, website: 'https://tourocom.touro.edu' },
  { id: 'ny-lecom-elmira', name: 'Lake Erie College of Osteopathic Medicine (LECOM) – Elmira', city: 'Elmira', state: 'New York', est: 2020, mgmt: 'Private', accred: 'COCA (DO)', seats: 115, tuitionUSD: 41800, website: 'https://lecom.edu/campuses/elmira' },

  // NORTH CAROLINA (5)
  { id: 'nc-unc', name: 'University of North Carolina at Chapel Hill School of Medicine', city: 'Chapel Hill', state: 'North Carolina', est: 1879, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 204, tuitionUSD: 66900, website: 'https://www.med.unc.edu' },
  { id: 'nc-ecu-brody', name: 'Brody School of Medicine at East Carolina University', city: 'Greenville', state: 'North Carolina', est: 1977, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 86, tuitionUSD: 58900, website: 'https://medicine.ecu.edu' },
  { id: 'nc-duke', name: 'Duke University School of Medicine', city: 'Durham', state: 'North Carolina', est: 1930, mgmt: 'Private', accred: 'LCME (MD)', seats: 123, tuitionUSD: 71600, website: 'https://medschool.duke.edu' },
  { id: 'nc-wake-forest', name: 'Wake Forest University School of Medicine', city: 'Winston-Salem', state: 'North Carolina', est: 1902, mgmt: 'Private', accred: 'LCME (MD)', seats: 145, tuitionUSD: 67800, website: 'https://school.wakehealth.edu' },
  { id: 'nc-cusom', name: 'Campbell University Jerry M. Wallace School of Osteopathic Medicine (CUSOM)', city: 'Lillington', state: 'North Carolina', est: 2013, mgmt: 'Private', accred: 'COCA (DO)', seats: 162, tuitionUSD: 61500, website: 'https://medicine.campbell.edu' },

  // NORTH DAKOTA (1)
  { id: 'nd-und', name: 'University of North Dakota School of Medicine & Health Sciences', city: 'Grand Forks', state: 'North Dakota', est: 1905, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 78, tuitionUSD: 67200, website: 'https://med.und.edu' },

  // OHIO (7)
  { id: 'oh-osu', name: 'The Ohio State University College of Medicine', city: 'Columbus', state: 'Ohio', est: 1914, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 207, tuitionUSD: 59800, website: 'https://medicine.osu.edu' },
  { id: 'oh-uc', name: 'University of Cincinnati College of Medicine', city: 'Cincinnati', state: 'Ohio', est: 1819, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 180, tuitionUSD: 60400, website: 'https://med.uc.edu' },
  { id: 'oh-toledo', name: 'University of Toledo College of Medicine and Life Sciences', city: 'Toledo', state: 'Ohio', est: 1964, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 175, tuitionUSD: 71900, website: 'https://www.utoledo.edu/med' },
  { id: 'oh-wright-state', name: 'Wright State University Boonshoft School of Medicine', city: 'Dayton', state: 'Ohio', est: 1973, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 130, tuitionUSD: 67400, website: 'https://medicine.wright.edu' },
  { id: 'oh-neomed', name: 'Northeast Ohio Medical University (NEOMED) College of Medicine', city: 'Rootstown', state: 'Ohio', est: 1973, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 165, tuitionUSD: 84200, website: 'https://www.neomed.edu/medicine' },
  { id: 'oh-cwru', name: 'Case Western Reserve University School of Medicine (incl. Cleveland Clinic Lerner)', city: 'Cleveland', state: 'Ohio', est: 1843, mgmt: 'Private', accred: 'LCME (MD)', seats: 217, tuitionUSD: 72600, website: 'https://case.edu/medicine' },
  { id: 'oh-ouhcom', name: 'Ohio University Heritage College of Osteopathic Medicine (OU-HCOM)', city: 'Athens', state: 'Ohio', est: 1975, mgmt: 'Public / State Govt', accred: 'COCA (DO)', seats: 256, tuitionUSD: 62500, website: 'https://www.ohio.edu/medicine' },

  // OKLAHOMA (2)
  { id: 'ok-ou', name: 'University of Oklahoma College of Medicine', city: 'Oklahoma City', state: 'Oklahoma', est: 1900, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 165, tuitionUSD: 67800, website: 'https://medicine.ouhsc.edu' },
  { id: 'ok-osu-com', name: 'Oklahoma State University Center for Health Sciences College of Osteopathic Medicine (OSU-COM)', city: 'Tulsa', state: 'Oklahoma', est: 1972, mgmt: 'Public / State Govt', accred: 'COCA (DO)', seats: 165, tuitionUSD: 59800, website: 'https://medicine.okstate.edu/com' },

  // OREGON (2)
  { id: 'or-ohsu', name: 'Oregon Health & Science University (OHSU) School of Medicine', city: 'Portland', state: 'Oregon', est: 1887, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 150, tuitionUSD: 74900, website: 'https://www.ohsu.edu/school-of-medicine' },
  { id: 'or-westernu-nw', name: 'Western University of Health Sciences COMP-Northwest', city: 'Lebanon', state: 'Oregon', est: 2011, mgmt: 'Private', accred: 'COCA (DO)', seats: 108, tuitionUSD: 66800, website: 'https://www.westernu.edu/osteopathic/comp-northwest' },

  // PENNSYLVANIA (10)
  { id: 'pa-pitt', name: 'University of Pittsburgh School of Medicine', city: 'Pittsburgh', state: 'Pennsylvania', est: 1886, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 148, tuitionUSD: 68900, website: 'https://www.medschool.pitt.edu' },
  { id: 'pa-penn-state', name: 'Pennsylvania State University College of Medicine', city: 'Hershey', state: 'Pennsylvania', est: 1963, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 152, tuitionUSD: 64200, website: 'https://med.psu.edu' },
  { id: 'pa-temple', name: 'Lewis Katz School of Medicine at Temple University', city: 'Philadelphia', state: 'Pennsylvania', est: 1901, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 220, tuitionUSD: 64900, website: 'https://medicine.temple.edu' },
  { id: 'pa-upenn', name: 'Perelman School of Medicine at the University of Pennsylvania', city: 'Philadelphia', state: 'Pennsylvania', est: 1765, mgmt: 'Private', accred: 'LCME (MD)', seats: 152, tuitionUSD: 71900, website: 'https://www.med.upenn.edu' },
  { id: 'pa-jefferson', name: 'Sidney Kimmel Medical College at Thomas Jefferson University', city: 'Philadelphia', state: 'Pennsylvania', est: 1824, mgmt: 'Private', accred: 'LCME (MD)', seats: 272, tuitionUSD: 66400, website: 'https://www.jefferson.edu/academics/colleges-schools-institutes/skmc.html' },
  { id: 'pa-drexel', name: 'Drexel University College of Medicine', city: 'Philadelphia', state: 'Pennsylvania', est: 1848, mgmt: 'Private', accred: 'LCME (MD)', seats: 300, tuitionUSD: 71400, website: 'https://drexel.edu/medicine' },
  { id: 'pa-geisinger', name: 'Geisinger Commonwealth School of Medicine', city: 'Scranton', state: 'Pennsylvania', est: 2008, mgmt: 'Private', accred: 'LCME (MD)', seats: 115, tuitionUSD: 67800, website: 'https://www.geisinger.edu/gchs/education/school-of-medicine' },
  { id: 'pa-pcom', name: 'Philadelphia College of Osteopathic Medicine (PCOM)', city: 'Philadelphia', state: 'Pennsylvania', est: 1899, mgmt: 'Private', accred: 'COCA (DO)', seats: 270, tuitionUSD: 62200, website: 'https://www.pcom.edu' },
  { id: 'pa-lecom-erie', name: 'Lake Erie College of Osteopathic Medicine (LECOM – Erie & Seton Hill)', city: 'Erie', state: 'Pennsylvania', est: 1992, mgmt: 'Private', accred: 'COCA (DO)', seats: 375, tuitionUSD: 41800, website: 'https://lecom.edu' },
  { id: 'pa-duquesne', name: 'Duquesne University College of Osteopathic Medicine (DUQCOM)', city: 'Pittsburgh', state: 'Pennsylvania', est: 2024, mgmt: 'Private', accred: 'COCA (DO)', seats: 85, tuitionUSD: 62800, website: 'https://www.duq.edu/academics/colleges-and-schools/osteopathic-medicine' },

  // PUERTO RICO (4)
  { id: 'pr-upr', name: 'University of Puerto Rico School of Medicine', city: 'San Juan', state: 'Puerto Rico', est: 1950, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 115, tuitionUSD: 44800, website: 'https://md.rcm.upr.edu' },
  { id: 'pr-ponce', name: 'Ponce Health Sciences University School of Medicine', city: 'Ponce', state: 'Puerto Rico', est: 1977, mgmt: 'Private', accred: 'LCME (MD)', seats: 150, tuitionUSD: 61500, website: 'https://www.psm.edu' },
  { id: 'pr-ucc', name: 'Universidad Central del Caribe School of Medicine', city: 'Bayamón', state: 'Puerto Rico', est: 1976, mgmt: 'Private', accred: 'LCME (MD)', seats: 78, tuitionUSD: 58900, website: 'https://www.uccaribe.edu' },
  { id: 'pr-sjb', name: 'San Juan Bautista School of Medicine', city: 'Caguas', state: 'Puerto Rico', est: 1978, mgmt: 'Private', accred: 'LCME (MD)', seats: 68, tuitionUSD: 52500, website: 'https://www.sanjuanbautista.edu' },

  // RHODE ISLAND (1)
  { id: 'ri-brown', name: 'The Warren Alpert Medical School of Brown University', city: 'Providence', state: 'Rhode Island', est: 1972, mgmt: 'Private', accred: 'LCME (MD)', seats: 144, tuitionUSD: 72400, website: 'https://medical.brown.edu' },

  // SOUTH CAROLINA (4)
  { id: 'sc-musc', name: 'Medical University of South Carolina (MUSC) College of Medicine', city: 'Charleston', state: 'South Carolina', est: 1824, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 175, tuitionUSD: 69900, website: 'https://medicine.musc.edu' },
  { id: 'sc-usc-columbia', name: 'University of South Carolina School of Medicine Columbia', city: 'Columbia', state: 'South Carolina', est: 1977, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 100, tuitionUSD: 89800, website: 'https://sc.edu/study/colleges_schools/medicine' },
  { id: 'sc-usc-greenville', name: 'University of South Carolina School of Medicine Greenville', city: 'Greenville', state: 'South Carolina', est: 2012, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 106, tuitionUSD: 89800, website: 'https://sc.edu/study/colleges_schools/medicine_greenville' },
  { id: 'sc-vcom', name: 'Edward Via College of Osteopathic Medicine (VCOM) – Carolinas', city: 'Spartanburg', state: 'South Carolina', est: 2011, mgmt: 'Private', accred: 'COCA (DO)', seats: 162, tuitionUSD: 52800, website: 'https://www.vcom.edu/locations/carolinas' },

  // SOUTH DAKOTA (1)
  { id: 'sd-usd-sanford', name: 'University of South Dakota Sanford School of Medicine', city: 'Vermillion', state: 'South Dakota', est: 1907, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 71, tuitionUSD: 81400, website: 'https://www.usd.edu/academics/colleges-and-schools/sanford-school-of-medicine' },

  // TENNESSEE (7)
  { id: 'tn-uthsc', name: 'University of Tennessee Health Science Center College of Medicine', city: 'Memphis', state: 'Tennessee', est: 1911, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 175, tuitionUSD: 69900, website: 'https://www.uthsc.edu/medicine' },
  { id: 'tn-etsu-quillen', name: 'East Tennessee State University James H. Quillen College of Medicine', city: 'Johnson City', state: 'Tennessee', est: 1974, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 78, tuitionUSD: 71400, website: 'https://www.etsu.edu/com' },
  { id: 'tn-vanderbilt', name: 'Vanderbilt University School of Medicine', city: 'Nashville', state: 'Tennessee', est: 1874, mgmt: 'Private', accred: 'LCME (MD)', seats: 96, tuitionUSD: 69500, website: 'https://medschool.vanderbilt.edu' },
  { id: 'tn-meharry', name: 'Meharry Medical College School of Medicine', city: 'Nashville', state: 'Tennessee', est: 1876, mgmt: 'Private', accred: 'LCME (MD)', seats: 115, tuitionUSD: 60800, website: 'https://www.mmc.edu' },
  { id: 'tn-belmont-frist', name: 'Thomas F. Frist, Jr. College of Medicine at Belmont University', city: 'Nashville', state: 'Tennessee', est: 2024, mgmt: 'Private', accred: 'LCME (MD)', seats: 50, tuitionUSD: 64900, website: 'https://www.belmont.edu/medicine' },
  { id: 'tn-lmu-dcom', name: 'Lincoln Memorial University DeBusk College of Osteopathic Medicine (LMU-DCOM)', city: 'Harrogate', state: 'Tennessee', est: 2007, mgmt: 'Private', accred: 'COCA (DO)', seats: 425, tuitionUSD: 59800, website: 'https://www.lmunet.edu/debusk-college-of-osteopathic-medicine' },
  { id: 'tn-baptist-com', name: 'Baptist Health Sciences University College of Osteopathic Medicine (BUCOM)', city: 'Memphis', state: 'Tennessee', est: 2024, mgmt: 'Private', accred: 'COCA (DO)', seats: 75, tuitionUSD: 56500, website: 'https://www.baptistu.edu/bucom' },

  // TEXAS (16)
  { id: 'tx-utsw', name: 'University of Texas Southwestern Medical School', city: 'Dallas', state: 'Texas', est: 1943, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 230, tuitionUSD: 37800, website: 'https://www.utsouthwestern.edu/education/medical-school' },
  { id: 'tx-mcgovern', name: 'McGovern Medical School at UTHealth Houston', city: 'Houston', state: 'Texas', est: 1970, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 240, tuitionUSD: 36900, website: 'https://med.uth.edu' },
  { id: 'tx-long', name: 'Joe R. and Teresa Lozano Long School of Medicine at UT Health San Antonio', city: 'San Antonio', state: 'Texas', est: 1959, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 225, tuitionUSD: 38200, website: 'https://lsom.uthscsa.edu' },
  { id: 'tx-utmb', name: 'John Sealy School of Medicine at UT Medical Branch (UTMB)', city: 'Galveston', state: 'Texas', est: 1891, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 230, tuitionUSD: 37500, website: 'https://www.utmb.edu/som' },
  { id: 'tx-dell', name: 'Dell Medical School at The University of Texas at Austin', city: 'Austin', state: 'Texas', est: 2016, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 50, tuitionUSD: 37400, website: 'https://dellmed.utexas.edu' },
  { id: 'tx-utrgv', name: 'University of Texas Rio Grande Valley (UTRGV) School of Medicine', city: 'Edinburg', state: 'Texas', est: 2016, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 55, tuitionUSD: 36800, website: 'https://www.utrgv.edu/school-of-medicine' },
  { id: 'tx-ut-tyler', name: 'The University of Texas at Tyler School of Medicine', city: 'Tyler', state: 'Texas', est: 2023, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 40, tuitionUSD: 36200, website: 'https://www.uttyler.edu/medicine' },
  { id: 'tx-tamu', name: 'Texas A&M University Naresh K. Vashisht College of Medicine', city: 'Bryan', state: 'Texas', est: 1977, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 200, tuitionUSD: 36500, website: 'https://medicine.tamu.edu' },
  { id: 'tx-ttuhsc-lubbock', name: 'Texas Tech University Health Sciences Center School of Medicine', city: 'Lubbock', state: 'Texas', est: 1969, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 180, tuitionUSD: 36900, website: 'https://www.ttuhsc.edu/medicine' },
  { id: 'tx-ttuhsc-elpaso', name: 'Texas Tech University Health Sciences Center El Paso Paul L. Foster School of Medicine', city: 'El Paso', state: 'Texas', est: 2009, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 120, tuitionUSD: 36900, website: 'https://ttuhscep.edu/som' },
  { id: 'tx-uh-fertitta', name: 'University of Houston Tilman J. Fertitta Family College of Medicine', city: 'Houston', state: 'Texas', est: 2020, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 60, tuitionUSD: 37200, website: 'https://www.uh.edu/medicine' },
  { id: 'tx-baylor', name: 'Baylor College of Medicine', city: 'Houston', state: 'Texas', est: 1900, mgmt: 'Private', accred: 'LCME (MD)', seats: 226, tuitionUSD: 37800, website: 'https://www.bcm.edu' },
  { id: 'tx-tcu', name: 'Anne Burnett Marion School of Medicine at TCU', city: 'Fort Worth', state: 'Texas', est: 2019, mgmt: 'Private', accred: 'LCME (MD)', seats: 60, tuitionUSD: 71900, website: 'https://medicine.tcu.edu' },
  { id: 'tx-unthsc-tcom', name: 'University of North Texas Health Science Center Texas College of Osteopathic Medicine (TCOM)', city: 'Fort Worth', state: 'Texas', est: 1970, mgmt: 'Public / State Govt', accred: 'COCA (DO)', seats: 230, tuitionUSD: 34200, website: 'https://www.unthsc.edu/texas-college-of-osteopathic-medicine' },
  { id: 'tx-shsu-com', name: 'Sam Houston State University College of Osteopathic Medicine (SHSU-COM)', city: 'Conroe', state: 'Texas', est: 2020, mgmt: 'Public / State Govt', accred: 'COCA (DO)', seats: 150, tuitionUSD: 58900, website: 'https://www.shsu.edu/academics/osteopathic-medicine' },
  { id: 'tx-uiwsom', name: 'University of the Incarnate Word School of Osteopathic Medicine (UIWSOM)', city: 'San Antonio', state: 'Texas', est: 2017, mgmt: 'Private', accred: 'COCA (DO)', seats: 162, tuitionUSD: 62800, website: 'https://osteopathic-medicine.uiw.edu' },

  // UTAH (3)
  { id: 'ut-uofu', name: 'Spencer Fox Eccles School of Medicine at the University of Utah', city: 'Salt Lake City', state: 'Utah', est: 1905, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 125, tuitionUSD: 82400, website: 'https://medicine.utah.edu' },
  { id: 'ut-rvu-su', name: 'Rocky Vista University College of Osteopathic Medicine – Southern Utah', city: 'Ivins', state: 'Utah', est: 2017, mgmt: 'Private', accred: 'COCA (DO)', seats: 162, tuitionUSD: 66400, website: 'https://www.rvu.edu/ut' },
  { id: 'ut-noorda', name: 'Noorda College of Osteopathic Medicine', city: 'Provo', state: 'Utah', est: 2021, mgmt: 'Private', accred: 'COCA (DO)', seats: 180, tuitionUSD: 61800, website: 'https://www.noordacom.org' },

  // VERMONT (1)
  { id: 'vt-uvm', name: 'Robert Larner, M.D. College of Medicine at The University of Vermont', city: 'Burlington', state: 'Vermont', est: 1822, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 124, tuitionUSD: 68900, website: 'https://www.med.uvm.edu' },

  // VIRGINIA (6)
  { id: 'va-uva', name: 'University of Virginia (UVA) School of Medicine', city: 'Charlottesville', state: 'Virginia', est: 1819, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 156, tuitionUSD: 66800, website: 'https://med.virginia.edu' },
  { id: 'va-vcu', name: 'Virginia Commonwealth University (VCU) School of Medicine', city: 'Richmond', state: 'Virginia', est: 1838, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 184, tuitionUSD: 64200, website: 'https://medschool.vcu.edu' },
  { id: 'va-evms', name: 'Eastern Virginia Medical School (EVMS) at Old Dominion University', city: 'Norfolk', state: 'Virginia', est: 1973, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 150, tuitionUSD: 67900, website: 'https://www.evms.edu' },
  { id: 'va-vtcsom', name: 'Virginia Tech Carilion School of Medicine', city: 'Roanoke', state: 'Virginia', est: 2010, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 49, tuitionUSD: 60800, website: 'https://medicine.vtc.vt.edu' },
  { id: 'va-vcom', name: 'Edward Via College of Osteopathic Medicine (VCOM) – Virginia', city: 'Blacksburg', state: 'Virginia', est: 2002, mgmt: 'Private', accred: 'COCA (DO)', seats: 190, tuitionUSD: 52800, website: 'https://www.vcom.edu/locations/virginia' },
  { id: 'va-lucom', name: 'Liberty University College of Osteopathic Medicine (LUCOM)', city: 'Lynchburg', state: 'Virginia', est: 2014, mgmt: 'Private', accred: 'COCA (DO)', seats: 162, tuitionUSD: 52500, website: 'https://www.liberty.edu/lucom' },

  // WASHINGTON (3)
  { id: 'wa-uw', name: 'University of Washington School of Medicine (WWAMI)', city: 'Seattle', state: 'Washington', est: 1946, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 275, tuitionUSD: 71900, website: 'https://www.uwmedicine.org/school-of-medicine' },
  { id: 'wa-wsu', name: 'Washington State University Elson S. Floyd College of Medicine', city: 'Spokane', state: 'Washington', est: 2015, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 80, tuitionUSD: 44500, website: 'https://medicine.wsu.edu' },
  { id: 'wa-pnwu', name: 'Pacific Northwest University of Health Sciences College of Osteopathic Medicine (PNWU-COM)', city: 'Yakima', state: 'Washington', est: 2008, mgmt: 'Private', accred: 'COCA (DO)', seats: 144, tuitionUSD: 63800, website: 'https://www.pnwu.edu/academics/college-of-osteopathic-medicine' },

  // WEST VIRGINIA (3)
  { id: 'wv-wvu', name: 'West Virginia University School of Medicine', city: 'Morgantown', state: 'West Virginia', est: 1902, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 112, tuitionUSD: 67800, website: 'https://medicine.wvu.edu' },
  { id: 'wv-marshall', name: 'Marshall University Joan C. Edwards School of Medicine', city: 'Huntington', state: 'West Virginia', est: 1977, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 80, tuitionUSD: 62500, website: 'https://jcesom.marshall.edu' },
  { id: 'wv-wvsom', name: 'West Virginia School of Osteopathic Medicine (WVSOM)', city: 'Lewisburg', state: 'West Virginia', est: 1974, mgmt: 'Public / State Govt', accred: 'COCA (DO)', seats: 200, tuitionUSD: 58900, website: 'https://www.wvsom.edu' },

  // WISCONSIN (2)
  { id: 'wi-uw', name: 'University of Wisconsin School of Medicine and Public Health (UW SMPH)', city: 'Madison', state: 'Wisconsin', est: 1907, mgmt: 'Public / State Govt', accred: 'LCME (MD)', seats: 175, tuitionUSD: 59800, website: 'https://www.med.wisc.edu' },
  { id: 'wi-mcw', name: 'Medical College of Wisconsin (MCW)', city: 'Milwaukee', state: 'Wisconsin', est: 1893, mgmt: 'Private', accred: 'LCME (MD)', seats: 256, tuitionUSD: 66900, website: 'https://www.mcw.edu' },
];

export const US_ACCREDITED_MEDICAL_COLLEGES: University[] = US_MEDICAL_SCHOOL_SEEDS.map((s) => {
  const tuitionFeeAnnualINR = Math.round(s.tuitionUSD * USD_TO_INR);
  const hostelFeeAnnualINR = 1150000;
  const estimatedLivingAnnualINR = 650000;
  const totalEstimatedCourseCostINR = Math.round(
    tuitionFeeAnnualINR * 4 + (hostelFeeAnnualINR + estimatedLivingAnnualINR) * 4
  );

  const degreeLabel =
    s.accred === 'LCME (MD)'
      ? 'Doctor of Medicine – MD (4 Years Post-BS)'
      : 'Doctor of Osteopathic Medicine – DO (4 Years Post-BS)';

  const tuitionFeeLabel =
    s.tuitionUSD === 0
      ? `USD 0 Tuition (${s.note || 'Scholarship / Federal Funded'})`
      : `USD ${s.tuitionUSD.toLocaleString('en-US')} / yr (~₹${(tuitionFeeAnnualINR / 100000).toFixed(2)}L)`;

  const authority =
    s.accred === 'LCME (MD)'
      ? 'LCME (Liaison Committee on Medical Education) & AAMC USA'
      : 'COCA (Commission on Osteopathic College Accreditation) & AACOM USA';

  const sourceUrl =
    s.accred === 'LCME (MD)'
      ? 'https://lcme.org/directory/'
      : 'https://www.aacom.org/become-a-doctor/us-colleges-of-osteopathic-medicine';

  const applicationSystem = s.state === 'Texas' && s.mgmt === 'Public / State Govt'
    ? 'TMDSAS (Texas) / MCAT + BS Pre-Med'
    : s.accred === 'LCME (MD)'
    ? 'AMCAS + MCAT + Accredited Bachelor’s Degree (Pre-Med)'
    : 'AACOMAS + MCAT + Accredited Bachelor’s Degree (Pre-Med)';

  return {
    id: `uni-us-${s.id}`,
    slug: `us-${s.id}`,
    name: s.name,
    country: 'USA',
    city: `${s.city}, ${s.state}`,
    state: s.state,
    managementType: s.mgmt,
    accreditationBody: s.accred,
    annualMbbsSeats: s.seats,
    affiliatingUniversity: s.accred === 'LCME (MD)' ? 'AAMC / LCME Accredited MD' : 'AACOM / COCA Accredited DO',
    establishedYear: s.est,
    officialWebsite: s.website,
    officialFeePageUrl: s.website,
    officialContactEmail: 'admissions@cscglobalpath.in',
    officialContactPhone: '+1 (202) 828-0400 (AAMC / US Desk)',
    coursesOffered: [
      degreeLabel,
      'USMLE / COMLEX Clinical Licensing Pathway',
      'Pre-Med / Biomedical Research & Residency Track',
    ],
    nativeCurrency: 'USD',
    nativeTuitionAnnual: s.tuitionUSD,
    fxRateToINR: USD_TO_INR,
    feeDurationYears: 4,
    tuitionFeeAnnualINR,
    tuitionFeeLabel,
    hostelFeeAnnualINR,
    estimatedLivingAnnualINR,
    totalEstimatedCourseCostINR,
    courseDuration: '4 Years MD/DO (Post-Bachelor’s Pre-Med · USMLE/COMLEX)',
    mediumOfInstruction: 'English Medium',
    eligibility: `${applicationSystem} + TOEFL/IELTS (for international applicants where accepted)`,
    applicationDeadline: '2026-11-15',
    availableIntakes: ['August / Fall Intake'],
    facilities: [
      `${s.seats} Annual Entering Class Seats`,
      `${s.mgmt} Academic Medical Center`,
      `${s.accred} Accredited Clinical Clerkships`,
      'WDOMS Listed · USMLE / Residency Match Eligible',
    ],
    campusInfo: `${s.mgmt} ${s.accred} accredited medical school in ${s.city}, ${s.state} (Est. ${s.est})${s.note ? `. ${s.note}.` : '.'}`,
    clinicalTrainingInfo: `Core third- and fourth-year clinical clerkships across affiliated teaching hospitals in ${s.city}, ${s.state} preparing graduates for NRMP Residency Match.`,
    recognitions: [
      {
        authority,
        status: `Accredited US Medical School (${s.mgmt} · ${s.accred} · WDOMS Listed)`,
        sourceName: s.accred === 'LCME (MD)' ? 'LCME / AAMC / WDOMS' : 'COCA / AACOM / WDOMS',
        sourceUrl,
        lastVerifiedDate: '2026-11-29',
      },
    ],
    lastVerifiedDate: '2026-11-29',
  };
});
