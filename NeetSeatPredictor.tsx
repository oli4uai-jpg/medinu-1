import { Calculator, CheckCircle2, Download, Info, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import type {
  NeetAllotmentMatch,
  NeetCategory,
  NeetCounsellingScope,
  NeetPgAllotmentMatch,
  NeetPgCounsellingScope,
  NeetPgPredictionResponse,
  NeetPredictionResponse,
  University,
  UserProfile,
} from '../types/csc';

interface NeetSeatPredictorProps {
  universities: University[];
  currentUser: UserProfile | null;
  compareIds: string[];
  onToggleCompare: (uniId: string) => void;
  onInspectUniversity: (uni: University) => void;
  onBookCounselling: () => void;
}

interface RegisteredCandidate {
  leadId: string;
  fullName: string;
  mobile: string;
  email: string;
  state: string;
  examTrack: 'ug' | 'pg';
}

const REG_STORAGE_KEY = 'csc_neet_registered_candidate';

const DOMICILE_STATES = [
  'All India',
  'Maharashtra',
  'Karnataka',
  'Telangana',
  'Andhra Pradesh',
  'Tamil Nadu',
  'Kerala',
  'Delhi NCR',
  'Uttar Pradesh',
  'Rajasthan',
  'West Bengal',
  'Gujarat',
  'Other',
];

const CATEGORIES: NeetCategory[] = ['General', 'OBC-NCL', 'EWS', 'SC', 'ST', 'PwD'];

const PG_SPECIALTIES = [
  'All Specialties',
  'MD General Medicine',
  'MD Radiodiagnosis',
  'MD Dermatology (DVL)',
  'MD Paediatrics',
  'MS General Surgery',
  'MS Obstetrics & Gynaecology',
  'MS Orthopaedics',
  'MD Anaesthesiology',
  'MS Ophthalmology',
  'DNB Broad Specialties',
];

export function NeetSeatPredictor({
  universities,
  currentUser,
  compareIds,
  onToggleCompare,
  onInspectUniversity,
  onBookCounselling,
}: NeetSeatPredictorProps) {
  const [registeredCandidate, setRegisteredCandidate] = useState<RegisteredCandidate | null>(() => {
    if (currentUser) {
      return {
        leadId: currentUser.cscStudentId || currentUser.id,
        fullName: currentUser.fullName,
        mobile: currentUser.mobile,
        email: currentUser.email,
        state: 'Maharashtra',
        examTrack: 'ug',
      };
    }
    try {
      const saved = sessionStorage.getItem(REG_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as RegisteredCandidate;
    } catch {
      // Ignore storage access errors in restricted iframes
    }
    return null;
  });

  // Short Registration Gate Form state
  const [regName, setRegName] = useState(currentUser?.fullName || '');
  const [regMobile, setRegMobile] = useState(currentUser?.mobile || '');
  const [regEmail, setRegEmail] = useState(currentUser?.email || '');
  const [regState, setRegState] = useState('Maharashtra');
  const [regConsent, setRegConsent] = useState(true);
  const [regSubmitting, setRegSubmitting] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);

  const [examTrack, setExamTrack] = useState<'ug' | 'pg'>(registeredCandidate?.examTrack || 'ug');

  // NEET-UG state
  const [score, setScore] = useState<string>(currentUser?.neetScore || '545');
  const [air, setAir] = useState<string>('');
  const [category, setCategory] = useState<NeetCategory>('General');
  const [domicileState, setDomicileState] = useState<string>(registeredCandidate?.state || 'Maharashtra');
  const [annualBudgetINR, setAnnualBudgetINR] = useState<number>(2500000);
  const [scope, setScope] = useState<NeetCounsellingScope>('All');

  // NEET-PG state
  const [pgScore, setPgScore] = useState<string>('540');
  const [pgRank, setPgRank] = useState<string>('');
  const [pgCategory, setPgCategory] = useState<NeetCategory>('General');
  const [pgDomicileState, setPgDomicileState] = useState<string>(registeredCandidate?.state || 'Maharashtra');
  const [pgSpecialty, setPgSpecialty] = useState<string>('All Specialties');
  const [pgBudgetINR, setPgBudgetINR] = useState<number>(5500000);
  const [pgScope, setPgScope] = useState<NeetPgCounsellingScope>('All');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<NeetPredictionResponse | null>(null);
  const [pgResult, setPgResult] = useState<NeetPgPredictionResponse | null>(null);

  const [leadName, setLeadName] = useState(registeredCandidate?.fullName || currentUser?.fullName || '');
  const [leadMobile, setLeadMobile] = useState(registeredCandidate?.mobile || currentUser?.mobile || '');
  const [leadEmail, setLeadEmail] = useState(registeredCandidate?.email || currentUser?.email || '');
  const [leadSent, setLeadSent] = useState(false);

  const isUnlocked = Boolean(registeredCandidate);

  useEffect(() => {
    if (currentUser && !registeredCandidate) {
      const candidate: RegisteredCandidate = {
        leadId: currentUser.cscStudentId || currentUser.id,
        fullName: currentUser.fullName,
        mobile: currentUser.mobile,
        email: currentUser.email,
        state: 'Maharashtra',
        examTrack,
      };
      setRegisteredCandidate(candidate);
      setLeadName(currentUser.fullName);
      setLeadMobile(currentUser.mobile);
      setLeadEmail(currentUser.email);
    }
  }, [currentUser, registeredCandidate, examTrack]);

  const runPrediction = async (overrideScope?: NeetCounsellingScope, overrideState?: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/neet/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          score: Number(score),
          air: air.trim() ? Number(air) : undefined,
          category,
          domicileState: overrideState || domicileState,
          annualBudgetINR,
          scope: overrideScope || scope,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to compute seat allotment prediction.');
      } else {
        setResult(data);
      }
    } catch {
      setError('Network error while computing NEET-UG seat predictions.');
    } finally {
      setLoading(false);
    }
  };

  const runPgPrediction = async (overrideScope?: NeetPgCounsellingScope, overrideState?: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/neet-pg/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          score: Number(pgScore),
          rank: pgRank.trim() ? Number(pgRank) : undefined,
          category: pgCategory,
          domicileState: overrideState || pgDomicileState,
          specialty: pgSpecialty,
          annualBudgetINR: pgBudgetINR,
          scope: overrideScope || pgScope,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to compute NEET-PG seat allotment prediction.');
      } else {
        setPgResult(data);
      }
    } catch {
      setError('Network error while computing NEET-PG seat predictions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isUnlocked) return;
    runPrediction();
    runPgPrediction();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isUnlocked]);

  const handleCandidateRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);

    const cleanName = regName.trim();
    const cleanMobile = regMobile.trim();
    const cleanEmail = regEmail.trim().toLowerCase();
    const mobileDigits = cleanMobile.replace(/\D/g, '');

    if (cleanName.length < 2) {
      setRegError('Please enter your full name.');
      return;
    }
    if (mobileDigits.length < 10) {
      setRegError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setRegError('Please enter a valid email address.');
      return;
    }

    setRegSubmitting(true);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          mobile: cleanMobile,
          email: cleanEmail,
          cityState: regState,
          preferredCountry: 'India',
          preferredCourse:
            examTrack === 'pg'
              ? 'NEET-PG (MD / MS / DNB) Seat Predictor Lead'
              : 'NEET-UG (MBBS) Seat Predictor Lead',
          source: 'NEET Predictor Registration',
          whatsappOptIn: regConsent,
          notes: `Short registration completed to unlock ${examTrack === 'pg' ? 'NEET-PG' : 'NEET-UG'} Seat Allotment Predictor. Domicile State: ${regState}.`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRegError(data.error || 'Registration failed. Please verify your details and try again.');
        return;
      }

      const candidate: RegisteredCandidate = {
        leadId: data.lead?.id || `lead-${Date.now()}`,
        fullName: cleanName,
        mobile: cleanMobile,
        email: cleanEmail,
        state: regState,
        examTrack,
      };
      try {
        sessionStorage.setItem(REG_STORAGE_KEY, JSON.stringify(candidate));
      } catch {
        // Ignore storage write errors
      }

      setDomicileState(regState);
      setPgDomicileState(regState);
      setLeadName(cleanName);
      setLeadMobile(cleanMobile);
      setLeadEmail(cleanEmail);
      setRegisteredCandidate(candidate);
      runPrediction(undefined, regState);
      runPgPrediction(undefined, regState);
    } catch {
      setRegError('Network error while saving your registration. Please try again.');
    } finally {
      setRegSubmitting(false);
    }
  };

  const handleResetRegistration = () => {
    try {
      sessionStorage.removeItem(REG_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setRegisteredCandidate(null);
    setResult(null);
    setPgResult(null);
    setLeadSent(false);
    setRegError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isUnlocked) return;
    if (examTrack === 'pg') {
      runPgPrediction();
    } else {
      runPrediction();
    }
  };

  const handleSwitchTrack = (nextTrack: 'ug' | 'pg') => {
    setExamTrack(nextTrack);
    setError(null);
    setLeadSent(false);
    if (!isUnlocked) return;
    if (nextTrack === 'pg' && !pgResult) {
      runPgPrediction();
    } else if (nextTrack === 'ug' && !result) {
      runPrediction();
    }
  };

  const handleDownloadCsv = () => {
    if (examTrack === 'pg') {
      if (!pgResult) return;
      const headers = [
        'Institution',
        'Specialty',
        'Location',
        'Pathway',
        'Quota',
        'Likelihood',
        'Historical Closing Score (/800)',
        'Max Closing PG Rank',
        'Confirmed Annual Tuition (INR)',
        'Stipend / Living Note',
        'Regulatory Note',
      ];
      const rows = pgResult.matches.map((m) => [
        `"${m.institutionName}"`,
        `"${m.specialty}"`,
        `"${m.location}"`,
        `"${m.pathway}"`,
        `"${m.quotaLabel}"`,
        `"${m.likelihood}"`,
        `"${m.closingScoreMin}–${m.closingScoreMax}"`,
        `"${m.closingRankMax.toLocaleString('en-IN')}"`,
        `"${m.confirmedTuitionAnnualINR.toLocaleString('en-IN')}"`,
        `"${m.estimatedLivingOrStipendNote}"`,
        `"${m.regulatoryNote}"`,
      ]);
      const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `CSC_NEET_PG_Allotment_Prediction_Score_${pgResult.inputScore}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      return;
    }

    if (!result) return;
    const headers = [
      'Institution',
      'Location',
      'Pathway',
      'Quota',
      'Likelihood',
      'Historical Closing Score',
      'Max Closing AIR',
      'Confirmed Annual Tuition (INR)',
      'Est. Hostel + Living (INR)',
      'Regulatory Note',
    ];
    const rows = result.matches.map((m) => [
      `"${m.institutionName}"`,
      `"${m.location}"`,
      `"${m.pathway}"`,
      `"${m.quotaLabel}"`,
      `"${m.likelihood}"`,
      `"${m.closingScoreMin}–${m.closingScoreMax}"`,
      `"${m.closingAirMax.toLocaleString('en-IN')}"`,
      `"${m.confirmedTuitionAnnualINR.toLocaleString('en-IN')}"`,
      `"${m.estimatedHostelLivingAnnualINR.toLocaleString('en-IN')}"`,
      `"${m.regulatoryNote}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CSC_NEET_UG_Allotment_Prediction_Score_${result.inputScore}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRequestNeetCounselling = async (e: React.FormEvent) => {
    e.preventDefault();
    if (examTrack === 'pg') {
      if (!pgResult) return;
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: leadName,
          mobile: leadMobile,
          email: leadEmail,
          cityState: pgDomicileState,
          preferredCountry: pgScope === 'Overseas-PG' ? 'Germany' : 'India',
          preferredCourse: `NEET-PG (${pgSpecialty}) Seat Allotment Counselling`,
          source: 'Website Hero',
          whatsappOptIn: true,
          notes: `NEET-PG Score: ${pgResult.inputScore}/800 | Est PG Rank: ${pgResult.estimatedRank} | Specialty: ${pgSpecialty} | Cat: ${pgResult.category} | Budget: ₹${(pgBudgetINR / 100000).toFixed(1)}L/yr`,
        }),
      });
      if (res.ok) setLeadSent(true);
      return;
    }

    if (!result) return;
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: leadName,
        mobile: leadMobile,
        email: leadEmail,
        cityState: domicileState,
        preferredCountry: 'India',
        preferredCourse: 'MBBS / NEET-UG Seat Allotment Counselling',
        source: 'Website Hero',
        whatsappOptIn: true,
        notes: `NEET-UG Score: ${result.inputScore}/720 | Est AIR: ${result.estimatedAir} | Cat: ${result.category} | Budget: ₹${(annualBudgetINR / 100000).toFixed(1)}L/yr`,
      }),
    });
    if (res.ok) setLeadSent(true);
  };

  const renderLikelihoodText = (
    l: NeetAllotmentMatch['likelihood'] | NeetPgAllotmentMatch['likelihood']
  ) => {
    if (l === 'High Chance') {
      return <span className="font-semibold text-teal-700">High Chance</span>;
    }
    if (l === 'Borderline / Round 2-3') {
      return <span className="font-semibold text-amber-700">Borderline / Round 2–3</span>;
    }
    return <span className="font-medium text-slate-600">Stretch / Mop-Up</span>;
  };

  const activeHasMatches =
    examTrack === 'pg'
      ? Boolean(pgResult && pgResult.matches.length > 0)
      : Boolean(result && result.matches.length > 0);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-3">
          <div>
            <p className="text-xs font-medium text-teal-700">
              {examTrack === 'pg'
                ? 'NEET-PG Counselling Intelligence · MCC AIQ 50%, NBEMS DNB, State PG & Deemed'
                : 'NEET-UG Counselling Intelligence · Indian AIQ 15%, State 85% & Deemed MBBS'}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] mt-1">
              {examTrack === 'pg'
                ? 'NEET-PG Exam Seats Allotment Prediction Tool'
                : 'NEET Exam Seats Allotment Prediction Tool'}
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              {examTrack === 'pg'
                ? 'Evaluate indicative MD, MS, and DNB seat allotment probabilities across Indian Government Medical Colleges, NBEMS DNB Teaching Hospitals, MCC Deemed Universities, and International Residency tracks.'
                : 'Evaluate indicative MBBS seat allotment probabilities across Indian Government Medical Colleges (AIIMS, Central & State GMCs) and MCC Deemed / Private Medical Colleges based on your NEET-UG score, rank, category, domicile, and budget.'}
            </p>
          </div>

          {/* NEET-UG / NEET-PG Track Switcher */}
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-lg">
            <button
              type="button"
              onClick={() => handleSwitchTrack('ug')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                examTrack === 'ug'
                  ? 'bg-[#0F294A] text-white'
                  : 'text-slate-700 hover:text-[#0F294A]'
              }`}
            >
              NEET-UG (MBBS)
            </button>
            <button
              type="button"
              onClick={() => handleSwitchTrack('pg')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                examTrack === 'pg'
                  ? 'bg-[#0F294A] text-white'
                  : 'text-slate-700 hover:text-[#0F294A]'
              }`}
            >
              NEET-PG (MD / MS / DNB)
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadCsv}
          disabled={!isUnlocked || !activeHasMatches}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F294A] rounded-lg hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Download {examTrack === 'pg' ? 'NEET-PG' : 'NEET-UG'} Report (CSV)
        </button>
      </div>

      {/* Mandatory Short Registration Gate for Unregistered Candidates */}
      {!isUnlocked ? (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 bg-[#0F294A] text-white p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-300">
                <Lock className="w-4 h-4" />
                Candidate Access · Quick 30-Second Registration
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold leading-snug">
                Register to Unlock the CSC NEET {examTrack === 'pg' ? 'PG' : 'UG'} Seat Allotment Predictor
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Complete this short registration to access calibrated Indian Medical College allotment predictions, historical MCC &amp; State cutoffs, and downloadable CSV seat reports.
              </p>

              <ul className="space-y-2.5 pt-2 text-xs text-slate-200">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                  <span>Indian Govt GMCs (AIIMS, Central, AIQ 15%, State 85%) &amp; MCC Deemed MBBS cutoffs</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                  <span>NEET-PG MD / MS / NBEMS DNB hospitals with fee caps &amp; stipend breakdown</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                  <span>Direct priority review from Candidates Screening Cell (CU) senior counsellors</span>
                </li>
              </ul>
            </div>

            <div className="pt-4 border-t border-white/15 text-xs text-slate-300">
              Last 25 Years Trusted Brand – G. Prasad · Candidates Screening Cell (CU)
            </div>
          </div>

          <form onSubmit={handleCandidateRegister} className="lg:col-span-7 p-6 sm:p-8 space-y-5">
            <div>
              <h3 className="font-display text-lg font-bold text-[#0F294A]">
                Short Candidate Registration
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Enter your contact details once to unlock both NEET-UG &amp; NEET-PG prediction tools immediately.
              </p>
            </div>

            {regError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800">
                {regError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-full-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Candidate Full Name *
                </label>
                <input
                  id="reg-full-name"
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="e.g., Aarav Sharma"
                  className="w-full px-3 py-2 text-sm bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
                />
              </div>

              <div>
                <label htmlFor="reg-mobile" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Mobile Number (WhatsApp / Call) *
                </label>
                <input
                  id="reg-mobile"
                  type="tel"
                  required
                  value={regMobile}
                  onChange={(e) => setRegMobile(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3 py-2 text-sm bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
                />
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Email Address *
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="candidate@example.com"
                  className="w-full px-3 py-2 text-sm bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
                />
              </div>

              <div>
                <label htmlFor="reg-state" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Domicile State / City *
                </label>
                <select
                  id="reg-state"
                  value={regState}
                  onChange={(e) => setRegState(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
                >
                  {DOMICILE_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                Target Exam Track *
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setExamTrack('ug')}
                  className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    examTrack === 'ug'
                      ? 'bg-teal-50 border-teal-700 text-teal-900'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  NEET-UG (Indian MBBS)
                </button>
                <button
                  type="button"
                  onClick={() => setExamTrack('pg')}
                  className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    examTrack === 'pg'
                      ? 'bg-teal-50 border-teal-700 text-teal-900'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  NEET-PG (MD / MS / DNB)
                </button>
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={regConsent}
                onChange={(e) => setRegConsent(e.target.checked)}
                required
                className="mt-0.5 accent-teal-700"
              />
              <span>
                I authorize Candidates Screening Cell (CU) to save my registration details and contact me via Call, WhatsApp, or Email regarding NEET counselling and seat allotment guidance.
              </span>
            </label>

            <button
              type="submit"
              disabled={regSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 text-sm font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
              {regSubmitting ? 'Registering & Unlocking...' : 'Register & Unlock Seat Predictor'}
            </button>
          </form>
        </div>
      ) : (
        <>
          {/* Registered Candidate Strip */}
          {registeredCandidate && (
            <div className="bg-teal-50/70 border border-teal-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2 text-slate-800">
                <UserCheck className="w-4 h-4 text-teal-700 shrink-0" />
                <span>
                  Registered Candidate: <strong className="text-[#0F294A]">{registeredCandidate.fullName}</strong>
                </span>
                <span className="text-slate-400">·</span>
                <span className="font-mono text-slate-700">{registeredCandidate.mobile}</span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-600">{registeredCandidate.email}</span>
              </div>
              {!currentUser && (
                <button
                  type="button"
                  onClick={handleResetRegistration}
                  className="text-teal-800 font-semibold hover:underline cursor-pointer"
                >
                  Register Another Candidate
                </button>
              )}
            </div>
          )}

          {/* Predictor Form */}
          {examTrack === 'ug' ? (
            <form
              onSubmit={handleSubmit}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
            >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
            <div>
              <label htmlFor="neet-score" className="block text-xs font-medium text-slate-700 mb-1.5">
                NEET-UG Score (0–720) *
              </label>
              <input
                id="neet-score"
                type="number"
                min={0}
                max={720}
                required
                value={score}
                onChange={(e) => setScore(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-white text-slate-900 border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
              />
            </div>

            <div>
              <label htmlFor="neet-air" className="block text-xs font-medium text-slate-700 mb-1.5">
                All India Rank (Optional)
              </label>
              <input
                id="neet-air"
                type="number"
                min={1}
                max={3000000}
                value={air}
                onChange={(e) => setAir(e.target.value)}
                placeholder="Auto-estimated if blank"
                className="w-full px-3 py-2 text-sm font-mono bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
              />
            </div>

            <div>
              <label htmlFor="neet-cat" className="block text-xs font-medium text-slate-700 mb-1.5">
                Reservation Category
              </label>
              <select
                id="neet-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as NeetCategory)}
                className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="neet-state" className="block text-xs font-medium text-slate-700 mb-1.5">
                Domicile State (85% Quota)
              </label>
              <select
                id="neet-state"
                value={domicileState}
                onChange={(e) => setDomicileState(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
              >
                {DOMICILE_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="neet-budget" className="block text-xs font-medium text-slate-700 mb-1.5">
                Max Annual Tuition Budget
              </label>
              <select
                id="neet-budget"
                value={annualBudgetINR}
                onChange={(e) => setAnnualBudgetINR(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
              >
                <option value={200000}>Up to ₹2.0 Lakhs / yr (Govt GMCs)</option>
                <option value={500000}>Up to ₹5.0 Lakhs / yr</option>
                <option value={850000}>Up to ₹8.5 Lakhs / yr</option>
                <option value={1850000}>Up to ₹18.5 Lakhs / yr (Deemed)</option>
                <option value={2500000}>All Budgets (Up to ₹25L+ / yr)</option>
              </select>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-sm font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors cursor-pointer"
              >
                <Calculator className="w-4 h-4" />
                {loading ? 'Predicting...' : 'Predict Seats'}
              </button>
            </div>
          </div>

          {/* Pathway Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-slate-100">
            {(
              [
                { id: 'All', label: 'All Indian Medical Colleges' },
                { id: 'India-Govt', label: 'India Govt & State Quota (AIQ / 85%)' },
                { id: 'India-Deemed', label: 'India Deemed / Private (MCC)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setScope(tab.id);
                  runPrediction(tab.id);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  scope === tab.id
                    ? 'bg-[#0F294A] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </form>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 items-end">
            <div>
              <label htmlFor="neet-pg-score" className="block text-xs font-medium text-slate-700 mb-1.5">
                NEET-PG Score (0–800) *
              </label>
              <input
                id="neet-pg-score"
                type="number"
                min={0}
                max={800}
                required
                value={pgScore}
                onChange={(e) => setPgScore(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-white text-slate-900 border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
              />
            </div>

            <div>
              <label htmlFor="neet-pg-rank" className="block text-xs font-medium text-slate-700 mb-1.5">
                PG Rank (Optional)
              </label>
              <input
                id="neet-pg-rank"
                type="number"
                min={1}
                max={250000}
                value={pgRank}
                onChange={(e) => setPgRank(e.target.value)}
                placeholder="Auto if blank"
                className="w-full px-3 py-2 text-sm font-mono bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
              />
            </div>

            <div className="lg:col-span-1">
              <label htmlFor="neet-pg-spec" className="block text-xs font-medium text-slate-700 mb-1.5">
                Specialty (MD / MS / DNB)
              </label>
              <select
                id="neet-pg-spec"
                value={pgSpecialty}
                onChange={(e) => setPgSpecialty(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
              >
                {PG_SPECIALTIES.map((sp) => (
                  <option key={sp} value={sp}>
                    {sp}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="neet-pg-cat" className="block text-xs font-medium text-slate-700 mb-1.5">
                Category
              </label>
              <select
                id="neet-pg-cat"
                value={pgCategory}
                onChange={(e) => setPgCategory(e.target.value as NeetCategory)}
                className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="neet-pg-state" className="block text-xs font-medium text-slate-700 mb-1.5">
                MBBS / Domicile State
              </label>
              <select
                id="neet-pg-state"
                value={pgDomicileState}
                onChange={(e) => setPgDomicileState(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
              >
                {DOMICILE_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="neet-pg-budget" className="block text-xs font-medium text-slate-700 mb-1.5">
                Max Annual Tuition
              </label>
              <select
                id="neet-pg-budget"
                value={pgBudgetINR}
                onChange={(e) => setPgBudgetINR(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
              >
                <option value={200000}>Up to ₹2.0 Lakhs / yr (Govt &amp; DNB)</option>
                <option value={1500000}>Up to ₹15.0 Lakhs / yr</option>
                <option value={3000000}>Up to ₹30.0 Lakhs / yr (Deemed)</option>
                <option value={5500000}>All Budgets (Up to ₹55L+ / yr)</option>
              </select>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-sm font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors cursor-pointer"
              >
                <Calculator className="w-4 h-4" />
                {loading ? 'Predicting...' : 'Predict PG'}
              </button>
            </div>
          </div>

          {/* PG Pathway Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-slate-100">
            {(
              [
                { id: 'All', label: 'All PG Pathways (Govt + DNB + Deemed)' },
                { id: 'India-PG-Govt', label: 'India Govt MD/MS (AIQ 50% + State)' },
                { id: 'India-DNB', label: 'NBEMS DNB Hospitals' },
                { id: 'India-PG-Deemed', label: 'MCC Deemed / Private MD/MS' },
                { id: 'Overseas-PG', label: 'International PG Residency' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setPgScope(tab.id);
                  runPgPrediction(tab.id);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  pgScope === tab.id
                    ? 'bg-[#0F294A] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </form>
      )}

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800">
          {error}
        </div>
      )}

      {/* ==================== NEET-UG RESULTS ==================== */}
      {examTrack === 'ug' && result && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs tabular-nums">
            <div className="p-4 bg-white border border-slate-200 rounded-xl">
              <div className="text-slate-500">Input Score / Est. AIR</div>
              <div className="font-mono font-bold text-[#0F294A] text-base mt-1">
                {result.inputScore} / #{result.estimatedAir.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="p-4 bg-white border border-slate-200 rounded-xl">
              <div className="text-slate-500">High-Chance Matches</div>
              <div className="font-mono font-bold text-teal-700 text-base mt-1">
                {result.summary.highChanceCount}
              </div>
            </div>
            <div className="p-4 bg-white border border-slate-200 rounded-xl">
              <div className="text-slate-500">India Govt Options</div>
              <div className="font-mono font-bold text-slate-900 text-base mt-1">
                {result.summary.indiaGovtMatches}
              </div>
            </div>
            <div className="p-4 bg-white border border-slate-200 rounded-xl">
              <div className="text-slate-500">India Deemed / Pvt</div>
              <div className="font-mono font-bold text-slate-900 text-base mt-1">
                {result.summary.indiaDeemedMatches}
              </div>
            </div>
            <div className="p-4 bg-white border border-slate-200 rounded-xl">
              <div className="text-slate-500">Total Indian Matches</div>
              <div className="font-mono font-bold text-slate-900 text-base mt-1">
                {result.summary.totalIndianMatches}
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-3 text-xs text-slate-700">
            <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-slate-900">{result.qualifiedStatus}</div>
              <div className="text-slate-600 mt-0.5">{result.disclaimer}</div>
            </div>
          </div>

          {result.matches.length === 0 ? (
            <div className="p-10 text-center bg-white border border-slate-200 rounded-xl space-y-2">
              <p className="font-display font-semibold text-slate-900">
                No seat bands matched within the selected budget and pathway filters.
              </p>
              <p className="text-xs text-slate-600">
                Try switching to &ldquo;All Indian Medical Colleges&rdquo; or raising the annual tuition ceiling.
              </p>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-xs tabular-nums min-w-[820px]">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Institution &amp; Regulatory Status</th>
                    <th className="py-3 px-4 font-semibold">Pathway &amp; Quota</th>
                    <th className="py-3 px-4 font-semibold">Historical Cutoff</th>
                    <th className="py-3 px-4 font-semibold">Confirmed Tuition / yr</th>
                    <th className="py-3 px-4 font-semibold">Allotment Likelihood</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.matches.map((m) => {
                    const linkedUni = m.linkedUniversityId
                      ? universities.find((u) => u.id === m.linkedUniversityId)
                      : undefined;
                    const inCompare = linkedUni ? compareIds.includes(linkedUni.id) : false;

                    return (
                      <tr key={m.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4">
                          <div className="font-display font-bold text-slate-900">{m.institutionName}</div>
                          <div className="text-slate-500 mt-0.5">
                            {m.location} · {m.regulatoryNote}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-700">
                          <div className="font-medium text-slate-900">{m.pathway}</div>
                          <div className="text-slate-500">{m.quotaLabel}</div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-700">
                          <div>Score: {m.closingScoreMin}–{m.closingScoreMax}</div>
                          <div className="text-slate-500">AIR &le; {m.closingAirMax.toLocaleString('en-IN')}</div>
                        </td>
                        <td className="py-3.5 px-4 font-mono">
                          <div className="font-semibold text-slate-900">
                            ₹{m.confirmedTuitionAnnualINR.toLocaleString('en-IN')}
                          </div>
                          <div className="text-slate-500">
                            Est. Living: ~₹{m.estimatedHostelLivingAnnualINR.toLocaleString('en-IN')}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">{renderLikelihoodText(m.likelihood)}</td>
                        <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                          {linkedUni ? (
                            <>
                              <button
                                type="button"
                                onClick={() => onInspectUniversity(linkedUni)}
                                className="px-2.5 py-1.5 text-xs font-semibold text-[#0F294A] border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
                              >
                                Profile
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleCompare(linkedUni.id)}
                                className={`px-2.5 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                                  inCompare
                                    ? 'bg-teal-50 border-teal-600 text-teal-800'
                                    : 'bg-white border-slate-300 text-slate-700'
                                }`}
                              >
                                {inCompare ? 'Compared' : '+ Compare'}
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={onBookCounselling}
                              className="px-2.5 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded-md hover:bg-teal-100 cursor-pointer"
                            >
                              Counselling Help
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* ==================== NEET-PG RESULTS ==================== */}
      {examTrack === 'pg' && pgResult && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs tabular-nums">
            <div className="p-4 bg-white border border-slate-200 rounded-xl">
              <div className="text-slate-500">PG Score / Est. Rank</div>
              <div className="font-mono font-bold text-[#0F294A] text-base mt-1">
                {pgResult.inputScore} / #{pgResult.estimatedRank.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="p-4 bg-white border border-slate-200 rounded-xl">
              <div className="text-slate-500">High-Chance Matches</div>
              <div className="font-mono font-bold text-teal-700 text-base mt-1">
                {pgResult.summary.highChanceCount}
              </div>
            </div>
            <div className="p-4 bg-white border border-slate-200 rounded-xl">
              <div className="text-slate-500">India Govt MD / MS</div>
              <div className="font-mono font-bold text-slate-900 text-base mt-1">
                {pgResult.summary.indiaGovtPgMatches}
              </div>
            </div>
            <div className="p-4 bg-white border border-slate-200 rounded-xl">
              <div className="text-slate-500">NBEMS DNB Options</div>
              <div className="font-mono font-bold text-slate-900 text-base mt-1">
                {pgResult.summary.dnbMatches}
              </div>
            </div>
            <div className="p-4 bg-white border border-slate-200 rounded-xl">
              <div className="text-slate-500">Deemed / Overseas PG</div>
              <div className="font-mono font-bold text-slate-900 text-base mt-1">
                {pgResult.summary.deemedAndOverseasMatches}
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-3 text-xs text-slate-700">
            <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-slate-900">{pgResult.qualifiedStatus}</div>
              <div className="text-slate-600 mt-0.5">{pgResult.disclaimer}</div>
            </div>
          </div>

          {pgResult.matches.length === 0 ? (
            <div className="p-10 text-center bg-white border border-slate-200 rounded-xl space-y-2">
              <p className="font-display font-semibold text-slate-900">
                No NEET-PG seat bands matched within the selected specialty, budget, and pathway filters.
              </p>
              <p className="text-xs text-slate-600">
                Try choosing &ldquo;All Specialties&rdquo;, &ldquo;All PG Pathways&rdquo;, or increasing the annual tuition ceiling.
              </p>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-xs tabular-nums min-w-[860px]">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Hospital / Institute &amp; Specialty</th>
                    <th className="py-3 px-4 font-semibold">PG Pathway &amp; Quota</th>
                    <th className="py-3 px-4 font-semibold">Historical Cutoff</th>
                    <th className="py-3 px-4 font-semibold">Tuition &amp; Stipend</th>
                    <th className="py-3 px-4 font-semibold">Allotment Likelihood</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pgResult.matches.map((m) => {
                    const linkedUni = m.linkedUniversityId
                      ? universities.find((u) => u.id === m.linkedUniversityId)
                      : undefined;
                    const inCompare = linkedUni ? compareIds.includes(linkedUni.id) : false;

                    return (
                      <tr key={m.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4">
                          <div className="font-display font-bold text-slate-900">{m.institutionName}</div>
                          <div className="text-teal-700 font-semibold mt-0.5">{m.specialty}</div>
                          <div className="text-slate-500 mt-0.5">
                            {m.location} · {m.regulatoryNote}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-700">
                          <div className="font-medium text-slate-900">{m.pathway}</div>
                          <div className="text-slate-500">{m.quotaLabel}</div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-700">
                          <div>Score: {m.closingScoreMin}–{m.closingScoreMax}</div>
                          <div className="text-slate-500">Rank &le; {m.closingRankMax.toLocaleString('en-IN')}</div>
                        </td>
                        <td className="py-3.5 px-4 font-mono">
                          <div className="font-semibold text-slate-900">
                            ₹{m.confirmedTuitionAnnualINR.toLocaleString('en-IN')} / yr
                          </div>
                          <div className="text-teal-700 text-[11px]">{m.estimatedLivingOrStipendNote}</div>
                        </td>
                        <td className="py-3.5 px-4">{renderLikelihoodText(m.likelihood)}</td>
                        <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                          {linkedUni ? (
                            <>
                              <button
                                type="button"
                                onClick={() => onInspectUniversity(linkedUni)}
                                className="px-2.5 py-1.5 text-xs font-semibold text-[#0F294A] border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
                              >
                                Profile
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleCompare(linkedUni.id)}
                                className={`px-2.5 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                                  inCompare
                                    ? 'bg-teal-50 border-teal-600 text-teal-800'
                                    : 'bg-white border-slate-300 text-slate-700'
                                }`}
                              >
                                {inCompare ? 'Compared' : '+ Compare'}
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={onBookCounselling}
                              className="px-2.5 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded-md hover:bg-teal-100 cursor-pointer"
                            >
                              PG Counselling
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* Save Prediction to CSC CRM */}
      {(examTrack === 'ug' ? result : pgResult) && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700">
              <Info className="w-4 h-4" />
              Personalized Round-1 to Stray Vacancy Strategy
            </div>
            <h2 className="font-display text-lg font-bold text-[#0F294A]">
              {examTrack === 'pg'
                ? 'Request NEET-PG Choice-Filling & DNB/MD Review'
                : 'Request Choice-Filling & Seat Allotment Review'}
            </h2>
            <p className="text-xs text-slate-600">
              {examTrack === 'pg'
                ? 'Send your predicted NEET-PG rank band and specialty preference to a CSC senior PG advisor for MCC AIQ 50%, NBEMS DNB, State PG, or German Facharzt residency planning.'
                : 'Send your predicted NEET-UG rank band to a CSC senior counsellor for official MCC AIQ 15%, State 85% Quota, and Deemed MBBS choice-filling order.'}
            </p>
          </div>

          <form onSubmit={handleRequestNeetCounselling} className="lg:col-span-7 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                required
                value={leadName}
                onChange={(e) => setLeadName(e.target.value)}
                placeholder={examTrack === 'pg' ? 'Doctor / Applicant Name' : 'Student Name'}
                className="px-3 py-2 text-xs bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-lg"
              />
              <input
                type="tel"
                required
                value={leadMobile}
                onChange={(e) => setLeadMobile(e.target.value)}
                placeholder="Mobile (+91)"
                className="px-3 py-2 text-xs bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-lg"
              />
              <input
                type="email"
                required
                value={leadEmail}
                onChange={(e) => setLeadEmail(e.target.value)}
                placeholder="Email Address"
                className="px-3 py-2 text-xs bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-lg"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0F294A] rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                {examTrack === 'pg'
                  ? 'Submit NEET-PG Prediction for Counselling'
                  : 'Submit NEET Prediction for Counselling'}
              </button>
              <button
                type="button"
                onClick={onBookCounselling}
                className="px-4 py-2 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 cursor-pointer"
              >
                Book Live IST Slot
              </button>
              {leadSent && (
                <span className="inline-flex items-center gap-1 text-xs text-teal-700 font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  Logged in CSC CRM!
                </span>
              )}
            </div>
          </form>
        </div>
      )}
        </>
      )}
    </section>
  );
}
