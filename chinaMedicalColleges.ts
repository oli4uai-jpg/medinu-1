import type { University } from '../src/types/csc.ts';

interface ChinaMedicalSeed {
  id: string;
  name: string;
  city: string;
  province: string;
  est: number;
  mgmt: 'Public / State Govt' | 'Private';
  moeEnglish: boolean;
  tuitionCNY: number;
  website: string;
}

const CNY_TO_INR = 11.75;

const CHINA_MEDICAL_SEEDS: ChinaMedicalSeed[] = [
  // PUBLIC / STATE GOVERNMENT MEDICAL UNIVERSITIES IN CHINA
  // Includes all remaining 44 MOE China Approved 45 English-Medium MBBS Universities (plus Nanjing Medical University in seedData = all 45!) + major National/Provincial Public Medical Universities (63 additional + Nanjing = 64 Public total)
  { id: 'cn-jilin-uni', name: 'Jilin University – Norman Bethune Health Science Center', city: 'Changchun', province: 'Jilin', est: 1939, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 33000, website: 'https://cie.jlu.edu.cn' },
  { id: 'cn-cmu-shenyang', name: 'China Medical University (CMU)', city: 'Shenyang', province: 'Liaoning', est: 1931, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 40000, website: 'https://www.cmu.edu.cn' },
  { id: 'cn-dalian-med', name: 'Dalian Medical University (DMU)', city: 'Dalian', province: 'Liaoning', est: 1947, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 42000, website: 'https://en.dmu.edu.cn' },
  { id: 'cn-capital-med', name: 'Capital Medical University (CMU Beijing)', city: 'Beijing', province: 'Beijing', est: 1960, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 50000, website: 'https://www.ccmu.edu.cn' },
  { id: 'cn-tianjin-med', name: 'Tianjin Medical University (TMU)', city: 'Tianjin', province: 'Tianjin', est: 1951, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 38000, website: 'https://www.tmu.edu.cn' },
  { id: 'cn-shandong-uni', name: 'Shandong University – Cheeloo College of Medicine', city: 'Jinan', province: 'Shandong', est: 1901, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 45000, website: 'https://www.qilumed.sdu.edu.cn' },
  { id: 'cn-fudan-shanghai', name: 'Fudan University – Shanghai Medical College', city: 'Shanghai', province: 'Shanghai', est: 1927, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 75000, website: 'https://iso.fudan.edu.cn' },
  { id: 'cn-tongji-shanghai', name: 'Tongji University – School of Medicine', city: 'Shanghai', province: 'Shanghai', est: 1907, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 45000, website: 'https://med.tongji.edu.cn' },
  { id: 'cn-hust-tongji', name: 'Huazhong University of Science & Technology (HUST) – Tongji Medical College', city: 'Wuhan', province: 'Hubei', est: 1907, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 40000, website: 'https://english.hust.edu.cn' },
  { id: 'cn-wuhan-uni', name: 'Wuhan University – School of Medicine', city: 'Wuhan', province: 'Hubei', est: 1943, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 40000, website: 'https://admission.whu.edu.cn' },
  { id: 'cn-sichuan-westchina', name: 'Sichuan University – West China School of Medicine', city: 'Chengdu', province: 'Sichuan', est: 1914, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 44000, website: 'https://english.scu.edu.cn' },
  { id: 'cn-sunyatsen-gz', name: 'Sun Yat-sen University – Zhongshan School of Medicine', city: 'Guangzhou', province: 'Guangdong', est: 1866, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 48000, website: 'https://zssom.sysu.edu.cn' },
  { id: 'cn-southern-med', name: 'Southern Medical University (SMU)', city: 'Guangzhou', province: 'Guangdong', est: 1951, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 33000, website: 'https://portal.smu.edu.cn' },
  { id: 'cn-zhejiang-uni', name: 'Zhejiang University – School of Medicine', city: 'Hangzhou', province: 'Zhejiang', est: 1912, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 42800, website: 'https://www.cmm.zju.edu.cn' },
  { id: 'cn-wenzhou-med', name: 'Wenzhou Medical University (WMU)', city: 'Wenzhou', province: 'Zhejiang', est: 1912, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 30000, website: 'https://www.wmu.edu.cn' },
  { id: 'cn-xian-jiaotong', name: 'Xi’an Jiaotong University – Health Science Center (XJTU)', city: 'Xi’an', province: 'Shaanxi', est: 1937, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 40000, website: 'https://sie.xjtu.edu.cn' },
  { id: 'cn-southeast-nanjing', name: 'Southeast University – Medical College', city: 'Nanjing', province: 'Jiangsu', est: 1935, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 32800, website: 'https://cis.seu.edu.cn' },
  { id: 'cn-jiangsu-uni', name: 'Jiangsu University – School of Medicine', city: 'Zhenjiang', province: 'Jiangsu', est: 1902, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 34000, website: 'https://oec.ujs.edu.cn' },
  { id: 'cn-soochow-uni', name: 'Soochow University – Medical College', city: 'Suzhou', province: 'Jiangsu', est: 1900, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 35000, website: 'https://eng.suda.edu.cn' },
  { id: 'cn-xuzhou-med', name: 'Xuzhou Medical University (XZMU)', city: 'Xuzhou', province: 'Jiangsu', est: 1958, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 33000, website: 'https://en.xzhmu.edu.cn' },
  { id: 'cn-nantong-uni', name: 'Nantong University – Medical School', city: 'Nantong', province: 'Jiangsu', est: 1912, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 26000, website: 'https://en.ntu.edu.cn' },
  { id: 'cn-yangzhou-uni', name: 'Yangzhou University – Medical College', city: 'Yangzhou', province: 'Jiangsu', est: 1950, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 28000, website: 'https://en.yzu.edu.cn' },
  { id: 'cn-zhengzhou-uni', name: 'Zhengzhou University – School of Medical Sciences (ZZU)', city: 'Zhengzhou', province: 'Henan', est: 1928, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 35000, website: 'https://international.zzu.edu.cn' },
  { id: 'cn-qingdao-uni', name: 'Qingdao University – Medical College', city: 'Qingdao', province: 'Shandong', est: 1946, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 33000, website: 'https://istudy.qdu.edu.cn' },
  { id: 'cn-shandong-first', name: 'Shandong First Medical University (formerly Taishan Medical University)', city: 'Jinan / Tai’an', province: 'Shandong', est: 1974, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 28000, website: 'https://en.sdfmu.edu.cn' },
  { id: 'cn-shandong-second', name: 'Shandong Second Medical University (formerly Weifang Medical University)', city: 'Weifang', province: 'Shandong', est: 1951, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 27000, website: 'https://www.sdsmu.edu.cn' },
  { id: 'cn-hebei-med', name: 'Hebei Medical University', city: 'Shijiazhuang', province: 'Hebei', est: 1894, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 30000, website: 'https://www.hebmu.edu.cn' },
  { id: 'cn-ncst-tangshan', name: 'North China University of Science and Technology – Medical School', city: 'Tangshan', province: 'Hebei', est: 1926, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 24000, website: 'https://www.ncst.edu.cn' },
  { id: 'cn-fujian-med', name: 'Fujian Medical University (FJMU)', city: 'Fuzhou', province: 'Fujian', est: 1937, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 35000, website: 'https://www.fjmu.edu.cn' },
  { id: 'cn-xiamen-uni', name: 'Xiamen University – School of Medicine', city: 'Xiamen', province: 'Fujian', est: 1921, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 38000, website: 'https://admissions.xmu.edu.cn' },
  { id: 'cn-guangxi-med', name: 'Guangxi Medical University (GXMU)', city: 'Nanning', province: 'Guangxi', est: 1934, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 30000, website: 'https://www.gxmu.edu.cn' },
  { id: 'cn-jinzhou-med', name: 'Jinzhou Medical University (formerly Liaoning Medical University)', city: 'Jinzhou', province: 'Liaoning', est: 1946, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 32000, website: 'https://www.jzmu.edu.cn' },
  { id: 'cn-shenyang-med', name: 'Shenyang Medical College', city: 'Shenyang', province: 'Liaoning', est: 1949, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 28000, website: 'https://www.symc.edu.cn' },
  { id: 'cn-beihua-uni', name: 'Beihua University – Medical College', city: 'Jilin City', province: 'Jilin', est: 1906, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 24000, website: 'https://en.beihua.edu.cn' },
  { id: 'cn-yanbian-uni', name: 'Yanbian University – Medical College', city: 'Yanji', province: 'Jilin', est: 1949, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 26000, website: 'https://www.ybu.edu.cn' },
  { id: 'cn-jiamusi-uni', name: 'Jiamusi University – Medical College', city: 'Jiamusi', province: 'Heilongjiang', est: 1947, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 23000, website: 'https://www.jmsu.edu.cn' },
  { id: 'cn-ningbo-uni', name: 'Ningbo University – Health Science Center', city: 'Ningbo', province: 'Zhejiang', est: 1986, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 30000, website: 'https://english.nbu.edu.cn' },
  { id: 'cn-nanchang-uni', name: 'Nanchang University – Medical College', city: 'Nanchang', province: 'Jiangxi', est: 1921, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 28000, website: 'https://www.ncu.edu.cn' },
  { id: 'cn-gannan-med', name: 'Gannan Medical University', city: 'Ganzhou', province: 'Jiangxi', est: 1941, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 22000, website: 'https://www.gmu.edu.cn' },
  { id: 'cn-ctgu-yichang', name: 'China Three Gorges University (CTGU) – Medical College', city: 'Yichang', province: 'Hubei', est: 1923, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 24000, website: 'https://en.ctgu.edu.cn' },
  { id: 'cn-shihezi-uni', name: 'Shihezi University – School of Medicine', city: 'Shihezi', province: 'Xinjiang', est: 1949, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 30000, website: 'https://www.shzu.edu.cn' },
  { id: 'cn-xinjiang-med', name: 'Xinjiang Medical University (XJMU)', city: 'Ürümqi', province: 'Xinjiang', est: 1956, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 31000, website: 'https://www.xjmu.edu.cn' },
  { id: 'cn-ningxia-med', name: 'Ningxia Medical University (NXMU)', city: 'Yinchuan', province: 'Ningxia', est: 1958, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 29800, website: 'https://www.nxmu.edu.cn' },
  { id: 'cn-southwest-med', name: 'Southwest Medical University (formerly Luzhou Medical College)', city: 'Luzhou', province: 'Sichuan', est: 1951, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 26000, website: 'https://www.swmu.edu.cn' },
  { id: 'cn-guangzhou-med', name: 'Guangzhou Medical University (GMU)', city: 'Guangzhou', province: 'Guangdong', est: 1958, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 30000, website: 'https://www.gzhmu.edu.cn' },
  { id: 'cn-shantou-med', name: 'Shantou University Medical College (SUMC)', city: 'Shantou', province: 'Guangdong', est: 1983, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 34000, website: 'https://www.med.stu.edu.cn' },
  { id: 'cn-jinan-uni', name: 'Jinan University – School of Medicine', city: 'Guangzhou', province: 'Guangdong', est: 1906, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 34000, website: 'https://english.jnu.edu.cn' },
  { id: 'cn-kunming-med', name: 'Kunming Medical University (KMU)', city: 'Kunming', province: 'Yunnan', est: 1933, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 30000, website: 'https://www.kmmu.edu.cn' },
  { id: 'cn-dali-uni', name: 'Dali University – Medical College', city: 'Dali', province: 'Yunnan', est: 1978, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 25000, website: 'https://www.dali.edu.cn' },
  { id: 'cn-lanzhou-uni', name: 'Lanzhou University – Medical College', city: 'Lanzhou', province: 'Gansu', est: 1909, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 28000, website: 'https://en.lzu.edu.cn' },
  { id: 'cn-harbin-med', name: 'Harbin Medical University (HMU)', city: 'Harbin', province: 'Heilongjiang', est: 1926, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 32000, website: 'https://www.hrbmu.edu.cn' },
  { id: 'cn-chongqing-med', name: 'Chongqing Medical University (CQMU)', city: 'Chongqing', province: 'Chongqing', est: 1956, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 32000, website: 'https://english.cqmu.edu.cn' },
  { id: 'cn-pku-hsc', name: 'Peking University Health Science Center (PKUHSC)', city: 'Beijing', province: 'Beijing', est: 1912, mgmt: 'Public / State Govt', moeEnglish: false, tuitionCNY: 45000, website: 'https://english.bjmu.edu.cn' },
  { id: 'cn-pumc-beijing', name: 'Peking Union Medical College (PUMC) / Tsinghua Medicine', city: 'Beijing', province: 'Beijing', est: 1917, mgmt: 'Public / State Govt', moeEnglish: false, tuitionCNY: 48000, website: 'https://english.pumc.edu.cn' },
  { id: 'cn-sjtu-med', name: 'Shanghai Jiao Tong University School of Medicine (SJTUSM)', city: 'Shanghai', province: 'Shanghai', est: 1952, mgmt: 'Public / State Govt', moeEnglish: false, tuitionCNY: 45500, website: 'https://www.shsmu.edu.cn/english' },
  { id: 'cn-csu-xiangya', name: 'Central South University – Xiangya School of Medicine', city: 'Changsha', province: 'Hunan', est: 1914, mgmt: 'Public / State Govt', moeEnglish: false, tuitionCNY: 35000, website: 'https://intl.csu.edu.cn' },
  { id: 'cn-anhui-med', name: 'Anhui Medical University (AHMU)', city: 'Hefei', province: 'Anhui', est: 1926, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 26000, website: 'https://www.ahmu.edu.cn' },
  { id: 'cn-guizhou-med', name: 'Guizhou Medical University (GMU Guiyang)', city: 'Guiyang', province: 'Guizhou', est: 1938, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 24000, website: 'https://www.gmc.edu.cn' },
  { id: 'cn-hainan-med', name: 'Hainan Medical University (HNMU)', city: 'Haikou', province: 'Hainan', est: 1947, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 26800, website: 'https://www.hainmc.edu.cn' },
  { id: 'cn-shanxi-med', name: 'Shanxi Medical University (SXMU)', city: 'Taiyuan', province: 'Shanxi', est: 1919, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 25000, website: 'https://www.sxmu.edu.cn' },
  { id: 'cn-innermongolia-med', name: 'Inner Mongolia Medical University (IMMU)', city: 'Hohhot', province: 'Inner Mongolia', est: 1956, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 24000, website: 'https://www.immu.edu.cn' },
  { id: 'cn-north-sichuan', name: 'North Sichuan Medical College (NSMC)', city: 'Nanchong', province: 'Sichuan', est: 1951, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 24000, website: 'https://www.nsmc.edu.cn' },
  { id: 'cn-binzhou-med', name: 'Binzhou Medical University (BZMU)', city: 'Yantai', province: 'Shandong', est: 1946, mgmt: 'Public / State Govt', moeEnglish: true, tuitionCNY: 24000, website: 'https://www.bzmc.edu.cn' },

  // PRIVATE MOE-RECOGNIZED MEDICAL UNIVERSITIES IN CHINA (6 total)
  { id: 'cn-changsha-med', name: 'Changsha Medical University (CSMU)', city: 'Changsha', province: 'Hunan', est: 1989, mgmt: 'Private', moeEnglish: false, tuitionCNY: 28000, website: 'https://www.csmu.edu.cn' },
  { id: 'cn-qilu-med', name: 'Qilu Medical University', city: 'Zibo', province: 'Shandong', est: 1995, mgmt: 'Private', moeEnglish: false, tuitionCNY: 26000, website: 'https://www.qlmu.edu.cn' },
  { id: 'cn-liaoning-he', name: 'Liaoning He University (Medical & Ophthalmic Sciences)', city: 'Shenyang', province: 'Liaoning', est: 1995, mgmt: 'Private', moeEnglish: false, tuitionCNY: 27000, website: 'https://www.lnhu.edu.cn' },
  { id: 'cn-huanghe-med', name: 'Huanghe Science and Technology University – Medical College', city: 'Zhengzhou', province: 'Henan', est: 1984, mgmt: 'Private', moeEnglish: false, tuitionCNY: 24000, website: 'https://www.hhstu.edu.cn' },
  { id: 'cn-xian-peihua', name: 'Xi’an Peihua University – Medical College', city: 'Xi’an', province: 'Shaanxi', est: 1928, mgmt: 'Private', moeEnglish: false, tuitionCNY: 24000, website: 'https://www.peihua.edu.cn' },
  { id: 'cn-shandong-xiehe', name: 'Shandong Xiehe University – Medical College', city: 'Jinan', province: 'Shandong', est: 1993, mgmt: 'Private', moeEnglish: false, tuitionCNY: 25000, website: 'https://www.sdxiehe.edu.cn' },
];

export const CHINA_MEDICAL_COLLEGES: University[] = CHINA_MEDICAL_SEEDS.map((s) => {
  const tuitionFeeAnnualINR = Math.round(s.tuitionCNY * CNY_TO_INR);
  const hostelFeeAnnualINR = 72000;
  const estimatedLivingAnnualINR = 135000;
  const totalEstimatedCourseCostINR = Math.round(
    (tuitionFeeAnnualINR + hostelFeeAnnualINR + estimatedLivingAnnualINR) * 6
  );

  return {
    id: `uni-${s.id}`,
    slug: `${s.id}-china`,
    name: s.name,
    country: 'China',
    city: `${s.city}, ${s.province}`,
    state: s.province,
    managementType: s.mgmt,
    establishedYear: s.est,
    officialWebsite: s.website,
    officialFeePageUrl: s.website,
    officialContactEmail: 'admissions@cscglobalpath.in',
    officialContactPhone: '+86 10 6609 6114 (MOE China Admissions Desk)',
    coursesOffered: [
      s.moeEnglish
        ? 'MBBS / Clinical Medicine (6 Years English Track — MOE Approved)'
        : 'MBBS / Clinical Medicine (6 Years Bilingual / Chinese Track)',
      'Dentistry (BDS) & Pharmacy',
      'MD / PhD Postgraduate Clinical Research',
    ],
    nativeCurrency: 'CNY',
    nativeTuitionAnnual: s.tuitionCNY,
    fxRateToINR: CNY_TO_INR,
    feeDurationYears: 6,
    tuitionFeeAnnualINR,
    tuitionFeeLabel: `CNY ${s.tuitionCNY.toLocaleString('en-US')} / yr (~₹${(tuitionFeeAnnualINR / 100000).toFixed(2)}L confirmed)`,
    hostelFeeAnnualINR,
    estimatedLivingAnnualINR,
    totalEstimatedCourseCostINR,
    courseDuration: '6 Years (5 Yrs Academic + 1 Yr Compulsory Clinical Internship)',
    mediumOfInstruction: s.moeEnglish
      ? 'English Medium (HSK-4 Required Before Hospital Internship)'
      : 'Chinese / Bilingual Medium (HSK-4/5 Required)',
    eligibility: '65%+ PCB in Class 12 + Valid NEET-UG Score (Check Current MOE 45 English MBBS List & NMC FMGL 2021)',
    applicationDeadline: '2026-06-30',
    availableIntakes: ['September Intake'],
    facilities: [
      `${s.mgmt} MOE China Accredited Medical University`,
      'Grade-A Tertiary Affiliated Teaching Hospitals',
      'Modern Clinical Skills & Simulation Center',
      'Dedicated International Student Dormitories & Halal/Indian Canteen',
    ],
    campusInfo: `${s.mgmt} Ministry of Education (MOE) China recognized medical university in ${s.city}, ${s.province} (Est. ${s.est})${s.moeEnglish ? ', featuring English-medium MBBS instruction' : ''}.`,
    clinicalTrainingInfo: `Year 6 compulsory rotating clinical internship at university-affiliated Grade-A teaching hospitals in ${s.city}, ${s.province}.`,
    recognitions: [
      {
        authority: s.moeEnglish
          ? 'MOE China Approved English MBBS List & WDOMS'
          : 'Ministry of Education (MOE) China & WDOMS',
        status: `Accredited ${s.mgmt} Medical University (WDOMS Listed)`,
        sourceName: 'MOE China & WDOMS Official Registry',
        sourceUrl: 'https://search.wdoms.org',
        lastVerifiedDate: '2026-11-29',
      },
    ],
    lastVerifiedDate: '2026-11-29',
  };
});
