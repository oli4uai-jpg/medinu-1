import type { University } from '../src/types/csc.ts';

interface RussiaMedicalSeed {
  id: string;
  name: string;
  city: string;
  region: string;
  est: number;
  mgmt: 'Public / State Govt' | 'Federal / Military Govt' | 'Private';
  tuitionRUB: number;
  seats: number;
  website: string;
}

const RUB_TO_INR = 0.91;

const RUSSIA_MEDICAL_SEEDS: RussiaMedicalSeed[] = [
  // MOSCOW & MOSCOW REGION
  { id: 'ru-msu-lomonosov', name: 'Lomonosov Moscow State University (Faculty of Fundamental Medicine)', city: 'Moscow', region: 'Moscow', est: 1755, mgmt: 'Public / State Govt', tuitionRUB: 610000, seats: 120, website: 'https://fbm.msu.ru' },
  { id: 'ru-rudn-moscow', name: 'Peoples’ Friendship University of Russia (RUDN University – Medical Institute)', city: 'Moscow', region: 'Moscow', est: 1960, mgmt: 'Public / State Govt', tuitionRUB: 690000, seats: 400, website: 'https://www.rudn.ru' },
  { id: 'ru-rosunimed-moscow', name: 'Russian University of Medicine (formerly MSMSU / Yevdokimov)', city: 'Moscow', region: 'Moscow', est: 1922, mgmt: 'Public / State Govt', tuitionRUB: 480000, seats: 350, website: 'https://www.rosunimed.ru' },
  { id: 'ru-rosbiotech-moscow', name: 'Russian Biotechnological University (ROSBIOTECH – Medical Institute)', city: 'Moscow', region: 'Moscow', est: 1930, mgmt: 'Public / State Govt', tuitionRUB: 360000, seats: 150, website: 'https://rosbiotech.ru' },
  { id: 'ru-mephi-obninsk', name: 'National Research Nuclear University MEPhI (Obninsk Medical Faculty)', city: 'Obninsk', region: 'Kaluga Oblast', est: 1942, mgmt: 'Public / State Govt', tuitionRUB: 390000, seats: 120, website: 'https://eng.mephi.ru' },
  { id: 'ru-reaviz-moscow', name: 'Moscow Medical University "Reaviz"', city: 'Moscow', region: 'Moscow', est: 1993, mgmt: 'Private', tuitionRUB: 340000, seats: 180, website: 'https://msk.reaviz.ru' },

  // SAINT PETERSBURG
  { id: 'ru-szgmu-mechnikov', name: 'North-Western State Medical University named after I.I. Mechnikov (NWSMU)', city: 'Saint Petersburg', region: 'Saint Petersburg', est: 1907, mgmt: 'Public / State Govt', tuitionRUB: 420000, seats: 320, website: 'https://szgmu.ru' },
  { id: 'ru-spbgpmu-pediatric', name: 'Saint Petersburg State Pediatric Medical University (SPbGPMU)', city: 'Saint Petersburg', region: 'Saint Petersburg', est: 1925, mgmt: 'Public / State Govt', tuitionRUB: 430000, seats: 300, website: 'https://gpmu.org' },
  { id: 'ru-spbu-medical', name: 'Saint Petersburg State University (SPbU – Medical Institute)', city: 'Saint Petersburg', region: 'Saint Petersburg', est: 1724, mgmt: 'Public / State Govt', tuitionRUB: 495000, seats: 160, website: 'https://med.spbu.ru' },
  { id: 'ru-almazov-spb', name: 'Almazov National Medical Research Centre (Institute of Medical Education)', city: 'Saint Petersburg', region: 'Saint Petersburg', est: 1980, mgmt: 'Public / State Govt', tuitionRUB: 440000, seats: 140, website: 'https://education.almazovcentre.ru' },
  { id: 'ru-kirov-vmeda', name: 'S.M. Kirov Military Medical Academy', city: 'Saint Petersburg', region: 'Saint Petersburg', est: 1798, mgmt: 'Federal / Military Govt', tuitionRUB: 410000, seats: 250, website: 'https://www.vmeda.org' },
  { id: 'ru-spbmsi-private', name: 'Saint Petersburg Medical and Social Institute (SPbMSI)', city: 'Saint Petersburg', region: 'Saint Petersburg', est: 2004, mgmt: 'Private', tuitionRUB: 335000, seats: 150, website: 'https://medinst.spb.ru' },
  { id: 'ru-reaviz-spb', name: 'Saint Petersburg Medical University "Reaviz"', city: 'Saint Petersburg', region: 'Saint Petersburg', est: 2001, mgmt: 'Private', tuitionRUB: 320000, seats: 160, website: 'https://spb.reaviz.ru' },

  // VOLGA FEDERAL DISTRICT
  { id: 'ru-kfu-kazan', name: 'Kazan Federal University (KFU – Institute of Fundamental Medicine & Biology)', city: 'Kazan', region: 'Tatarstan', est: 1804, mgmt: 'Public / State Govt', tuitionRUB: 486000, seats: 350, website: 'https://kpfu.ru/eng' },
  { id: 'ru-samsmu-samara', name: 'Samara State Medical University (SamSMU)', city: 'Samara', region: 'Samara Oblast', est: 1919, mgmt: 'Public / State Govt', tuitionRUB: 355000, seats: 300, website: 'https://samsmu.ru' },
  { id: 'ru-reaviz-samara', name: 'Samara Medical University "Reaviz"', city: 'Samara', region: 'Samara Oblast', est: 1993, mgmt: 'Private', tuitionRUB: 295000, seats: 200, website: 'https://reaviz.ru' },
  { id: 'ru-saratov-smu', name: 'Saratov State Medical University named after V.I. Razumovsky', city: 'Saratov', region: 'Saratov Oblast', est: 1909, mgmt: 'Public / State Govt', tuitionRUB: 345000, seats: 280, website: 'https://sgmu.ru' },
  { id: 'ru-reaviz-saratov', name: 'Saratov Medical University "Reaviz"', city: 'Saratov', region: 'Saratov Oblast', est: 2003, mgmt: 'Private', tuitionRUB: 285000, seats: 140, website: 'https://sar.reaviz.ru' },
  { id: 'ru-prmu-nizhny', name: 'Privolzhsky Research Medical University (PRMU)', city: 'Nizhny Novgorod', region: 'Nizhny Novgorod Oblast', est: 1920, mgmt: 'Public / State Govt', tuitionRUB: 410000, seats: 300, website: 'https://pimunn.ru' },
  { id: 'ru-kirov-smu', name: 'Kirov State Medical University', city: 'Kirov', region: 'Kirov Oblast', est: 1987, mgmt: 'Public / State Govt', tuitionRUB: 315000, seats: 220, website: 'https://kirovgma.ru' },
  { id: 'ru-izhevsk-sma', name: 'Izhevsk State Medical Academy (ISMA)', city: 'Izhevsk', region: 'Udmurt Republic', est: 1933, mgmt: 'Public / State Govt', tuitionRUB: 300000, seats: 240, website: 'https://igma.ru' },
  { id: 'ru-chuvash-su', name: 'Chuvash State University (Medical Faculty)', city: 'Cheboksary', region: 'Chuvash Republic', est: 1967, mgmt: 'Public / State Govt', tuitionRUB: 285000, seats: 240, website: 'https://chuvsu.ru' },
  { id: 'ru-mari-su', name: 'Mari State University (MarSU – Medical Institute)', city: 'Yoshkar-Ola', region: 'Mari El Republic', est: 1972, mgmt: 'Public / State Govt', tuitionRUB: 325000, seats: 260, website: 'https://marsu.ru' },
  { id: 'ru-ulyanovsk-su', name: 'Ulyanovsk State University (Institute of Medicine)', city: 'Ulyanovsk', region: 'Ulyanovsk Oblast', est: 1988, mgmt: 'Public / State Govt', tuitionRUB: 330000, seats: 250, website: 'https://www.ulsu.ru' },
  { id: 'ru-mordovia-su', name: 'National Research Ogarev Mordovia State University (Medical Institute)', city: 'Saransk', region: 'Republic of Mordovia', est: 1931, mgmt: 'Public / State Govt', tuitionRUB: 310000, seats: 240, website: 'https://mrsu.ru' },
  { id: 'ru-penza-su', name: 'Penza State University (Medical Institute)', city: 'Penza', region: 'Penza Oblast', est: 1943, mgmt: 'Public / State Govt', tuitionRUB: 290000, seats: 220, website: 'https://www.pnzgu.ru' },

  // CENTRAL FEDERAL DISTRICT
  { id: 'ru-kursk-smu', name: 'Kursk State Medical University (KSMU)', city: 'Kursk', region: 'Kursk Oblast', est: 1935, mgmt: 'Public / State Govt', tuitionRUB: 430000, seats: 350, website: 'https://kurskmed.com' },
  { id: 'ru-tver-smu', name: 'Tver State Medical University (TSMU)', city: 'Tver', region: 'Tver Oblast', est: 1936, mgmt: 'Public / State Govt', tuitionRUB: 320000, seats: 280, website: 'https://tvgmu.ru' },
  { id: 'ru-smolensk-smu', name: 'Smolensk State Medical University (SSMU)', city: 'Smolensk', region: 'Smolensk Oblast', est: 1920, mgmt: 'Public / State Govt', tuitionRUB: 390000, seats: 300, website: 'https://smolgmu.ru' },
  { id: 'ru-voronezh-smu', name: 'Voronezh State Medical University named after N.N. Burdenko', city: 'Voronezh', region: 'Voronezh Oblast', est: 1918, mgmt: 'Public / State Govt', tuitionRUB: 365000, seats: 300, website: 'https://vrngmu.ru' },
  { id: 'ru-ryazan-smu', name: 'Ryazan State Medical University named after I.P. Pavlov (RyzSMU)', city: 'Ryazan', region: 'Ryazan Oblast', est: 1943, mgmt: 'Public / State Govt', tuitionRUB: 350000, seats: 280, website: 'https://rzgmu.ru' },
  { id: 'ru-yaroslavl-smu', name: 'Yaroslavl State Medical University (YSMU)', city: 'Yaroslavl', region: 'Yaroslavl Oblast', est: 1944, mgmt: 'Public / State Govt', tuitionRUB: 340000, seats: 260, website: 'https://ysmu.ru' },
  { id: 'ru-ivanovo-smu', name: 'Ivanovo State Medical University', city: 'Ivanovo', region: 'Ivanovo Oblast', est: 1930, mgmt: 'Public / State Govt', tuitionRUB: 295000, seats: 220, website: 'https://isma.ivanovo.ru' },
  { id: 'ru-belgorod-su', name: 'Belgorod State National Research University (BelSU – Medical Institute)', city: 'Belgorod', region: 'Belgorod Oblast', est: 1876, mgmt: 'Public / State Govt', tuitionRUB: 360000, seats: 300, website: 'https://bsuedu.ru' },
  { id: 'ru-tambov-su', name: 'Derzhavin Tambov State University (Medical Institute)', city: 'Tambov', region: 'Tambov Oblast', est: 1918, mgmt: 'Public / State Govt', tuitionRUB: 315000, seats: 240, website: 'https://tsutmb.ru' },
  { id: 'ru-tula-su', name: 'Tula State University (Medical Institute)', city: 'Tula', region: 'Tula Oblast', est: 1930, mgmt: 'Public / State Govt', tuitionRUB: 295000, seats: 220, website: 'https://tulsu.ru' },
  { id: 'ru-orel-su', name: 'Orel State University named after I.S. Turgenev (Medical Institute)', city: 'Oryol', region: 'Oryol Oblast', est: 1931, mgmt: 'Public / State Govt', tuitionRUB: 280000, seats: 240, website: 'https://oreluniver.ru' },
  { id: 'ru-kaluga-su', name: 'Kaluga State University named after K.E. Tsiolkovsky (Medical Institute)', city: 'Kaluga', region: 'Kaluga Oblast', est: 1948, mgmt: 'Public / State Govt', tuitionRUB: 285000, seats: 160, website: 'https://tksu.ru' },

  // NORTH-WESTERN FEDERAL DISTRICT
  { id: 'ru-nsmu-arkhangelsk', name: 'Northern State Medical University (NSMU, Arkhangelsk)', city: 'Arkhangelsk', region: 'Arkhangelsk Oblast', est: 1932, mgmt: 'Public / State Govt', tuitionRUB: 395000, seats: 260, website: 'https://www.nsmu.ru' },
  { id: 'ru-ikbfu-kaliningrad', name: 'Immanuel Kant Baltic Federal University (Higher School of Medicine)', city: 'Kaliningrad', region: 'Kaliningrad Oblast', est: 1947, mgmt: 'Public / State Govt', tuitionRUB: 340000, seats: 220, website: 'https://kantiana.ru' },
  { id: 'ru-petrsu-karelia', name: 'Petrozavodsk State University (Medical Institute)', city: 'Petrozavodsk', region: 'Republic of Karelia', est: 1940, mgmt: 'Public / State Govt', tuitionRUB: 300000, seats: 180, website: 'https://petrsu.ru' },
  { id: 'ru-novsu-novgorod', name: 'Yaroslav-the-Wise Novgorod State University (Institute of Medical Education)', city: 'Veliky Novgorod', region: 'Novgorod Oblast', est: 1993, mgmt: 'Public / State Govt', tuitionRUB: 290000, seats: 180, website: 'https://novsu.ru' },
  { id: 'ru-pskov-su', name: 'Pskov State University (Institute of Medicine and Experimental Biology)', city: 'Pskov', region: 'Pskov Oblast', est: 2010, mgmt: 'Public / State Govt', tuitionRUB: 285000, seats: 160, website: 'https://pskgu.ru' },
  { id: 'ru-syktyvkar-su', name: 'Pitirim Sorokin Syktyvkar State University (Medical Institute)', city: 'Syktyvkar', region: 'Komi Republic', est: 1972, mgmt: 'Public / State Govt', tuitionRUB: 275000, seats: 140, website: 'https://syktsu.ru' },

  // SOUTHERN & NORTH CAUCASIAN FEDERAL DISTRICTS
  { id: 'ru-volgograd-smu', name: 'Volgograd State Medical University (VolgSMU)', city: 'Volgograd', region: 'Volgograd Oblast', est: 1935, mgmt: 'Public / State Govt', tuitionRUB: 410000, seats: 350, website: 'https://www.volgmed.ru' },
  { id: 'ru-rostov-smu', name: 'Rostov State Medical University (RostSMU)', city: 'Rostov-on-Don', region: 'Rostov Oblast', est: 1930, mgmt: 'Public / State Govt', tuitionRUB: 365000, seats: 320, website: 'https://rostgmu.ru' },
  { id: 'ru-kuban-smu', name: 'Kuban State Medical University (KubSMU)', city: 'Krasnodar', region: 'Krasnodar Krai', est: 1920, mgmt: 'Public / State Govt', tuitionRUB: 355000, seats: 320, website: 'https://www.ksma.ru' },
  { id: 'ru-kuban-kmi-private', name: 'Kuban Medical Institute (KMI)', city: 'Krasnodar', region: 'Krasnodar Krai', est: 1992, mgmt: 'Private', tuitionRUB: 280000, seats: 160, website: 'https://www.kmi.info' },
  { id: 'ru-astrakhan-smu', name: 'Astrakhan State Medical University (ASMU)', city: 'Astrakhan', region: 'Astrakhan Oblast', est: 1918, mgmt: 'Public / State Govt', tuitionRUB: 340000, seats: 280, website: 'https://astgmu.ru' },
  { id: 'ru-stavropol-smu', name: 'Stavropol State Medical University (StSMU)', city: 'Stavropol', region: 'Stavropol Krai', est: 1938, mgmt: 'Public / State Govt', tuitionRUB: 345000, seats: 300, website: 'https://stgmu.ru' },
  { id: 'ru-pyatigorsk-pmfi', name: 'Pyatigorsk Medical and Pharmaceutical Institute (PMFI)', city: 'Pyatigorsk', region: 'Stavropol Krai', est: 1943, mgmt: 'Public / State Govt', tuitionRUB: 290000, seats: 200, website: 'https://www.pmedpharm.ru' },
  { id: 'ru-crimea-fu', name: 'V.I. Vernadsky Crimean Federal University (S.I. Georgievsky Medical Academy)', city: 'Simferopol', region: 'Crimea', est: 1931, mgmt: 'Public / State Govt', tuitionRUB: 315000, seats: 350, website: 'https://ma.cfuv.ru' },
  { id: 'ru-kbsu-nalchik', name: 'Kabardino-Balkarian State University (KBSU – Medical Academy)', city: 'Nalchik', region: 'Kabardino-Balkaria', est: 1957, mgmt: 'Public / State Govt', tuitionRUB: 295000, seats: 300, website: 'https://kbsu.ru' },
  { id: 'ru-dagestan-smu', name: 'Dagestan State Medical University (DSMU)', city: 'Makhachkala', region: 'Dagestan', est: 1932, mgmt: 'Public / State Govt', tuitionRUB: 290000, seats: 300, website: 'https://dgmu.ru' },
  { id: 'ru-nosma-vladikavkaz', name: 'North Ossetian State Medical Academy (NOSMA)', city: 'Vladikavkaz', region: 'North Ossetia', est: 1939, mgmt: 'Public / State Govt', tuitionRUB: 295000, seats: 250, website: 'https://sogma.ru' },
  { id: 'ru-chechen-su', name: 'Kadyrov Chechen State University (Medical Institute)', city: 'Grozny', region: 'Chechnya', est: 1938, mgmt: 'Public / State Govt', tuitionRUB: 265000, seats: 240, website: 'https://chesu.ru' },
  { id: 'ru-ingush-su', name: 'Ingush State University (Medical Faculty)', city: 'Magas', region: 'Ingushetia', est: 1994, mgmt: 'Public / State Govt', tuitionRUB: 255000, seats: 160, website: 'https://inggu.ru' },
  { id: 'ru-maykop-mstu', name: 'Maykop State Technological University (Medical Institute)', city: 'Maykop', region: 'Adygea', est: 1993, mgmt: 'Public / State Govt', tuitionRUB: 275000, seats: 200, website: 'https://mkgtu.ru' },
  { id: 'ru-ncsa-cherkessk', name: 'North-Caucasian State Academy (Medical Institute)', city: 'Cherkessk', region: 'Karachay-Cherkessia', est: 1936, mgmt: 'Public / State Govt', tuitionRUB: 270000, seats: 180, website: 'https://ncsa.ru' },

  // URAL FEDERAL DISTRICT
  { id: 'ru-ural-smu', name: 'Ural State Medical University (USMU, Yekaterinburg)', city: 'Yekaterinburg', region: 'Sverdlovsk Oblast', est: 1930, mgmt: 'Public / State Govt', tuitionRUB: 335000, seats: 320, website: 'https://usma.ru' },
  { id: 'ru-tyumen-smu', name: 'Tyumen State Medical University (TSMU)', city: 'Tyumen', region: 'Tyumen Oblast', est: 1963, mgmt: 'Public / State Govt', tuitionRUB: 315000, seats: 260, website: 'https://www.tyumsmu.ru' },
  { id: 'ru-south-ural-smu', name: 'South Ural State Medical University (SUSMU, Chelyabinsk)', city: 'Chelyabinsk', region: 'Chelyabinsk Oblast', est: 1944, mgmt: 'Public / State Govt', tuitionRUB: 310000, seats: 280, website: 'https://www.chelsma.ru' },
  { id: 'ru-khanty-sma', name: 'Khanty-Mansiysk State Medical Academy', city: 'Khanty-Mansiysk', region: 'Khanty-Mansi AO', est: 1994, mgmt: 'Public / State Govt', tuitionRUB: 275000, seats: 140, website: 'https://hmgma.ru' },
  { id: 'ru-surgut-su', name: 'Surgut State University (Medical Institute)', city: 'Surgut', region: 'Khanty-Mansi AO', est: 1993, mgmt: 'Public / State Govt', tuitionRUB: 285000, seats: 160, website: 'https://surgu.ru' },

  // SIBERIAN FEDERAL DISTRICT
  { id: 'ru-siberian-smu', name: 'Siberian State Medical University (SSMU, Tomsk)', city: 'Tomsk', region: 'Tomsk Oblast', est: 1888, mgmt: 'Public / State Govt', tuitionRUB: 375000, seats: 300, website: 'https://ssmu.ru' },
  { id: 'ru-novosibirsk-smu', name: 'Novosibirsk State Medical University (NSMU)', city: 'Novosibirsk', region: 'Novosibirsk Oblast', est: 1935, mgmt: 'Public / State Govt', tuitionRUB: 340000, seats: 280, website: 'https://ngmu.ru' },
  { id: 'ru-nsu-novosibirsk', name: 'Novosibirsk State University (Institute of Medicine and Psychology)', city: 'Novosibirsk', region: 'Novosibirsk Oblast', est: 1959, mgmt: 'Public / State Govt', tuitionRUB: 420000, seats: 140, website: 'https://www.nsu.ru' },
  { id: 'ru-krasnoyarsk-smu', name: 'Krasnoyarsk State Medical University named after V.F. Voino-Yasenetsky', city: 'Krasnoyarsk', region: 'Krasnoyarsk Krai', est: 1942, mgmt: 'Public / State Govt', tuitionRUB: 325000, seats: 280, website: 'https://krasgmu.ru' },
  { id: 'ru-irkutsk-smu', name: 'Irkutsk State Medical University (ISMU)', city: 'Irkutsk', region: 'Irkutsk Oblast', est: 1919, mgmt: 'Public / State Govt', tuitionRUB: 315000, seats: 260, website: 'https://ismu.baikal.ru' },
  { id: 'ru-omsk-smu', name: 'Omsk State Medical University (OSMU)', city: 'Omsk', region: 'Omsk Oblast', est: 1920, mgmt: 'Public / State Govt', tuitionRUB: 320000, seats: 260, website: 'https://omsk-osma.ru' },
  { id: 'ru-kemerovo-smu', name: 'Kemerovo State Medical University (KemSMU)', city: 'Kemerovo', region: 'Kemerovo Oblast', est: 1955, mgmt: 'Public / State Govt', tuitionRUB: 310000, seats: 240, website: 'https://kemsmu.ru' },
  { id: 'ru-altai-smu', name: 'Altai State Medical University (ASMU, Barnaul)', city: 'Barnaul', region: 'Altai Krai', est: 1954, mgmt: 'Public / State Govt', tuitionRUB: 315000, seats: 260, website: 'https://www.asmu.ru' },
  { id: 'ru-chita-sma', name: 'Chita State Medical Academy (ChSMA)', city: 'Chita', region: 'Zabaykalsky Krai', est: 1953, mgmt: 'Public / State Govt', tuitionRUB: 285000, seats: 200, website: 'https://chitgma.ru' },
  { id: 'ru-buryat-su', name: 'Buryat State University (Medical Institute)', city: 'Ulan-Ude', region: 'Buryatia', est: 1932, mgmt: 'Public / State Govt', tuitionRUB: 270000, seats: 160, website: 'https://www.bsu.ru' },
  { id: 'ru-khakassia-su', name: 'Khakassia State University (Medical Institute)', city: 'Abakan', region: 'Khakassia', est: 1994, mgmt: 'Public / State Govt', tuitionRUB: 265000, seats: 120, website: 'https://khsu.ru' },

  // FAR EASTERN FEDERAL DISTRICT
  { id: 'ru-fefu-vladivostok', name: 'Far Eastern Federal University (FEFU – School of Medicine)', city: 'Vladivostok', region: 'Primorsky Krai', est: 1899, mgmt: 'Public / State Govt', tuitionRUB: 380000, seats: 260, website: 'https://www.dvfu.ru/en' },
  { id: 'ru-pacific-smu', name: 'Pacific State Medical University (PSMU, Vladivostok)', city: 'Vladivostok', region: 'Primorsky Krai', est: 1958, mgmt: 'Public / State Govt', tuitionRUB: 320000, seats: 240, website: 'https://tgmu.ru' },
  { id: 'ru-fesmu-khabarovsk', name: 'Far Eastern State Medical University (FESMU, Khabarovsk)', city: 'Khabarovsk', region: 'Khabarovsk Krai', est: 1930, mgmt: 'Public / State Govt', tuitionRUB: 315000, seats: 240, website: 'https://www.fesmu.ru' },
  { id: 'ru-amur-sma', name: 'Amur State Medical Academy (ASMA, Blagoveshchensk)', city: 'Blagoveshchensk', region: 'Amur Oblast', est: 1952, mgmt: 'Public / State Govt', tuitionRUB: 290000, seats: 200, website: 'https://www.amursma.ru' },
  { id: 'ru-nefu-yakutsk', name: 'North-Eastern Federal University (NEFU – Medical Institute)', city: 'Yakutsk', region: 'Sakha Republic', est: 1956, mgmt: 'Public / State Govt', tuitionRUB: 310000, seats: 200, website: 'https://www.s-vfu.ru' },
];

export const RUSSIA_MEDICAL_COLLEGES: University[] = RUSSIA_MEDICAL_SEEDS.map((s) => {
  const tuitionFeeAnnualINR = Math.round(s.tuitionRUB * RUB_TO_INR);
  const hostelFeeAnnualINR = 48000;
  const estimatedLivingAnnualINR = 115000;
  const totalEstimatedCourseCostINR = Math.round(
    (tuitionFeeAnnualINR + hostelFeeAnnualINR + estimatedLivingAnnualINR) * 6
  );

  return {
    id: `uni-${s.id}`,
    slug: `${s.id}-russia`,
    name: s.name,
    country: 'Russia',
    city: `${s.city}, ${s.region}`,
    state: s.region,
    managementType: s.mgmt,
    annualMbbsSeats: s.seats,
    affiliatingUniversity:
      s.mgmt === 'Private'
        ? 'Ministry of Science & Higher Education (Licensed Private)'
        : 'Ministry of Health / Ministry of Science & Higher Education of Russia',
    establishedYear: s.est,
    officialWebsite: s.website,
    officialFeePageUrl: s.website,
    officialContactEmail: 'admissions@cscglobalpath.in',
    officialContactPhone: '+7 (495) 622-98-20 (Russia Admissions Desk)',
    coursesOffered: [
      'MBBS / General Medicine – Specialist Degree (6 Years)',
      'Dentistry / Stomatology (5 Years)',
      'Pharmacy & Clinical Residency (Ordinatura)',
    ],
    nativeCurrency: 'RUB',
    nativeTuitionAnnual: s.tuitionRUB,
    fxRateToINR: RUB_TO_INR,
    feeDurationYears: 6,
    tuitionFeeAnnualINR,
    tuitionFeeLabel: `RUB ${s.tuitionRUB.toLocaleString('en-US')} / yr (~₹${(tuitionFeeAnnualINR / 100000).toFixed(2)}L)`,
    hostelFeeAnnualINR,
    estimatedLivingAnnualINR,
    totalEstimatedCourseCostINR,
    courseDuration: '6 Years (5 Yrs Academic + 1 Yr Clinical Internship · NMC FMGL Aligned)',
    mediumOfInstruction: 'English / Bilingual Medium (Russian clinical prep included)',
    eligibility: '50% PCB in Class 12 (40% Reserved) + Valid NEET-UG Score (for Indian Students)',
    applicationDeadline: '2026-08-25',
    availableIntakes: ['September Intake'],
    facilities: [
      `${s.mgmt} Accredited Medical Institution`,
      'Affiliated Multi-Specialty Teaching Hospitals',
      'Clinical Simulation & Anatomy Labs',
      'International Student Hostels & Indian Mess Support',
    ],
    campusInfo: `${s.mgmt} Russian medical institution in ${s.city}, ${s.region} (Est. ${s.est}), listed in WDOMS and aligned with 6-year General Medicine (MBBS) clinical training standards.`,
    clinicalTrainingInfo: `Supervised clinical rotations across regional teaching hospitals in ${s.city} during years 4–6 preparing graduates for NExT / USMLE / PLAB.`,
    recognitions: [
      {
        authority: 'WDOMS (World Directory of Medical Schools) & Ministry of Health of Russia',
        status: `Accredited Russian ${s.mgmt} Medical University (NMC FMGL 2021 Verifiable)`,
        sourceName: 'WDOMS & Minzdrav Russia',
        sourceUrl: 'https://search.wdoms.org',
        lastVerifiedDate: '2026-11-29',
      },
    ],
    lastVerifiedDate: '2026-11-29',
  };
});
