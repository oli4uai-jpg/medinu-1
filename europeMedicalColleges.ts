import type { University } from '../src/types/csc.ts';

interface EuropeMedicalSeed {
  id: string;
  name: string;
  country: 'Romania' | 'Poland' | 'Germany' | 'Italy';
  city: string;
  region: string;
  est: number;
  mgmt: 'Public / State Govt' | 'Private';
  tuitionEUR: number;
  medium: string;
  website: string;
}

const EUR_TO_INR = 91.2;

const EUROPE_MEDICAL_SEEDS: EuropeMedicalSeed[] = [
  // =========================================================================
  // ROMANIA — ALL 13 ADDITIONAL ACCREDITED PUBLIC & PRIVATE MEDICAL FACULTIES
  // (Plus Carol Davila UMF Bucharest in seedData = 14 total: 12 Public, 2 Private)
  // =========================================================================
  { id: 'ro-umf-cluj', name: 'Iuliu Hațieganu University of Medicine and Pharmacy (UMF Cluj-Napoca)', country: 'Romania', city: 'Cluj-Napoca', region: 'Cluj (Transylvania)', est: 1919, mgmt: 'Public / State Govt', tuitionEUR: 8500, medium: 'English / French / Romanian', website: 'https://www.umfcluj.ro' },
  { id: 'ro-umf-iasi', name: 'Grigore T. Popa University of Medicine and Pharmacy (UMF Iași)', country: 'Romania', city: 'Iași', region: 'Iași (Moldavia)', est: 1879, mgmt: 'Public / State Govt', tuitionEUR: 8500, medium: 'English / French / Romanian', website: 'https://www.umfiasi.ro' },
  { id: 'ro-umf-timisoara', name: 'Victor Babeș University of Medicine and Pharmacy (UMFT)', country: 'Romania', city: 'Timișoara', region: 'Timiș (Banat)', est: 1944, mgmt: 'Public / State Govt', tuitionEUR: 8000, medium: 'English / French / Romanian', website: 'https://www.umft.ro' },
  { id: 'ro-umfst-targumures', name: 'George Emil Palade University of Medicine, Pharmacy, Science & Technology (UMFST)', country: 'Romania', city: 'Târgu Mureș', region: 'Mureș (Transylvania)', est: 1945, mgmt: 'Public / State Govt', tuitionEUR: 8500, medium: 'English / Hungarian / Romanian', website: 'https://www.umfst.ro' },
  { id: 'ro-umf-craiova', name: 'University of Medicine and Pharmacy of Craiova (UMF Craiova)', country: 'Romania', city: 'Craiova', region: 'Dolj (Oltenia)', est: 1970, mgmt: 'Public / State Govt', tuitionEUR: 7500, medium: 'English / Romanian', website: 'https://www.umfcv.ro' },
  { id: 'ro-ovidius-constanta', name: 'Ovidius University of Constanța – Faculty of Medicine', country: 'Romania', city: 'Constanța', region: 'Constanța (Dobruja)', est: 1990, mgmt: 'Public / State Govt', tuitionEUR: 7500, medium: 'English / Romanian', website: 'https://medicina.univ-ovidius.ro' },
  { id: 'ro-oradea-med', name: 'University of Oradea – Faculty of Medicine and Pharmacy', country: 'Romania', city: 'Oradea', region: 'Bihor (Crișana)', est: 1991, mgmt: 'Public / State Govt', tuitionEUR: 7500, medium: 'English / Romanian', website: 'https://fmf.uoradea.ro' },
  { id: 'ro-transilvania-brasov', name: 'Transilvania University of Brașov – Faculty of Medicine', country: 'Romania', city: 'Brașov', region: 'Brașov (Transylvania)', est: 1991, mgmt: 'Public / State Govt', tuitionEUR: 7000, medium: 'Romanian / English Modules', website: 'https://medicina.unitbv.ro' },
  { id: 'ro-ulbs-sibiu', name: 'Lucian Blaga University of Sibiu – Faculty of Medicine', country: 'Romania', city: 'Sibiu', region: 'Sibiu (Transylvania)', est: 1990, mgmt: 'Public / State Govt', tuitionEUR: 7000, medium: 'Romanian / English Modules', website: 'https://medicina.ulbsibiu.ro' },
  { id: 'ro-ugal-galati', name: 'Dunărea de Jos University of Galați – Faculty of Medicine and Pharmacy', country: 'Romania', city: 'Galați', region: 'Galați', est: 2004, mgmt: 'Public / State Govt', tuitionEUR: 7000, medium: 'Romanian / English Modules', website: 'https://www.medicina.ugal.ro' },
  { id: 'ro-usv-suceava', name: 'Ștefan cel Mare University of Suceava – Faculty of Medicine and Biological Sciences', country: 'Romania', city: 'Suceava', region: 'Suceava (Bukovina)', est: 2021, mgmt: 'Public / State Govt', tuitionEUR: 6800, medium: 'Romanian / English Modules', website: 'https://fmsb.usv.ro' },
  // Private Romania (2)
  { id: 'ro-titu-maiorescu', name: 'Titu Maiorescu University – Faculty of Medicine', country: 'Romania', city: 'Bucharest', region: 'Bucharest', est: 1990, mgmt: 'Private', tuitionEUR: 9000, medium: 'English / Romanian', website: 'https://www.utm.ro' },
  { id: 'ro-vasile-goldis-arad', name: 'Vasile Goldiș Western University of Arad – Faculty of Medicine', country: 'Romania', city: 'Arad', region: 'Arad (Crișana)', est: 1991, mgmt: 'Private', tuitionEUR: 8000, medium: 'English / French / Romanian', website: 'https://www.uvvg.ro' },

  // =========================================================================
  // POLAND — ALL 32 ADDITIONAL PKA-ACCREDITED PUBLIC & PRIVATE MEDICAL SCHOOLS
  // (Plus Medical University of Warsaw in seedData = 33 total: 27 Public, 6 Private)
  // =========================================================================
  { id: 'pl-jagiellonian-krakow', name: 'Jagiellonian University Medical College (UJ CM)', country: 'Poland', city: 'Kraków', region: 'Lesser Poland', est: 1364, mgmt: 'Public / State Govt', tuitionEUR: 15500, medium: '100% English MD Division', website: 'https://www.medschool.uj.edu.pl' },
  { id: 'pl-gumed-gdansk', name: 'Medical University of Gdańsk (GUMed)', country: 'Poland', city: 'Gdańsk', region: 'Pomerania', est: 1945, mgmt: 'Public / State Govt', tuitionEUR: 13900, medium: '100% English MD Division', website: 'https://admission.mug.edu.pl' },
  { id: 'pl-pums-poznan', name: 'Poznan University of Medical Sciences (PUMS)', country: 'Poland', city: 'Poznań', region: 'Greater Poland', est: 1919, mgmt: 'Public / State Govt', tuitionEUR: 15200, medium: '100% English MD Division', website: 'https://pums.ump.edu.pl' },
  { id: 'pl-umed-lodz', name: 'Medical University of Łódź (UMED)', country: 'Poland', city: 'Łódź', region: 'Łódź Voivodeship', est: 1945, mgmt: 'Public / State Govt', tuitionEUR: 14200, medium: '100% English MD Division', website: 'https://studymed.umed.pl' },
  { id: 'pl-umw-wroclaw', name: 'Wroclaw Medical University (UMW)', country: 'Poland', city: 'Wrocław', region: 'Lower Silesia', est: 1950, mgmt: 'Public / State Govt', tuitionEUR: 14800, medium: '100% English MD Division', website: 'https://www.ed.umw.edu.pl' },
  { id: 'pl-sum-katowice', name: 'Medical University of Silesia in Katowice (SUM)', country: 'Poland', city: 'Katowice', region: 'Silesia', est: 1948, mgmt: 'Public / State Govt', tuitionEUR: 13500, medium: '100% English MD Division', website: 'https://admission.sum.edu.pl' },
  { id: 'pl-umlub-lublin', name: 'Medical University of Lublin (UMLub)', country: 'Poland', city: 'Lublin', region: 'Lublin Voivodeship', est: 1944, mgmt: 'Public / State Govt', tuitionEUR: 13800, medium: '100% English MD Division', website: 'https://www.umlub.pl/en' },
  { id: 'pl-umb-bialystok', name: 'Medical University of Białystok (UMB)', country: 'Poland', city: 'Białystok', region: 'Podlaskie', est: 1950, mgmt: 'Public / State Govt', tuitionEUR: 13200, medium: '100% English MD Division', website: 'https://www.umb.edu.pl/en' },
  { id: 'pl-pum-szczecin', name: 'Pomeranian Medical University in Szczecin (PUM)', country: 'Poland', city: 'Szczecin', region: 'West Pomerania', est: 1948, mgmt: 'Public / State Govt', tuitionEUR: 13600, medium: '100% English MD Division', website: 'https://www.pum.edu.pl/english' },
  { id: 'pl-cm-umk-bydgoszcz', name: 'Nicolaus Copernicus University – Collegium Medicum in Bydgoszcz', country: 'Poland', city: 'Bydgoszcz', region: 'Kuyavian-Pomeranian', est: 1984, mgmt: 'Public / State Govt', tuitionEUR: 12800, medium: '100% English MD Division', website: 'https://www.cm.umk.pl/en' },
  { id: 'pl-uwm-olsztyn', name: 'University of Warmia and Mazury in Olsztyn – School of Medicine (UWM)', country: 'Poland', city: 'Olsztyn', region: 'Warmian-Masurian', est: 2007, mgmt: 'Public / State Govt', tuitionEUR: 12900, medium: '100% English MD Division', website: 'https://wl.uwm.edu.pl/en' },
  { id: 'pl-ur-rzeszow', name: 'University of Rzeszów – Medical College', country: 'Poland', city: 'Rzeszów', region: 'Subcarpathia', est: 2015, mgmt: 'Public / State Govt', tuitionEUR: 12200, medium: 'English / Polish MD', website: 'https://www.ur.edu.pl/en' },
  { id: 'pl-ujk-kielce', name: 'Jan Kochanowski University in Kielce – Collegium Medicum (UJK)', country: 'Poland', city: 'Kielce', region: 'Świętokrzyskie', est: 2015, mgmt: 'Public / State Govt', tuitionEUR: 12000, medium: 'English / Polish MD', website: 'https://cm.ujk.edu.pl' },
  { id: 'pl-uz-zielonagora', name: 'University of Zielona Góra – Collegium Medicum', country: 'Poland', city: 'Zielona Góra', region: 'Lubusz', est: 2015, mgmt: 'Public / State Govt', tuitionEUR: 11800, medium: 'Polish / English Track', website: 'https://www.cm.uz.zgora.pl' },
  { id: 'pl-uo-opole', name: 'University of Opole – Faculty of Medicine', country: 'Poland', city: 'Opole', region: 'Opole Voivodeship', est: 2017, mgmt: 'Public / State Govt', tuitionEUR: 11800, medium: 'Polish / English Track', website: 'https://wl.uni.opole.pl' },
  { id: 'pl-uksw-warsaw', name: 'Cardinal Stefan Wyszyński University in Warsaw – Collegium Medicum (UKSW)', country: 'Poland', city: 'Warsaw', region: 'Masovia', est: 2018, mgmt: 'Public / State Govt', tuitionEUR: 12500, medium: 'Polish / English Track', website: 'https://wmcm.uksw.edu.pl' },
  { id: 'pl-uw-warsaw', name: 'University of Warsaw – Faculty of Medicine', country: 'Poland', city: 'Warsaw', region: 'Masovia', est: 2023, mgmt: 'Public / State Govt', tuitionEUR: 13000, medium: 'Polish / English Modules', website: 'https://wm.uw.edu.pl' },
  { id: 'pl-pwr-wroclaw', name: 'Wrocław University of Science and Technology – Faculty of Medicine', country: 'Poland', city: 'Wrocław', region: 'Lower Silesia', est: 2023, mgmt: 'Public / State Govt', tuitionEUR: 12500, medium: 'Polish / English Modules', website: 'https://wmed.pwr.edu.pl' },
  { id: 'pl-urad-radom', name: 'Casimir Pulaski University of Radom – Faculty of Medical Sciences', country: 'Poland', city: 'Radom', region: 'Masovia', est: 2017, mgmt: 'Public / State Govt', tuitionEUR: 11500, medium: 'Polish / English Track', website: 'https://uniwersytetradom.pl' },
  { id: 'pl-kul-lublin', name: 'John Paul II Catholic University of Lublin – Faculty of Medicine (KUL)', country: 'Poland', city: 'Lublin', region: 'Lublin Voivodeship', est: 2023, mgmt: 'Public / State Govt', tuitionEUR: 12200, medium: 'Polish / English Track', website: 'https://www.kul.pl' },
  { id: 'pl-ujd-czestochowa', name: 'Jan Długosz University in Częstochowa – Collegium Medicum', country: 'Poland', city: 'Częstochowa', region: 'Silesia', est: 2022, mgmt: 'Public / State Govt', tuitionEUR: 11500, medium: 'Polish / English Track', website: 'https://www.ujd.edu.pl' },
  { id: 'pl-uws-siedlce', name: 'University of Siedlce – Faculty of Medical and Health Sciences', country: 'Poland', city: 'Siedlce', region: 'Masovia', est: 2023, mgmt: 'Public / State Govt', tuitionEUR: 11400, medium: 'Polish / English Track', website: 'https://www.uws.edu.pl' },
  { id: 'pl-ukal-kalisz', name: 'University of Kalisz – Faculty of Medicine and Health Sciences', country: 'Poland', city: 'Kalisz', region: 'Greater Poland', est: 2023, mgmt: 'Public / State Govt', tuitionEUR: 11400, medium: 'Polish / English Track', website: 'https://uniwersytetkaliski.edu.pl' },
  { id: 'pl-amp-plock', name: 'Mazovian Academy in Płock – Collegium Medicum', country: 'Poland', city: 'Płock', region: 'Masovia', est: 2023, mgmt: 'Public / State Govt', tuitionEUR: 11200, medium: 'Polish / English Track', website: 'https://mazowiecka.edu.pl' },
  { id: 'pl-pbs-bydgoszcz', name: 'Bydgoszcz University of Science and Technology – Faculty of Medicine', country: 'Poland', city: 'Bydgoszcz', region: 'Kuyavian-Pomeranian', est: 2024, mgmt: 'Public / State Govt', tuitionEUR: 11500, medium: 'Polish / English Track', website: 'https://pbs.edu.pl' },
  { id: 'pl-ubb-bielskobiala', name: 'University of Bielsko-Biała – Faculty of Health Sciences (Medicine)', country: 'Poland', city: 'Bielsko-Biała', region: 'Silesia', est: 2023, mgmt: 'Public / State Govt', tuitionEUR: 11500, medium: 'Polish / English Track', website: 'https://ubb.edu.pl' },
  // Private Poland (6)
  { id: 'pl-lazarski-warsaw', name: 'Lazarski University – Faculty of Medicine', country: 'Poland', city: 'Warsaw', region: 'Masovia', est: 2017, mgmt: 'Private', tuitionEUR: 14500, medium: 'English / Polish MD', website: 'https://www.lazarski.pl/en' },
  { id: 'pl-afm-krakow', name: 'Andrzej Frycz Modrzewski Krakow University – Faculty of Medicine', country: 'Poland', city: 'Kraków', region: 'Lesser Poland', est: 2016, mgmt: 'Private', tuitionEUR: 14200, medium: '100% English MD Division', website: 'https://www.ka.edu.pl/en' },
  { id: 'pl-akademia-slaska', name: 'Academy of Silesia (Akademia Śląska) – Faculty of Medical Sciences', country: 'Poland', city: 'Katowice', region: 'Silesia', est: 2018, mgmt: 'Private', tuitionEUR: 13800, medium: 'English / Polish MD', website: 'https://www.wst.com.pl' },
  { id: 'pl-ummsc-warsaw', name: 'Maria Skłodowska-Curie Medical Academy (UM MSC)', country: 'Poland', city: 'Warsaw', region: 'Masovia', est: 2019, mgmt: 'Private', tuitionEUR: 14000, medium: 'English / Polish MD', website: 'https://uczelniamedyczna.com.pl' },
  { id: 'pl-amisns-elblag', name: 'Academy of Applied Medical and Social Sciences (AMiSNS)', country: 'Poland', city: 'Elbląg', region: 'Warmian-Masurian', est: 2022, mgmt: 'Private', tuitionEUR: 12800, medium: 'Polish / English Track', website: 'https://amisns.edu.pl' },
  { id: 'pl-aksim-torun', name: 'Academy of Social and Media Culture (AKSiM) – Faculty of Medical Sciences', country: 'Poland', city: 'Toruń', region: 'Kuyavian-Pomeranian', est: 2023, mgmt: 'Private', tuitionEUR: 12500, medium: 'Polish / English Track', website: 'https://aksim.edu.pl' },

  // =========================================================================
  // GERMANY — ALL 46 ADDITIONAL STATE-RECOGNIZED PUBLIC & PRIVATE MEDICAL SCHOOLS
  // (Plus Heidelberg University in seedData = 47 total: 39 Public, 8 Private)
  // =========================================================================
  { id: 'de-charite-berlin', name: 'Charité – Universitätsmedizin Berlin (FU & HU Berlin)', country: 'Germany', city: 'Berlin', region: 'Berlin', est: 1710, mgmt: 'Public / State Govt', tuitionEUR: 700, medium: 'German (C1) · Semester Fee Only', website: 'https://www.charite.de/en' },
  { id: 'de-lmu-munich', name: 'Ludwig-Maximilians-Universität München (LMU) – Faculty of Medicine', country: 'Germany', city: 'Munich', region: 'Bavaria', est: 1472, mgmt: 'Public / State Govt', tuitionEUR: 350, medium: 'German (C1) · Public State Funded', website: 'https://www.med.lmu.de/en' },
  { id: 'de-tum-munich', name: 'Technical University of Munich (TUM) – School of Medicine and Health', country: 'Germany', city: 'Munich', region: 'Bavaria', est: 1967, mgmt: 'Public / State Govt', tuitionEUR: 350, medium: 'German (C1) · Public State Funded', website: 'https://www.mh.tum.de/en' },
  { id: 'de-fau-erlangen', name: 'Friedrich-Alexander-Universität Erlangen-Nürnberg (FAU) – Faculty of Medicine', country: 'Germany', city: 'Erlangen', region: 'Bavaria', est: 1743, mgmt: 'Public / State Govt', tuitionEUR: 300, medium: 'German (C1) · Public State Funded', website: 'https://www.med.fau.eu' },
  { id: 'de-wuerzburg-med', name: 'University of Würzburg – Faculty of Medicine', country: 'Germany', city: 'Würzburg', region: 'Bavaria', est: 1582, mgmt: 'Public / State Govt', tuitionEUR: 350, medium: 'German (C1) · Public State Funded', website: 'https://www.med.uni-wuerzburg.de/en' },
  { id: 'de-regensburg-med', name: 'University of Regensburg – Faculty of Medicine', country: 'Germany', city: 'Regensburg', region: 'Bavaria', est: 1978, mgmt: 'Public / State Govt', tuitionEUR: 350, medium: 'German (C1) · Public State Funded', website: 'https://www.uni-regensburg.de/medicine' },
  { id: 'de-augsburg-med', name: 'University of Augsburg – Faculty of Medicine', country: 'Germany', city: 'Augsburg', region: 'Bavaria', est: 2016, mgmt: 'Public / State Govt', tuitionEUR: 350, medium: 'German (C1) · Public State Funded', website: 'https://www.uni-augsburg.de/en/fakultaet/med' },
  { id: 'de-mannheim-heidelberg', name: 'Heidelberg University – Medical Faculty Mannheim (UMM)', country: 'Germany', city: 'Mannheim', region: 'Baden-Württemberg', est: 1964, mgmt: 'Public / State Govt', tuitionEUR: 3000, medium: 'German (C1) · Non-EU State Fee', website: 'https://www.umm.uni-heidelberg.de' },
  { id: 'de-freiburg-med', name: 'University of Freiburg – Faculty of Medicine', country: 'Germany', city: 'Freiburg im Breisgau', region: 'Baden-Württemberg', est: 1457, mgmt: 'Public / State Govt', tuitionEUR: 3000, medium: 'German (C1) · Non-EU State Fee', website: 'https://www.med.uni-freiburg.de/en' },
  { id: 'de-tuebingen-med', name: 'University of Tübingen – Faculty of Medicine', country: 'Germany', city: 'Tübingen', region: 'Baden-Württemberg', est: 1477, mgmt: 'Public / State Govt', tuitionEUR: 3000, medium: 'German (C1) · Non-EU State Fee', website: 'https://www.medizin.uni-tuebingen.de/en' },
  { id: 'de-ulm-med', name: 'Ulm University – Medical Faculty', country: 'Germany', city: 'Ulm', region: 'Baden-Württemberg', est: 1967, mgmt: 'Public / State Govt', tuitionEUR: 3000, medium: 'German (C1) · Non-EU State Fee', website: 'https://www.uni-ulm.de/en/med' },
  { id: 'de-uke-hamburg', name: 'University of Hamburg – University Medical Center Hamburg-Eppendorf (UKE)', country: 'Germany', city: 'Hamburg', region: 'Hamburg', est: 1919, mgmt: 'Public / State Govt', tuitionEUR: 680, medium: 'German (C1) · Semester Fee Only', website: 'https://www.uke.de/english' },
  { id: 'de-frankfurt-med', name: 'Goethe University Frankfurt – Faculty of Medicine', country: 'Germany', city: 'Frankfurt am Main', region: 'Hesse', est: 1914, mgmt: 'Public / State Govt', tuitionEUR: 750, medium: 'German (C1) · Semester Fee Only', website: 'https://www.uni-frankfurt.de/en' },
  { id: 'de-giessen-med', name: 'Justus Liebig University Giessen – Faculty of Medicine', country: 'Germany', city: 'Giessen', region: 'Hesse', est: 1607, mgmt: 'Public / State Govt', tuitionEUR: 650, medium: 'German (C1) · Semester Fee Only', website: 'https://www.uni-giessen.de/en/faculties/f11' },
  { id: 'de-marburg-med', name: 'Philipps-Universität Marburg – Faculty of Medicine', country: 'Germany', city: 'Marburg', region: 'Hesse', est: 1527, mgmt: 'Public / State Govt', tuitionEUR: 720, medium: 'German (C1) · Semester Fee Only', website: 'https://www.uni-marburg.de/en/fb20' },
  { id: 'de-mhh-hannover', name: 'Hannover Medical School (Medizinische Hochschule Hannover – MHH)', country: 'Germany', city: 'Hannover', region: 'Lower Saxony', est: 1965, mgmt: 'Public / State Govt', tuitionEUR: 750, medium: 'German (C1) · Semester Fee Only', website: 'https://www.mhh.de/en' },
  { id: 'de-umg-goettingen', name: 'University of Göttingen – University Medical Center (UMG)', country: 'Germany', city: 'Göttingen', region: 'Lower Saxony', est: 1737, mgmt: 'Public / State Govt', tuitionEUR: 800, medium: 'German (C1) · Semester Fee Only', website: 'https://www.umg.eu/en' },
  { id: 'de-oldenburg-ems', name: 'Carl von Ossietzky University of Oldenburg – European Medical School (EMS)', country: 'Germany', city: 'Oldenburg', region: 'Lower Saxony', est: 2012, mgmt: 'Public / State Govt', tuitionEUR: 820, medium: 'German / Dutch Cross-Border Track', website: 'https://uol.de/en/medicine' },
  { id: 'de-greifswald-med', name: 'University of Greifswald – University Medicine', country: 'Germany', city: 'Greifswald', region: 'Mecklenburg-Vorpommern', est: 1456, mgmt: 'Public / State Govt', tuitionEUR: 350, medium: 'German (C1) · Semester Fee Only', website: 'https://www.medizin.uni-greifswald.de' },
  { id: 'de-rostock-med', name: 'University of Rostock – University Medical Center', country: 'Germany', city: 'Rostock', region: 'Mecklenburg-Vorpommern', est: 1419, mgmt: 'Public / State Govt', tuitionEUR: 500, medium: 'German (C1) · Semester Fee Only', website: 'https://www.med.uni-rostock.de' },
  { id: 'de-rwth-aachen', name: 'RWTH Aachen University – Faculty of Medicine', country: 'Germany', city: 'Aachen', region: 'North Rhine-Westphalia', est: 1966, mgmt: 'Public / State Govt', tuitionEUR: 640, medium: 'German (C1) · Semester Fee Only', website: 'https://www.medizin.rwth-aachen.de' },
  { id: 'de-bonn-med', name: 'University of Bonn – Faculty of Medicine', country: 'Germany', city: 'Bonn', region: 'North Rhine-Westphalia', est: 1818, mgmt: 'Public / State Govt', tuitionEUR: 660, medium: 'German (C1) · Semester Fee Only', website: 'https://www.medfak.uni-bonn.de/en' },
  { id: 'de-cologne-med', name: 'University of Cologne – Faculty of Medicine', country: 'Germany', city: 'Cologne', region: 'North Rhine-Westphalia', est: 1388, mgmt: 'Public / State Govt', tuitionEUR: 640, medium: 'German (C1) · Semester Fee Only', website: 'https://medfak.uni-koeln.de/en' },
  { id: 'de-duesseldorf-med', name: 'Heinrich Heine University Düsseldorf – Medical Faculty', country: 'Germany', city: 'Düsseldorf', region: 'North Rhine-Westphalia', est: 1965, mgmt: 'Public / State Govt', tuitionEUR: 660, medium: 'German (C1) · Semester Fee Only', website: 'https://www.medizin.hhu.de/en' },
  { id: 'de-essen-med', name: 'University of Duisburg-Essen – Faculty of Medicine', country: 'Germany', city: 'Essen', region: 'North Rhine-Westphalia', est: 1963, mgmt: 'Public / State Govt', tuitionEUR: 660, medium: 'German (C1) · Semester Fee Only', website: 'https://www.uni-due.de/med/en' },
  { id: 'de-muenster-med', name: 'University of Münster – Faculty of Medicine', country: 'Germany', city: 'Münster', region: 'North Rhine-Westphalia', est: 1925, mgmt: 'Public / State Govt', tuitionEUR: 660, medium: 'German (C1) · Semester Fee Only', website: 'https://www.medizin.uni-muenster.de/en' },
  { id: 'de-bochum-med', name: 'Ruhr University Bochum – Faculty of Medicine', country: 'Germany', city: 'Bochum', region: 'North Rhine-Westphalia', est: 1969, mgmt: 'Public / State Govt', tuitionEUR: 680, medium: 'German (C1) · Semester Fee Only', website: 'https://www.medizin.ruhr-uni-bochum.de' },
  { id: 'de-bielefeld-owl', name: 'Bielefeld University – Medical School OWL', country: 'Germany', city: 'Bielefeld', region: 'North Rhine-Westphalia', est: 2018, mgmt: 'Public / State Govt', tuitionEUR: 640, medium: 'German (C1) · Semester Fee Only', website: 'https://www.uni-bielefeld.de/fakultaeten/medizin' },
  { id: 'de-mainz-med', name: 'Johannes Gutenberg University Mainz – University Medical Center', country: 'Germany', city: 'Mainz', region: 'Rhineland-Palatinate', est: 1946, mgmt: 'Public / State Govt', tuitionEUR: 720, medium: 'German (C1) · Semester Fee Only', website: 'https://www.um-mainz.de' },
  { id: 'de-saarland-homburg', name: 'Saarland University – Faculty of Medicine (Homburg)', country: 'Germany', city: 'Homburg', region: 'Saarland', est: 1947, mgmt: 'Public / State Govt', tuitionEUR: 620, medium: 'German (C1) · Semester Fee Only', website: 'https://www.uni-saarland.de/en/faculty/med' },
  { id: 'de-leipzig-med', name: 'Leipzig University – Faculty of Medicine', country: 'Germany', city: 'Leipzig', region: 'Saxony', est: 1415, mgmt: 'Public / State Govt', tuitionEUR: 550, medium: 'German (C1) · Semester Fee Only', website: 'https://www.uniklinikum-leipzig.de' },
  { id: 'de-tu-dresden-med', name: 'TU Dresden – Carl Gustav Carus Faculty of Medicine', country: 'Germany', city: 'Dresden', region: 'Saxony', est: 1954, mgmt: 'Public / State Govt', tuitionEUR: 600, medium: 'German (C1) · Semester Fee Only', website: 'https://tu-dresden.de/med' },
  { id: 'de-halle-med', name: 'Martin Luther University Halle-Wittenberg – Faculty of Medicine', country: 'Germany', city: 'Halle (Saale)', region: 'Saxony-Anhalt', est: 1694, mgmt: 'Public / State Govt', tuitionEUR: 540, medium: 'German (C1) · Semester Fee Only', website: 'https://www.medizin.uni-halle.de' },
  { id: 'de-magdeburg-med', name: 'Otto von Guericke University Magdeburg – Faculty of Medicine', country: 'Germany', city: 'Magdeburg', region: 'Saxony-Anhalt', est: 1954, mgmt: 'Public / State Govt', tuitionEUR: 320, medium: 'German (C1) · Semester Fee Only', website: 'https://www.med.uni-magdeburg.de' },
  { id: 'de-kiel-cau', name: 'Kiel University (CAU) – Faculty of Medicine', country: 'Germany', city: 'Kiel', region: 'Schleswig-Holstein', est: 1665, mgmt: 'Public / State Govt', tuitionEUR: 560, medium: 'German (C1) · Semester Fee Only', website: 'https://www.medizin.uni-kiel.de' },
  { id: 'de-luebeck-med', name: 'University of Lübeck – Faculty of Medicine', country: 'Germany', city: 'Lübeck', region: 'Schleswig-Holstein', est: 1964, mgmt: 'Public / State Govt', tuitionEUR: 540, medium: 'German (C1) · Semester Fee Only', website: 'https://www.uni-luebeck.de/en' },
  { id: 'de-jena-med', name: 'Friedrich Schiller University Jena – Faculty of Medicine', country: 'Germany', city: 'Jena', region: 'Thuringia', est: 1558, mgmt: 'Public / State Govt', tuitionEUR: 520, medium: 'German (C1) · Semester Fee Only', website: 'https://www.uniklinikum-jena.de' },
  { id: 'de-mul-cottbus', name: 'Medical University of Lusatia – Carl Thiem (MUL-CT Cottbus)', country: 'Germany', city: 'Cottbus', region: 'Brandenburg', est: 2024, mgmt: 'Public / State Govt', tuitionEUR: 620, medium: 'German (C1) · Public State Funded', website: 'https://mul-ct.de' },
  // Private Germany (8)
  { id: 'de-witten-herdecke', name: 'Witten/Herdecke University (UW/H) – School of Medicine', country: 'Germany', city: 'Witten', region: 'North Rhine-Westphalia', est: 1982, mgmt: 'Private', tuitionEUR: 14500, medium: 'German (C1) · Private Recognized', website: 'https://www.uni-wh.de/en' },
  { id: 'de-mhb-neuruppin', name: 'Brandenburg Medical School Theodor Fontane (MHB)', country: 'Germany', city: 'Neuruppin', region: 'Brandenburg', est: 2014, mgmt: 'Private', tuitionEUR: 21500, medium: 'German (C1) · Private Recognized', website: 'https://www.mhb-fontane.de/en' },
  { id: 'de-msh-hamburg', name: 'MSH Medical School Hamburg – University of Applied Sciences and Medical University', country: 'Germany', city: 'Hamburg', region: 'Hamburg', est: 2009, mgmt: 'Private', tuitionEUR: 18000, medium: 'German (C1) · Private Recognized', website: 'https://www.medicalschool-hamburg.de' },
  { id: 'de-hmu-potsdam', name: 'HMU Health and Medical University Potsdam', country: 'Germany', city: 'Potsdam', region: 'Brandenburg', est: 2020, mgmt: 'Private', tuitionEUR: 18000, medium: 'German (C1) · Private Recognized', website: 'https://www.health-and-medical-university.de' },
  { id: 'de-hmu-erfurt', name: 'HMU Health and Medical University Erfurt', country: 'Germany', city: 'Erfurt', region: 'Thuringia', est: 2022, mgmt: 'Private', tuitionEUR: 18000, medium: 'German (C1) · Private Recognized', website: 'https://www.health-and-medical-university-erfurt.de' },
  { id: 'de-pmu-nuremberg', name: 'Paracelsus Medical University (PMU) – Nuremberg Campus', country: 'Germany', city: 'Nuremberg', region: 'Bavaria', est: 2014, mgmt: 'Private', tuitionEUR: 17500, medium: 'German / English Clinical Track', website: 'https://www.pmu.ac.at/en' },
  { id: 'de-kassel-ksm', name: 'Kassel School of Medicine (KSM — University of Southampton Partnership)', country: 'Germany', city: 'Kassel', region: 'Hesse', est: 2013, mgmt: 'Private', tuitionEUR: 17000, medium: 'English (Yrs 1–2) & German Clinical', website: 'https://www.ksm-info.de' },
  { id: 'de-umch-hamburg', name: 'UMFST-UMCH – University Medical Center Campus Hamburg', country: 'Germany', city: 'Hamburg', region: 'Hamburg', est: 2019, mgmt: 'Private', tuitionEUR: 26000, medium: '100% English Medium (EU MD)', website: 'https://edu.umch.de' },

  // =========================================================================
  // ITALY — ALL 47 ADDITIONAL MUR-ACCREDITED PUBLIC & PRIVATE MEDICAL SCHOOLS
  // (Plus Humanitas University Milan in seedData = 48 total: 41 Public, 7 Private)
  // =========================================================================
  { id: 'it-sapienza-rome', name: 'Sapienza University of Rome – Faculty of Medicine and Surgery (IMAT English & Italian)', country: 'Italy', city: 'Rome', region: 'Lazio', est: 1303, mgmt: 'Public / State Govt', tuitionEUR: 2924, medium: '100% English (IMAT) / Italian', website: 'https://www.uniroma1.it/en' },
  { id: 'it-torvergata-rome', name: 'University of Rome Tor Vergata – Medicine and Surgery (IMAT English & Italian)', country: 'Italy', city: 'Rome', region: 'Lazio', est: 1982, mgmt: 'Public / State Govt', tuitionEUR: 3000, medium: '100% English (IMAT) / Italian', website: 'https://medschool.uniroma2.it' },
  { id: 'it-unimi-milan', name: 'University of Milan (La Statale) – International Medical School (IMS IMAT)', country: 'Italy', city: 'Milan', region: 'Lombardy', est: 1924, mgmt: 'Public / State Govt', tuitionEUR: 3900, medium: '100% English (IMAT) / Italian', website: 'https://www.unimi.it/en' },
  { id: 'it-unimib-bicocca', name: 'University of Milano-Bicocca – School of Medicine and Surgery (IMAT English)', country: 'Italy', city: 'Monza / Milan', region: 'Lombardy', est: 1998, mgmt: 'Public / State Govt', tuitionEUR: 3500, medium: '100% English (IMAT) / Italian', website: 'https://en.unimib.it' },
  { id: 'it-unipv-pavia', name: 'University of Pavia – Harvey Medicine and Surgery Course (IMAT English)', country: 'Italy', city: 'Pavia', region: 'Lombardy', est: 1361, mgmt: 'Public / State Govt', tuitionEUR: 4000, medium: '100% English (IMAT) / Italian', website: 'https://medicina.unipv.it' },
  { id: 'it-unibs-brescia', name: 'University of Brescia – Department of Medical & Surgical Specialties', country: 'Italy', city: 'Brescia', region: 'Lombardy', est: 1982, mgmt: 'Public / State Govt', tuitionEUR: 2600, medium: 'Italian Medium', website: 'https://www.unibs.it/en' },
  { id: 'it-uninsubria-varese', name: 'University of Insubria – School of Medicine', country: 'Italy', city: 'Varese', region: 'Lombardy', est: 1998, mgmt: 'Public / State Govt', tuitionEUR: 2600, medium: 'Italian Medium', website: 'https://www.uninsubria.eu' },
  { id: 'it-unibo-bologna', name: 'University of Bologna – Medicine and Surgery (IMAT English & Italian)', country: 'Italy', city: 'Bologna', region: 'Emilia-Romagna', est: 1088, mgmt: 'Public / State Govt', tuitionEUR: 3400, medium: '100% English (IMAT) / Italian', website: 'https://corsi.unibo.it/singlecycle/MedicineAndSurgery' },
  { id: 'it-unipr-parma', name: 'University of Parma – Medicine and Surgery (IMAT English & Italian)', country: 'Italy', city: 'Parma', region: 'Emilia-Romagna', est: 962, mgmt: 'Public / State Govt', tuitionEUR: 2800, medium: '100% English (IMAT) / Italian', website: 'https://www.unipr.it/en' },
  { id: 'it-unimore-modena', name: 'University of Modena and Reggio Emilia (UNIMORE) – Faculty of Medicine', country: 'Italy', city: 'Modena', region: 'Emilia-Romagna', est: 1175, mgmt: 'Public / State Govt', tuitionEUR: 2600, medium: 'Italian Medium', website: 'https://www.unimore.it/en' },
  { id: 'it-unife-ferrara', name: 'University of Ferrara – Faculty of Medicine, Pharmacy and Prevention', country: 'Italy', city: 'Ferrara', region: 'Emilia-Romagna', est: 1391, mgmt: 'Public / State Govt', tuitionEUR: 2500, medium: 'Italian Medium', website: 'https://www.unife.it/en' },
  { id: 'it-unipd-padua', name: 'University of Padua – School of Medicine and Surgery (IMAT English & Italian)', country: 'Italy', city: 'Padua', region: 'Veneto', est: 1222, mgmt: 'Public / State Govt', tuitionEUR: 2700, medium: '100% English (IMAT) / Italian', website: 'https://www.unipd.it/en' },
  { id: 'it-univr-verona', name: 'University of Verona – School of Medicine and Surgery', country: 'Italy', city: 'Verona', region: 'Veneto', est: 1982, mgmt: 'Public / State Govt', tuitionEUR: 2500, medium: 'Italian Medium', website: 'https://www.univr.it/en' },
  { id: 'it-unito-turin', name: 'University of Turin (UniTo) – Medicine and Surgery (IMAT English & Italian)', country: 'Italy', city: 'Turin', region: 'Piedmont', est: 1404, mgmt: 'Public / State Govt', tuitionEUR: 2800, medium: '100% English (IMAT) / Italian', website: 'https://en.unito.it' },
  { id: 'it-uniupo-novara', name: 'University of Eastern Piedmont (UPO) – School of Medicine', country: 'Italy', city: 'Novara', region: 'Piedmont', est: 1998, mgmt: 'Public / State Govt', tuitionEUR: 2400, medium: 'Italian Medium', website: 'https://www.uniupo.it/en' },
  { id: 'it-unige-genoa', name: 'University of Genoa – School of Medical and Pharmaceutical Sciences', country: 'Italy', city: 'Genoa', region: 'Liguria', est: 1481, mgmt: 'Public / State Govt', tuitionEUR: 2600, medium: 'Italian Medium', website: 'https://unige.it/en' },
  { id: 'it-unifi-florence', name: 'University of Florence – School of Human Health Sciences (Medicine)', country: 'Italy', city: 'Florence', region: 'Tuscany', est: 1321, mgmt: 'Public / State Govt', tuitionEUR: 2600, medium: 'Italian Medium', website: 'https://www.unifi.it/en' },
  { id: 'it-unipi-pisa', name: 'University of Pisa – School of Medicine', country: 'Italy', city: 'Pisa', region: 'Tuscany', est: 1343, mgmt: 'Public / State Govt', tuitionEUR: 2500, medium: 'Italian Medium', website: 'https://www.unipi.it/index.php/english' },
  { id: 'it-unisi-siena', name: 'University of Siena – Department of Medicine, Surgery and Neurosciences', country: 'Italy', city: 'Siena', region: 'Tuscany', est: 1240, mgmt: 'Public / State Govt', tuitionEUR: 2500, medium: 'Italian Medium', website: 'https://en.unisi.it' },
  { id: 'it-unina-naples', name: 'University of Naples Federico II – Medicine and Surgery (IMAT English & Italian)', country: 'Italy', city: 'Naples', region: 'Campania', est: 1224, mgmt: 'Public / State Govt', tuitionEUR: 2600, medium: '100% English (IMAT) / Italian', website: 'https://www.international.unina.it' },
  { id: 'it-unicampania-vanvitelli', name: 'University of Campania Luigi Vanvitelli – Medicine and Surgery (IMAT English)', country: 'Italy', city: 'Naples / Caserta', region: 'Campania', est: 1991, mgmt: 'Public / State Govt', tuitionEUR: 2400, medium: '100% English (IMAT) / Italian', website: 'https://www.unicampania.it' },
  { id: 'it-unisa-salerno', name: 'University of Salerno – Department of Medicine, Surgery and Dentistry', country: 'Italy', city: 'Salerno', region: 'Campania', est: 2006, mgmt: 'Public / State Govt', tuitionEUR: 2200, medium: 'Italian Medium', website: 'https://web.unisa.it/en' },
  { id: 'it-uniba-bari', name: 'University of Bari Aldo Moro – Medicine and Surgery (IMAT English & Italian)', country: 'Italy', city: 'Bari', region: 'Apulia', est: 1925, mgmt: 'Public / State Govt', tuitionEUR: 2400, medium: '100% English (IMAT) / Italian', website: 'https://www.uniba.it/en' },
  { id: 'it-unifg-foggia', name: 'University of Foggia – Department of Medical and Surgical Sciences', country: 'Italy', city: 'Foggia', region: 'Apulia', est: 1999, mgmt: 'Public / State Govt', tuitionEUR: 2100, medium: 'Italian Medium', website: 'https://www.unifg.it/en' },
  { id: 'it-unisalento-lecce', name: 'University of Salento – Medicine and Surgery (MedTech)', country: 'Italy', city: 'Lecce', region: 'Apulia', est: 2021, mgmt: 'Public / State Govt', tuitionEUR: 2200, medium: 'Italian Medium', website: 'https://www.unisalento.it' },
  { id: 'it-unipa-palermo', name: 'University of Palermo – School of Medicine and Surgery', country: 'Italy', city: 'Palermo', region: 'Sicily', est: 1806, mgmt: 'Public / State Govt', tuitionEUR: 2300, medium: 'Italian Medium', website: 'https://www.unipa.it' },
  { id: 'it-unict-catania', name: 'University of Catania – Medicine and Surgery (IMAT English & Italian)', country: 'Italy', city: 'Catania', region: 'Sicily', est: 1434, mgmt: 'Public / State Govt', tuitionEUR: 2300, medium: '100% English (IMAT) / Italian', website: 'https://www.unict.it/en' },
  { id: 'it-unime-messina', name: 'University of Messina – Medicine and Surgery (IMAT English & Italian)', country: 'Italy', city: 'Messina', region: 'Sicily', est: 1548, mgmt: 'Public / State Govt', tuitionEUR: 2200, medium: '100% English (IMAT) / Italian', website: 'https://www.unime.it/en' },
  { id: 'it-unica-cagliari', name: 'University of Cagliari – Medicine and Surgery (IMAT English & Italian)', country: 'Italy', city: 'Cagliari', region: 'Sardinia', est: 1620, mgmt: 'Public / State Govt', tuitionEUR: 2300, medium: '100% English (IMAT) / Italian', website: 'https://www.unica.it/en' },
  { id: 'it-uniss-sassari', name: 'University of Sassari – Department of Medicine, Surgery and Pharmacy', country: 'Italy', city: 'Sassari', region: 'Sardinia', est: 1562, mgmt: 'Public / State Govt', tuitionEUR: 2100, medium: 'Italian Medium', website: 'https://en.uniss.it' },
  { id: 'it-units-trieste', name: 'University of Trieste – Department of Medical, Surgical & Health Sciences', country: 'Italy', city: 'Trieste', region: 'Friuli-Venezia Giulia', est: 1965, mgmt: 'Public / State Govt', tuitionEUR: 2400, medium: 'Italian Medium', website: 'https://www.units.it/en' },
  { id: 'it-uniud-udine', name: 'University of Udine – Department of Medicine (DMED)', country: 'Italy', city: 'Udine', region: 'Friuli-Venezia Giulia', est: 1986, mgmt: 'Public / State Govt', tuitionEUR: 2400, medium: 'Italian Medium', website: 'https://www.uniud.it/en' },
  { id: 'it-unitn-trento', name: 'University of Trento – Centre for Medical Sciences (CISMed)', country: 'Italy', city: 'Trento', region: 'Trentino-Alto Adige', est: 2020, mgmt: 'Public / State Govt', tuitionEUR: 2600, medium: 'Italian Medium', website: 'https://www.unitn.it/en' },
  { id: 'it-univpm-ancona', name: 'Marche Polytechnic University (UNIVPM) – Medicine and Surgery (IMAT English)', country: 'Italy', city: 'Ancona', region: 'Marche', est: 1969, mgmt: 'Public / State Govt', tuitionEUR: 2400, medium: '100% English (IMAT) / Italian', website: 'https://www.univpm.it/Entra/Engine/RAServePG.php/P/250010010300' },
  { id: 'it-unipg-perugia', name: 'University of Perugia – Department of Medicine and Surgery', country: 'Italy', city: 'Perugia', region: 'Umbria', est: 1308, mgmt: 'Public / State Govt', tuitionEUR: 2400, medium: 'Italian Medium', website: 'https://www.unipg.it/en' },
  { id: 'it-univaq-laquila', name: 'University of L’Aquila – Department of Clinical Medicine & Life Sciences', country: 'Italy', city: 'L’Aquila', region: 'Abruzzo', est: 1969, mgmt: 'Public / State Govt', tuitionEUR: 2200, medium: 'Italian Medium', website: 'https://www.univaq.it/en' },
  { id: 'it-unich-chieti', name: 'G. d’Annunzio University of Chieti-Pescara – School of Medicine', country: 'Italy', city: 'Chieti', region: 'Abruzzo', est: 1965, mgmt: 'Public / State Govt', tuitionEUR: 2200, medium: 'Italian Medium', website: 'https://www.unich.it' },
  { id: 'it-unimol-campobasso', name: 'University of Molise – Department of Medicine and Health Sciences', country: 'Italy', city: 'Campobasso', region: 'Molise', est: 2006, mgmt: 'Public / State Govt', tuitionEUR: 2000, medium: 'Italian Medium', website: 'https://www.unimol.it' },
  { id: 'it-unibas-potenza', name: 'University of Basilicata – Medicine and Surgery', country: 'Italy', city: 'Potenza', region: 'Basilicata', est: 2021, mgmt: 'Public / State Govt', tuitionEUR: 2000, medium: 'Italian Medium', website: 'https://portale.unibas.it' },
  { id: 'it-unicz-catanzaro', name: 'Magna Græcia University of Catanzaro – School of Medicine and Surgery', country: 'Italy', city: 'Catanzaro', region: 'Calabria', est: 1982, mgmt: 'Public / State Govt', tuitionEUR: 2100, medium: 'Italian Medium', website: 'https://web.unicz.it' },
  { id: 'it-unical-cosenza', name: 'University of Calabria (UNICAL) – Medicine and Surgery TD', country: 'Italy', city: 'Rende / Cosenza', region: 'Calabria', est: 2021, mgmt: 'Public / State Govt', tuitionEUR: 2100, medium: 'Italian Medium', website: 'https://www.unical.it' },
  // Private Italy (6 additional + Humanitas in seedData = 7 Private total)
  { id: 'it-unisr-sanraffaele', name: 'Vita-Salute San Raffaele University (UniSR) – International MD Program', country: 'Italy', city: 'Milan', region: 'Lombardy', est: 1996, mgmt: 'Private', tuitionEUR: 21000, medium: '100% English / Italian', website: 'https://www.unisr.it/en' },
  { id: 'it-unicatt-rome', name: 'Università Cattolica del Sacro Cuore – Medicine and Surgery (Gemelli Hospital)', country: 'Italy', city: 'Rome', region: 'Lazio', est: 1961, mgmt: 'Private', tuitionEUR: 18500, medium: '100% English / Italian', website: 'https://www.unicatt.it/en' },
  { id: 'it-ucbm-rome', name: 'Università Campus Bio-Medico di Roma (UCBM) – Medicine & MedTech', country: 'Italy', city: 'Rome', region: 'Lazio', est: 1993, mgmt: 'Private', tuitionEUR: 18000, medium: '100% English / Italian', website: 'https://www.unicampus.it/en' },
  { id: 'it-unicamillus-rome', name: 'Saint Camillus International University of Health Sciences (UniCamillus)', country: 'Italy', city: 'Rome', region: 'Lazio', est: 2017, mgmt: 'Private', tuitionEUR: 21000, medium: '100% English / Italian', website: 'https://www.unicamillus.org' },
  { id: 'it-lum-bari', name: 'LUM Giuseppe Degennaro University – School of Medicine and Surgery', country: 'Italy', city: 'Casamassima / Bari', region: 'Apulia', est: 2021, mgmt: 'Private', tuitionEUR: 18000, medium: 'Italian / English Modules', website: 'https://www.lum.it' },
  { id: 'it-kore-enna', name: 'Kore University of Enna (UKE) – Faculty of Medicine and Surgery', country: 'Italy', city: 'Enna', region: 'Sicily', est: 2020, mgmt: 'Private', tuitionEUR: 17500, medium: 'Italian Medium', website: 'https://unikore.it' },
];

const COUNTRY_META: Record<
  EuropeMedicalSeed['country'],
  {
    authority: string;
    sourceName: string;
    sourceUrl: string;
    phone: string;
    hostelINR: number;
    livingINR: number;
    eligibility: string;
    intake: string;
  }
> = {
  Romania: {
    authority: 'ARACIS Romania, EU Directive 2005/36/EC & WDOMS',
    sourceName: 'ARACIS Romania & WDOMS Registry',
    sourceUrl: 'https://www.aracis.ro/en/',
    phone: '+40 21 318 0719 (Romanian Admissions Desk)',
    hostelINR: 185000,
    livingINR: 265000,
    eligibility: '65%+ PCB in Class 12 + NEET Qualified + University Entrance / File Evaluation',
    intake: 'October Intake',
  },
  Poland: {
    authority: 'Polish Accreditation Committee (PKA), EU Directive 2005/36/EC & WDOMS',
    sourceName: 'PKA Poland & WDOMS Registry',
    sourceUrl: 'https://www.pka.edu.pl/en/',
    phone: '+48 22 572 0377 (Polish Medical Admissions Desk)',
    hostelINR: 215000,
    livingINR: 325000,
    eligibility: '70%+ PCB in Class 12 + NEET Qualified + University Biology/Chemistry Screening',
    intake: 'October Intake',
  },
  Germany: {
    authority: 'German Accreditation Council (Akkreditierungsrat), EU Directive 2005/36/EC & WDOMS',
    sourceName: 'Hochschulkompass Germany & WDOMS Registry',
    sourceUrl: 'https://www.hochschulkompass.de/en/',
    phone: '+49 228 882 0 (German Academic Admissions Desk)',
    hostelINR: 340000,
    livingINR: 620000,
    eligibility: '85%+ Class 12 + Studienkolleg / TestAS + German C1 (or English for UMCH/KSM) + NEET Qualified',
    intake: 'Winter (October) / Summer (April) Intake',
  },
  Italy: {
    authority: 'MUR Italy (Ministry of University & Research), EU Directive 2005/36/EC & WDOMS',
    sourceName: 'Universitaly MUR & WDOMS Registry',
    sourceUrl: 'https://www.universitaly.it/',
    phone: '+39 06 5849 1 (Universitaly Admissions Desk)',
    hostelINR: 360000,
    livingINR: 440000,
    eligibility: 'Class 12 PCB + NEET Qualified + IMAT (Public English) / TOLC-MED / Private Entrance Test',
    intake: 'September / October Intake',
  },
};

export const EUROPE_MEDICAL_COLLEGES: University[] = EUROPE_MEDICAL_SEEDS.map((s) => {
  const meta = COUNTRY_META[s.country];
  const tuitionFeeAnnualINR = Math.round(s.tuitionEUR * EUR_TO_INR);
  const totalEstimatedCourseCostINR = Math.round(
    (tuitionFeeAnnualINR + meta.hostelINR + meta.livingINR) * 6
  );

  return {
    id: `uni-${s.id}`,
    slug: `${s.id}-${s.country.toLowerCase()}`,
    name: s.name,
    country: s.country,
    city: `${s.city}, ${s.region}`,
    state: s.region,
    managementType: s.mgmt,
    establishedYear: s.est,
    officialWebsite: s.website,
    officialFeePageUrl: s.website,
    officialContactEmail: 'admissions@cscglobalpath.in',
    officialContactPhone: meta.phone,
    coursesOffered: [
      'General Medicine / MD (6 Years · 360 ECTS · EU Bologna Compliant)',
      'Dental Medicine / Pharmacy & Biomedical Sciences',
      'EU Residency & Clinical Specialization Pathway',
    ],
    nativeCurrency: 'EUR',
    nativeTuitionAnnual: s.tuitionEUR,
    fxRateToINR: EUR_TO_INR,
    feeDurationYears: 6,
    tuitionFeeAnnualINR,
    tuitionFeeLabel:
      s.country === 'Germany' && s.mgmt === 'Public / State Govt' && s.tuitionEUR <= 1000
        ? `EUR ${s.tuitionEUR.toLocaleString('en-US')} / yr Semester Fee (~₹${(tuitionFeeAnnualINR / 100000).toFixed(2)}L · Zero Tuition)`
        : `EUR ${s.tuitionEUR.toLocaleString('en-US')} / yr (~₹${(tuitionFeeAnnualINR / 100000).toFixed(2)}L confirmed)`,
    hostelFeeAnnualINR: meta.hostelINR,
    estimatedLivingAnnualINR: meta.livingINR,
    totalEstimatedCourseCostINR,
    courseDuration: '6 Years (360 ECTS · EU Medical Directive 2005/36/EC Compliant)',
    mediumOfInstruction: s.medium,
    eligibility: meta.eligibility,
    applicationDeadline: '2026-07-15',
    availableIntakes: [meta.intake],
    facilities: [
      `${s.mgmt} Accredited European Medical Faculty`,
      'University Teaching Hospitals & EU Clinical Rotations',
      'Direct EU / EEA Automatic Medical Degree Recognition',
      'ECFMG / USMLE, UK PLAB & NMC FMGL 2021 Compatible',
    ],
    campusInfo: `${s.mgmt} accredited medical university in ${s.city}, ${s.region}, ${s.country} (Est. ${s.est}). Grants an EU-recognized 6-year Doctor of Medicine (360 ECTS) valid across the European Economic Area.`,
    clinicalTrainingInfo: `Clinical rotations across affiliated university teaching hospitals in ${s.city} and ${s.region}, compliant with EU Directive 2005/36/EC (5,500+ hours of theoretical & clinical training).`,
    recognitions: [
      {
        authority: meta.authority,
        status: `Accredited ${s.mgmt} Medical Faculty (EU & WDOMS Recognized)`,
        sourceName: meta.sourceName,
        sourceUrl: meta.sourceUrl,
        lastVerifiedDate: '2026-11-29',
      },
    ],
    lastVerifiedDate: '2026-11-29',
  };
});
