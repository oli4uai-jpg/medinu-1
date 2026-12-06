import { Building2, CheckCircle2, Clock, Search, Stethoscope } from 'lucide-react';
import { useState } from 'react';
import type { UserProfile } from '../types/csc';

interface JrSrShipSectionProps {
  currentUser: UserProfile | null;
  onBookCounselling: () => void;
}

type ResidencyLevel = 'JR' | 'SR';
type HospitalCategory =
  | 'Central / AIIMS / INI'
  | 'State Govt Medical College'
  | 'ESIC & Autonomous'
  | 'NABH Teaching Hospital';

interface ResidencyOpportunity {
  id: string;
  level: ResidencyLevel;
  title: string;
  hospital: string;
  cityState: string;
  hospitalType: HospitalCategory;
  departments: string[];
  tenure: string;
  stipendMonthlyINR: string;
  payMatrixNote: string;
  eligibility: string;
  selectionMode: string;
  applicationWindow: string;
  fmgeEligible: boolean;
}

const RESIDENCY_LISTINGS: ResidencyOpportunity[] = [
  {
    id: 'jrsr-aiims-delhi-jr',
    level: 'JR',
    title: 'Non-Academic Junior Resident (JR-ship)',
    hospital: 'AIIMS New Delhi',
    cityState: 'New Delhi, Delhi',
    hospitalType: 'Central / AIIMS / INI',
    departments: ['Emergency Medicine', 'General Medicine', 'Trauma Centre', 'Paediatrics', 'Community Medicine'],
    tenure: '6 Months (Extendable to 1 Year)',
    stipendMonthlyINR: '₹92,000 – ₹1,08,000 / mo',
    payMatrixNote: '7th CPC Level-10 (Basic ₹56,100 + NPA + DA + HRA)',
    eligibility: 'MBBS + Compulsory Rotating Internship + DMC / NMC Registration (FMGE pass eligible with permanent DMC reg.)',
    selectionMode: 'INI-CET / Merit Counselling & Document Verification',
    applicationWindow: 'January & July Sessions',
    fmgeEligible: true,
  },
  {
    id: 'jrsr-vmmc-safdarjung-jr',
    level: 'JR',
    title: 'Junior Resident (Non-PG MBBS)',
    hospital: 'VMMC & Safdarjung Hospital',
    cityState: 'New Delhi, Delhi',
    hospitalType: 'Central / AIIMS / INI',
    departments: ['General Medicine', 'General Surgery', 'Obstetrics & Gynaecology', 'Orthopaedics', 'Casualty'],
    tenure: '1 Year',
    stipendMonthlyINR: '₹90,000 – ₹1,05,000 / mo',
    payMatrixNote: 'Central Govt Pay Level-10 + Allowances',
    eligibility: 'MBBS + Completed CRMI Internship + Valid DMC Registration',
    selectionMode: 'Written MCQ Screening Exam & Merit List',
    applicationWindow: 'Biannual Cycle (May / November)',
    fmgeEligible: true,
  },
  {
    id: 'jrsr-rml-delhi-sr',
    level: 'SR',
    title: 'Senior Resident (SR-ship · 3-Year Tenure)',
    hospital: 'ABVIMS & Dr. Ram Manohar Lohia (RML) Hospital',
    cityState: 'New Delhi, Delhi',
    hospitalType: 'Central / AIIMS / INI',
    departments: ['General Medicine', 'Anaesthesiology', 'Radiodiagnosis', 'General Surgery', 'Critical Care'],
    tenure: '3 Years (Regular Tenure)',
    stipendMonthlyINR: '₹1,18,000 – ₹1,36,000 / mo',
    payMatrixNote: '7th CPC Level-11 (Basic ₹67,700 + NPA + DA + HRA)',
    eligibility: 'MD / MS / DNB / Diploma in relevant specialty + NMC / DMC Registration',
    selectionMode: 'Walk-in Interview / Departmental Assessment',
    applicationWindow: 'Rolling & Quarterly Notifications',
    fmgeEligible: true,
  },
  {
    id: 'jrsr-esic-hyd-jr',
    level: 'JR',
    title: 'Junior Resident (1-Year Clinical Residency)',
    hospital: 'ESIC Medical College & Hospital, Sanathnagar',
    cityState: 'Hyderabad, Telangana',
    hospitalType: 'ESIC & Autonomous',
    departments: ['General Medicine', 'Emergency & ICU', 'Paediatrics', 'General Surgery', 'OBG'],
    tenure: '1 Year',
    stipendMonthlyINR: '₹86,000 – ₹98,000 / mo',
    payMatrixNote: 'ESIC Central Pay Level-10 Equivalent',
    eligibility: 'MBBS + NMC / TSMC Permanent Registration (FMGE Cleared Candidates Welcome)',
    selectionMode: 'Direct Walk-in Interview',
    applicationWindow: 'Monthly Rolling Drives',
    fmgeEligible: true,
  },
  {
    id: 'jrsr-kgmu-lko-sr',
    level: 'SR',
    title: 'Senior Resident (Academic & Clinical Teaching)',
    hospital: 'King George’s Medical University (KGMU)',
    cityState: 'Lucknow, Uttar Pradesh',
    hospitalType: 'State Govt Medical College',
    departments: ['General Medicine', 'Orthopaedics', 'Paediatrics', 'Ophthalmology', 'ENT', 'Pathology'],
    tenure: '1 to 3 Years (NMC Faculty-Counted Experience)',
    stipendMonthlyINR: '₹95,000 – ₹1,15,000 / mo',
    payMatrixNote: 'UP State Medical Education Level-11 Scale',
    eligibility: 'MD / MS / DNB in concerned specialty + UP Medical Council / NMC Registration',
    selectionMode: 'Departmental Interview & Merit Scoring',
    applicationWindow: 'Quarterly Recruitment Windows',
    fmgeEligible: true,
  },
  {
    id: 'jrsr-jj-mumbai-jr',
    level: 'JR',
    title: 'House Officer / Junior Resident (JR-ship)',
    hospital: 'Grant Govt Medical College & Sir J.J. Group of Hospitals',
    cityState: 'Mumbai, Maharashtra',
    hospitalType: 'State Govt Medical College',
    departments: ['Medicine Wards', 'Surgery', 'Emergency Trauma', 'OBG', 'Anaesthesia'],
    tenure: '6 Months – 1 Year',
    stipendMonthlyINR: '₹72,000 – ₹84,000 / mo',
    payMatrixNote: 'DMER Maharashtra Bond / Non-Bond Resident Scale',
    eligibility: 'MBBS + Internship Completion + MMC Registration',
    selectionMode: 'Merit & Institutional Walk-in Counselling',
    applicationWindow: 'February & August Intakes',
    fmgeEligible: true,
  },
  {
    id: 'jrsr-bjmc-ahm-sr',
    level: 'SR',
    title: 'Senior Resident (SR-ship · Teaching Hospital)',
    hospital: 'B.J. Medical College & Civil Hospital',
    cityState: 'Ahmedabad, Gujarat',
    hospitalType: 'State Govt Medical College',
    departments: ['General Surgery', 'Internal Medicine', 'Radiology', 'Anaesthesiology', 'Paediatrics'],
    tenure: '1 – 3 Years',
    stipendMonthlyINR: '₹92,000 – ₹1,12,000 / mo',
    payMatrixNote: 'Gujarat Health & Family Welfare SR Scale',
    eligibility: 'MD / MS / DNB + GMC / NMC Registration',
    selectionMode: 'Walk-in Interview & Merit Verification',
    applicationWindow: 'Rolling Departmental Vacancies',
    fmgeEligible: true,
  },
  {
    id: 'jrsr-nabh-delhi-ncr-jr',
    level: 'JR',
    title: 'Junior Resident / DMO (ICU & Emergency Track)',
    hospital: 'NABH Accredited Tertiary Teaching Hospitals Network',
    cityState: 'Delhi NCR · Bengaluru · Hyderabad · Pune',
    hospitalType: 'NABH Teaching Hospital',
    departments: ['ICU / Critical Care', 'Emergency Medicine', 'Internal Medicine', 'Cardiology Floor', 'Orthopaedics'],
    tenure: '6 Months – 2 Years (Flexible for NEET-PG Prep)',
    stipendMonthlyINR: '₹60,000 – ₹85,000 / mo',
    payMatrixNote: 'Fixed Monthly Salary + Shift / Night Duty Incentives',
    eligibility: 'MBBS (Indian or FMGE/NExT Cleared) + Valid State Medical Council / NMC Registration',
    selectionMode: 'Direct HR & Medical Superintendent Interview via CSC Desk',
    applicationWindow: 'Open Year-Round (Immediate Joining)',
    fmgeEligible: true,
  },
  {
    id: 'jrsr-nabh-panindia-sr',
    level: 'SR',
    title: 'Senior Resident / Registrar (Post-PG Specialist)',
    hospital: 'Multi-Specialty NABH & DNB Accredited Hospitals',
    cityState: 'Mumbai · Bengaluru · Chennai · Kolkata · Delhi NCR',
    hospitalType: 'NABH Teaching Hospital',
    departments: ['General Medicine', 'General Surgery', 'OBG', 'Paediatrics', 'Orthopaedics', 'Anaesthesia', 'Radiology'],
    tenure: '1 – 3 Years (Registrar / Attending Progression)',
    stipendMonthlyINR: '₹1,10,000 – ₹1,65,000 / mo',
    payMatrixNote: 'Specialty-Tiered Package + Procedure / On-Call Incentives',
    eligibility: 'MD / MS / DNB / FNB in Clinical Specialty + Valid NMC / SMC Registration',
    selectionMode: 'Fast-Track Clinical Interview via CSC Placement Cell',
    applicationWindow: 'Open Year-Round (Immediate & Scheduled Joining)',
    fmgeEligible: true,
  },
];

export function JrSrShipSection({ currentUser, onBookCounselling }: JrSrShipSectionProps) {
  const [levelFilter, setLevelFilter] = useState<'All' | ResidencyLevel>('All');
  const [hospitalTypeFilter, setHospitalTypeFilter] = useState<'All' | HospitalCategory>('All');
  const [query, setQuery] = useState('');

  // Placement Application Form State
  const [selectedOpportunity, setSelectedOpportunity] = useState<ResidencyOpportunity | null>(null);
  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [mobile, setMobile] = useState(currentUser?.mobile || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [cityState, setCityState] = useState(currentUser?.stateCity || '');
  const [qualification, setQualification] = useState('MBBS (Indian Graduate)');
  const [targetTrack, setTargetTrack] = useState<'Junior Residency (JR-ship)' | 'Senior Residency (SR-ship)'>(
    'Junior Residency (JR-ship)'
  );
  const [preferredSpecialty, setPreferredSpecialty] = useState('General Medicine / Emergency');
  const [registrationStatus, setRegistrationStatus] = useState('Permanent NMC / SMC Registration');
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const filtered = RESIDENCY_LISTINGS.filter((item) => {
    if (levelFilter !== 'All' && item.level !== levelFilter) return false;
    if (hospitalTypeFilter !== 'All' && item.hospitalType !== hospitalTypeFilter) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      const hit =
        item.title.toLowerCase().includes(q) ||
        item.hospital.toLowerCase().includes(q) ||
        item.cityState.toLowerCase().includes(q) ||
        item.departments.some((d) => d.toLowerCase().includes(q));
      if (!hit) return false;
    }
    return true;
  });

  const handleSelectForApplication = (item: ResidencyOpportunity) => {
    setSelectedOpportunity(item);
    setTargetTrack(item.level === 'SR' ? 'Senior Residency (SR-ship)' : 'Junior Residency (JR-ship)');
    setPreferredSpecialty(item.departments[0] || 'General Medicine');
    setSubmitMessage(null);
    setSubmitError(null);
    const formEl = document.getElementById('jr-sr-application-form');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitMessage(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fullName,
          mobile,
          email,
          cityState: cityState || 'India',
          preferredCountry: 'India',
          preferredCourse: `${targetTrack} · ${preferredSpecialty}`,
          source: 'JR/SR Residency Desk',
          whatsappOptIn: true,
          notes: `Qualification: ${qualification} | Registration: ${registrationStatus}${
            selectedOpportunity ? ` | Target Hospital: ${selectedOpportunity.hospital}` : ''
          }`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || 'Could not submit your JR/SR placement registration.');
      } else {
        setSubmitMessage(
          'Your JR/SR ship placement profile has been logged with the CSC Medical Residency Desk. Our coordinator will share matching hospital interview schedules on WhatsApp & Email.'
        );
      }
    } catch {
      setSubmitError('Network error while submitting your JR/SR placement profile.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-teal-700">
            Candidates Screening Cell (CU) · Post-MBBS &amp; Post-PG Clinical Career Desk
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] mt-1">
            JR / SR Ship — Junior &amp; Senior Residency Desk
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Explore verified Junior Residency (JR-ship for MBBS &amp; FMGE/NExT cleared doctors) and Senior Residency (SR-ship for MD/MS/DNB specialists) opportunities across Central Institutes, Government Medical Colleges, ESIC, and NABH Hospitals.
          </p>
        </div>

        <button
          type="button"
          onClick={onBookCounselling}
          className="px-4 py-2.5 text-xs font-semibold text-white bg-[#0F294A] rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Talk to Residency Advisor
        </button>
      </div>

      {/* JR vs SR Eligibility & Stipend Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="p-5 bg-white border border-slate-200 rounded-xl space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#0F294A]">
              Junior Residency (JR-ship)
            </h2>
            <span className="font-mono text-xs font-semibold text-teal-700 tabular-nums">
              ₹60k – ₹1.08L / mo
            </span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            For MBBS graduates (Indian Medical Colleges &amp; FMGE/NExT-cleared Foreign Medical Graduates) with valid NMC / State Medical Council registration. Ideal for clinical ward experience and structured NEET-PG / INI-CET preparation.
          </p>
          <div className="text-xs text-slate-500 pt-1">
            Tenure: 6 Months – 1 Year <span aria-hidden="true">·</span> 7th CPC Level-10 (Govt / AIIMS / ESIC)
          </div>
        </div>

        <div className="p-5 bg-white border border-slate-200 rounded-xl space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#0F294A]">
              Senior Residency (SR-ship)
            </h2>
            <span className="font-mono text-xs font-semibold text-teal-700 tabular-nums">
              ₹92k – ₹1.65L / mo
            </span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            For postgraduate specialists (MD / MS / DNB) seeking 1–3 year clinical residency, NMC-counted teaching experience for Assistant Professor eligibility, and super-specialty (DM/MCh) or Consultant career advancement.
          </p>
          <div className="text-xs text-slate-500 pt-1">
            Tenure: 1 – 3 Years <span aria-hidden="true">·</span> 7th CPC Level-11 &amp; NABH Registrar Scales
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5">
            <label htmlFor="jrsr-search" className="block text-xs font-medium text-slate-700 mb-1.5">
              Search Hospital, City or Clinical Department
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="jrsr-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g., AIIMS, Safdarjung, ESIC, Medicine, Surgery, Delhi..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
              />
            </div>
          </div>

          <div className="md:col-span-4">
            <label htmlFor="jrsr-hospital-type" className="block text-xs font-medium text-slate-700 mb-1.5">
              Hospital Category
            </label>
            <select
              id="jrsr-hospital-type"
              value={hospitalTypeFilter}
              onChange={(e) => setHospitalTypeFilter(e.target.value as 'All' | HospitalCategory)}
              className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
            >
              <option value="All">All Hospital Categories</option>
              <option value="Central / AIIMS / INI">Central / AIIMS / INI</option>
              <option value="State Govt Medical College">State Govt Medical College</option>
              <option value="ESIC & Autonomous">ESIC &amp; Autonomous</option>
              <option value="NABH Teaching Hospital">NABH Teaching Hospital</option>
            </select>
          </div>

          <div className="md:col-span-3 flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['All', 'JR', 'SR'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`flex-1 py-1.5 px-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  levelFilter === lvl
                    ? 'bg-white text-[#0F294A] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lvl === 'All' ? 'All' : lvl === 'JR' ? 'JR-ship' : 'SR-ship'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Listings Grid */}
      {filtered.length === 0 ? (
        <div className="p-10 text-center bg-white border border-slate-200 rounded-xl space-y-2">
          <p className="font-display font-semibold text-slate-900">No JR/SR tracks matched your filters.</p>
          <button
            type="button"
            onClick={() => {
              setLevelFilter('All');
              setHospitalTypeFilter('All');
              setQuery('');
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0F294A] rounded-lg cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-teal-700">
                    {item.level === 'JR' ? 'Junior Residency (JR)' : 'Senior Residency (SR)'}
                  </span>
                  <span className="text-slate-500 truncate">{item.hospitalType}</span>
                </div>

                <div>
                  <h3 className="font-display font-bold text-base text-[#0F294A] leading-snug">
                    {item.hospital}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {item.title} <span aria-hidden="true">·</span> {item.cityState}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-100 space-y-1.5 text-xs tabular-nums">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Est. Stipend</span>
                    <span className="font-mono font-semibold text-slate-900">{item.stipendMonthlyINR}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Tenure</span>
                    <span className="text-slate-700 text-right">{item.tenure}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Cycle</span>
                    <span className="text-teal-700 font-medium text-right">{item.applicationWindow}</span>
                  </div>
                </div>

                <div className="text-xs text-slate-600 space-y-1 pt-2 border-t border-slate-100">
                  <div>
                    <span className="font-medium text-slate-800">Departments:</span>{' '}
                    {item.departments.join(' · ')}
                  </div>
                  <div>
                    <span className="font-medium text-slate-800">Eligibility:</span> {item.eligibility}
                  </div>
                  <div>
                    <span className="font-medium text-slate-800">Selection:</span> {item.selectionMode}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSelectForApplication(item)}
                className="w-full py-2.5 px-3 text-xs font-semibold text-white bg-[#0F294A] rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Apply / Get Interview Alerts
              </button>
            </article>
          ))}
        </div>
      )}

      {/* Direct JR/SR Placement Registration Form */}
      <div
        id="jr-sr-application-form"
        className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8"
      >
        <div className="lg:col-span-5 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-700">
            <Stethoscope className="w-4 h-4" />
            CSC Medical Residency Placement Cell
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F294A]">
            Register for JR / SR Ship Interview Alerts &amp; Hospital Placement
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Submit your MBBS / FMGE / MD / MS / DNB credentials once to receive official walk-in interview notifications, NMC/DMC registration checklist support, and direct NABH hospital placement calls from our advisors.
          </p>
          {selectedOpportunity && (
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1">
              <div className="font-semibold text-[#0F294A] inline-flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-teal-700" />
                Selected Target: {selectedOpportunity.hospital}
              </div>
              <div className="text-slate-600">
                {selectedOpportunity.title} ({selectedOpportunity.stipendMonthlyINR})
              </div>
            </div>
          )}
          <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
            <Clock className="w-3.5 h-3.5 text-teal-700" />
            Response from CSC Residency Desk within 24 working hours.
          </div>
        </div>

        <form onSubmit={handleApplySubmit} className="lg:col-span-7 space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="jrsr-name" className="block font-medium text-slate-700 mb-1">
                Doctor Full Name *
              </label>
              <input
                id="jrsr-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Dr. Full Name"
                className="w-full px-3 py-2.5 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
              />
            </div>

            <div>
              <label htmlFor="jrsr-mobile" className="block font-medium text-slate-700 mb-1">
                Mobile / WhatsApp Number *
              </label>
              <input
                id="jrsr-mobile"
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="w-full px-3 py-2.5 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
              />
            </div>

            <div>
              <label htmlFor="jrsr-email" className="block font-medium text-slate-700 mb-1">
                Email Address *
              </label>
              <input
                id="jrsr-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="doctor@email.com"
                className="w-full px-3 py-2.5 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
              />
            </div>

            <div>
              <label htmlFor="jrsr-city" className="block font-medium text-slate-700 mb-1">
                Preferred City / State *
              </label>
              <input
                id="jrsr-city"
                type="text"
                required
                value={cityState}
                onChange={(e) => setCityState(e.target.value)}
                placeholder="e.g., Delhi NCR, Mumbai, Hyderabad"
                className="w-full px-3 py-2.5 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
              />
            </div>

            <div>
              <label htmlFor="jrsr-track" className="block font-medium text-slate-700 mb-1">
                Residency Track
              </label>
              <select
                id="jrsr-track"
                value={targetTrack}
                onChange={(e) =>
                  setTargetTrack(
                    e.target.value as 'Junior Residency (JR-ship)' | 'Senior Residency (SR-ship)'
                  )
                }
                className="w-full px-3 py-2.5 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
              >
                <option value="Junior Residency (JR-ship)">Junior Residency (JR-ship)</option>
                <option value="Senior Residency (SR-ship)">Senior Residency (SR-ship)</option>
              </select>
            </div>

            <div>
              <label htmlFor="jrsr-qual" className="block font-medium text-slate-700 mb-1">
                Medical Qualification
              </label>
              <select
                id="jrsr-qual"
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
              >
                <option value="MBBS (Indian Graduate)">MBBS (Indian Medical College)</option>
                <option value="MBBS (FMGE / NExT Cleared)">MBBS Abroad (FMGE / NExT Cleared)</option>
                <option value="MD / MS Postgraduate">MD / MS Postgraduate (For SR-ship)</option>
                <option value="DNB / Diploma Specialist">DNB / Diploma Specialist (For SR-ship)</option>
              </select>
            </div>

            <div>
              <label htmlFor="jrsr-spec" className="block font-medium text-slate-700 mb-1">
                Preferred Department / Specialty
              </label>
              <input
                id="jrsr-spec"
                type="text"
                value={preferredSpecialty}
                onChange={(e) => setPreferredSpecialty(e.target.value)}
                placeholder="e.g., General Medicine, Surgery, ICU, OBG"
                className="w-full px-3 py-2.5 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
              />
            </div>

            <div>
              <label htmlFor="jrsr-reg" className="block font-medium text-slate-700 mb-1">
                NMC / State Council Registration
              </label>
              <select
                id="jrsr-reg"
                value={registrationStatus}
                onChange={(e) => setRegistrationStatus(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
              >
                <option value="Permanent NMC / SMC Registration">Permanent NMC / SMC Registration</option>
                <option value="Provisional Registration (Internship Ongoing)">Provisional Registration (Internship Ongoing)</option>
                <option value="FMGE Passed (Applying for SMC Reg)">FMGE Passed (Applying for SMC Reg)</option>
              </select>
            </div>
          </div>

          {submitError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 font-medium">
              {submitError}
            </div>
          )}

          {submitMessage && (
            <div className="p-3 bg-teal-50 border border-teal-200 rounded-lg text-teal-900 font-medium flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
              <span>{submitMessage}</span>
            </div>
          )}

          <div className="pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Submitting Profile...' : 'Register for JR / SR Ship Placement'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
