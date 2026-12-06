import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ArrowUpRight, Calendar, CheckCircle2, FileSpreadsheet, Globe2, GraduationCap, MessageSquare, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { useFirebase } from '../contexts/FirebaseContext';
import {
  OperationType,
  db,
  handleFirestoreError,
  sanitizeEmail,
  sanitizeFirestoreId,
  sanitizeMobile,
  truncateText,
} from '../lib/firebase';
import type {
  CountryCategory,
  FeeSyncStatusResponse,
  KnowledgeArticle,
  University,
  Webinar,
} from '../types/csc';

interface HomeSectionsProps {
  countries: CountryCategory[];
  universities: University[];
  webinars: Webinar[];
  articles: KnowledgeArticle[];
  feeSyncStatus: FeeSyncStatusResponse | null;
  syncingFees: boolean;
  onSyncFees: (country?: CountryCategory | 'All') => Promise<void>;
  onSelectCountry: (country: CountryCategory) => void;
  onInspectUniversity: (uni: University) => void;
  onToggleCompare: (uniId: string) => void;
  compareIds: string[];
  onOpenKnowledge: (article?: KnowledgeArticle) => void;
  onWebinarRegistered: (updated: Webinar) => void;
  onOpenGoogleSheets: () => void;
}

export function HomeSections({
  countries,
  universities,
  webinars,
  articles,
  feeSyncStatus,
  syncingFees,
  onSyncFees,
  onSelectCountry,
  onInspectUniversity,
  onToggleCompare,
  compareIds,
  onOpenKnowledge,
  onWebinarRegistered,
  onOpenGoogleSheets,
}: HomeSectionsProps) {
  const [regWebinarId, setRegWebinarId] = useState<string | null>(null);
  const [webName, setWebName] = useState('');
  const [webEmail, setWebEmail] = useState('');
  const [webMobile, setWebMobile] = useState('');
  const [webStatus, setWebStatus] = useState<string | null>(null);

  const { firebaseUser } = useFirebase();
  const [leadName, setLeadName] = useState('');
  const [leadMobile, setLeadMobile] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadCountry, setLeadCountry] = useState<CountryCategory | 'Undecided'>('Russia');
  const [leadWhatsapp, setLeadWhatsapp] = useState(true);
  const [leadResult, setLeadResult] = useState<string | null>(null);
  const [submittingLead, setSubmittingLead] = useState(false);

  const featured = universities.filter((u) => u.featured).slice(0, 4);

  const handleWebinarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regWebinarId) return;
    setWebStatus(null);
    const res = await fetch(`/api/webinars/${regWebinarId}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: webName,
        email: webEmail,
        mobile: webMobile,
        whatsappOptIn: true,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setWebStatus(data.error || 'Registration failed.');
      return;
    }
    onWebinarRegistered(data.webinar);
    setWebStatus('Seat confirmed! Calendar invite & joining link sent to your email.');
    setWebName('');
    setWebEmail('');
    setWebMobile('');
  };

  const WHATSAPP_NUMBER_INTL = '918800404032';
  const WHATSAPP_DISPLAY = '+91 8800404032';

  const whatsappUrl = (() => {
    const details = [
      leadName.trim() ? `Name: ${leadName.trim()}` : null,
      leadMobile.trim() ? `Mobile: ${leadMobile.trim()}` : null,
      leadEmail.trim() ? `Email: ${leadEmail.trim()}` : null,
      `Preferred Country: ${leadCountry}`,
    ]
      .filter(Boolean)
      .join('\n');
    const text = `Hello CSC GlobalPath Admissions Desk, I would like counselling & fee breakdown.\n${details}`;
    return `https://wa.me/${WHATSAPP_NUMBER_INTL}?text=${encodeURIComponent(text)}`;
  })();

  const handleLeadSubmit = async (
    e?: React.FormEvent,
    isWhatsapp = false,
    skipPreventDefault = false
  ) => {
    if (e && !skipPreventDefault) e.preventDefault();
    setSubmittingLead(true);
    setLeadResult(null);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: leadName,
          mobile: leadMobile,
          email: leadEmail,
          preferredCountry: leadCountry,
          source: isWhatsapp ? 'WhatsApp Enquiry' : 'Website Hero',
          whatsappOptIn: leadWhatsapp || isWhatsapp,
          notes: isWhatsapp
            ? `Connected via WhatsApp Desk (${WHATSAPP_DISPLAY}).`
            : 'Homepage enquiry form.',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLeadResult(data.error || 'Could not submit enquiry.');
      } else {
        if (firebaseUser?.emailVerified) {
          const leadId = sanitizeFirestoreId(data.lead?.id || `lead-${Date.now()}`, 'lead');
          const ownerUid = sanitizeFirestoreId(firebaseUser.uid, 'usr');
          try {
            await setDoc(doc(db, 'leads', leadId), {
              id: leadId,
              ownerId: ownerUid,
              name: truncateText(leadName, 120, 'Student Enquiry'),
              mobile: sanitizeMobile(leadMobile),
              email: sanitizeEmail(leadEmail),
              preferredCountry: truncateText(leadCountry, 64, 'Undecided'),
              source: isWhatsapp ? 'WhatsApp Enquiry' : 'Website Hero',
              whatsappOptIn: Boolean(leadWhatsapp || isWhatsapp),
              status: 'New',
              notes: truncateText(
                isWhatsapp
                  ? `Connected via WhatsApp Desk (${WHATSAPP_DISPLAY}).`
                  : 'Homepage enquiry form.',
                1000
              ),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } catch (fsErr) {
            try {
              handleFirestoreError(fsErr, OperationType.CREATE, `leads/${leadId}`);
            } catch {
              // Logged cleanly by handleFirestoreError without interrupting form confirmation
            }
          }
        }
        setLeadResult(
          isWhatsapp
            ? `WhatsApp enquiry logged in CSC CRM & connected to WhatsApp Desk (${WHATSAPP_DISPLAY}).`
            : 'Enquiry registered in CSC CRM & queued for the unified Google Leads Sheet. Your assigned counsellor will reach out within 2 business hours.'
        );
        setLeadName('');
        setLeadMobile('');
        setLeadEmail('');
      }
    } finally {
      setSubmittingLead(false);
    }
  };

  const handleWhatsappClick = () => {
    if (leadName.trim() && leadMobile.trim() && leadEmail.trim()) {
      void handleLeadSubmit(undefined, true, true);
    } else {
      setLeadResult(`Connecting you to WhatsApp Desk (${WHATSAPP_DISPLAY}).`);
    }
  };

  return (
    <div className="space-y-16 py-12">
      {/* 01. Popular Destinations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-medium text-teal-700">
              01. Global Coverage <span aria-hidden="true">·</span> Automated Fee Sync Every {feeSyncStatus?.config.intervalHours || 6}h
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] mt-1">
              Popular Study Destinations
            </h2>
          </div>
          <div className="flex flex-col sm:items-end gap-2">
            <p className="text-sm text-slate-600 max-w-md sm:text-right">
              Select a destination country to inspect regulatory recognition status, auto-updated tuition in INR, and official university fee links.
            </p>
            <div className="flex items-center gap-3 text-xs text-slate-500 tabular-nums">
              <span>
                Last FX Fee Sync:{' '}
                <strong className="font-mono text-slate-700">
                  {feeSyncStatus?.config.lastRunAt
                    ? new Date(feeSyncStatus.config.lastRunAt).toLocaleDateString('en-IN')
                    : 'Scheduled'}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                disabled={syncingFees}
                onClick={() => onSyncFees('All')}
                className="inline-flex items-center gap-1.5 font-semibold text-teal-700 hover:underline disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncingFees ? 'animate-spin' : ''}`} />
                {syncingFees ? 'Syncing Fees...' : 'Sync All Fees'}
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {countries.map((country) => {
            const countryUnis = universities.filter((u) => u.country === country);
            const count = countryUnis.length;
            const paidFees = countryUnis
              .map((u) => u.tuitionFeeAnnualINR)
              .filter((f) => f > 0);
            const minFeeINR = paidFees.length ? Math.min(...paidFees) : 0;
            return (
              <button
                key={country}
                type="button"
                onClick={() => onSelectCountry(country)}
                className="group text-left p-4 bg-white border border-slate-200 rounded-xl hover:border-teal-600 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <Globe2 className="w-4 h-4 text-teal-700" />
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-teal-700 transition-colors" />
                </div>
                <div className="font-display font-semibold text-slate-900 mt-3">{country}</div>
                <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {count} Verified {count === 1 ? 'University' : 'Universities'}
                </div>
                {minFeeINR > 0 && (
                  <div className="text-[11px] text-teal-700 font-medium mt-1 tabular-nums">
                    From ₹{(minFeeINR / 100000).toFixed(2)}L / yr
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* 02. Featured Universities */}
      <section className="bg-white border-y border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-medium text-teal-700">02. Verified Institutions</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] mt-1">
                Featured International Universities
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              All recognition entries display official authority sources &amp; last verification dates.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((uni) => {
              const inCompare = compareIds.includes(uni.id);
              return (
                <div
                  key={uni.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] bg-slate-100 relative overflow-hidden">
                      {uni.imageUrl ? (
                        <img
                          src={uni.imageUrl}
                          alt={uni.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#0F294A] to-teal-800 p-5 flex flex-col justify-between text-white">
                          <GraduationCap className="w-7 h-7 text-teal-300" />
                          <div>
                            <div className="text-xs text-teal-200">{uni.country}</div>
                            <div className="font-display font-semibold text-sm mt-0.5">{uni.city}</div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="p-5 space-y-2.5">
                      <div className="text-xs text-slate-500">
                        {uni.country} <span aria-hidden="true">·</span> {uni.city}
                        {uni.establishedYear ? (
                          <>
                            {' '}<span aria-hidden="true">·</span> Est. {uni.establishedYear}
                          </>
                        ) : null}
                      </div>
                      <h3 className="font-display font-bold text-base text-slate-900 leading-snug">
                        {uni.name}
                      </h3>
                      <div className="text-xs text-slate-600">
                        {uni.mediumOfInstruction}
                      </div>
                      <div className="pt-2 border-t border-slate-100 text-xs space-y-1 tabular-nums">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Confirmed Tuition</span>
                          <span className="font-semibold text-slate-900">
                            ₹{(uni.tuitionFeeAnnualINR / 100000).toFixed(2)}L / yr
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Last Verified</span>
                          <span className="text-teal-700 font-medium">{uni.lastVerifiedDate}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 pb-5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onInspectUniversity(uni)}
                      className="flex-1 py-2 px-3 text-xs font-semibold text-white bg-[#0F294A] rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      View Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleCompare(uni.id)}
                      className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                        inCompare
                          ? 'bg-teal-50 border-teal-600 text-teal-800'
                          : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {inCompare ? 'Added' : 'Compare'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 03. Student Success Stories & Parent Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-medium text-teal-700">03. Verified Families &amp; Outcomes</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] mt-1">
            Student Success Stories &amp; Parent Perspectives
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <article className="p-6 bg-white border border-slate-200 rounded-xl space-y-4">
            <div className="text-xs text-slate-500">
              Student Outcome <span aria-hidden="true">·</span> Kazan State Medical University
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              &ldquo;Before CSC GlobalPath, our family received conflicting fee quotes from three local agencies. G. Prasad’s team separated confirmed university tuition from hostel budgets and completed my apostille &amp; invitation within 21 days.&rdquo;
            </p>
            <div className="pt-3 border-t border-slate-100">
              <div className="font-display font-semibold text-sm text-slate-900">Rohan Deshmukh</div>
              <div className="text-xs text-slate-500">MBBS Batch 2026 · Pune, Maharashtra</div>
            </div>
          </article>

          <article className="p-6 bg-white border border-slate-200 rounded-xl space-y-4">
            <div className="text-xs text-slate-500">
              Parent Testimonial <span aria-hidden="true">·</span> BVP- Pune
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              &ldquo;The Parent Dashboard gave us real-time visibility into every application milestone and fee receipt once our daughter granted consent. That level of accountability is rare in overseas education.&rdquo;
            </p>
            <div className="pt-3 border-t border-slate-100">
              <div className="font-display font-semibold text-sm text-slate-900">Panduran</div>
              <div className="text-xs text-slate-500">Parents of Meera Krishnan · Kochi, Kerala</div>
            </div>
          </article>

          <article className="p-6 bg-white border border-slate-200 rounded-xl space-y-4">
            <div className="text-xs text-slate-500">
              Student Outcome <span aria-hidden="true">·</span> Heidelberg University, Germany
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              &ldquo;CSC’s EU desk mapped my APS verification, TestAS window, and Baden-Württemberg tuition structure 8 months ahead of deadline, saving our family over ₹18 Lakhs compared to private routes.&rdquo;
            </p>
            <div className="pt-3 border-t border-slate-100">
              <div className="font-display font-semibold text-sm text-slate-900">Aarav Chatterjee</div>
              <div className="text-xs text-slate-500">Biomedical Sciences · Kolkata, West Bengal</div>
            </div>
          </article>
        </div>
      </section>

      {/* 04. Upcoming Webinars & Career Guidance Knowledge Centre */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 space-y-4">
          <div>
            <p className="text-xs font-medium text-teal-700">04. Live Expert Sessions (IST)</p>
            <h2 className="font-display text-2xl font-bold text-[#0F294A] mt-1">
              Upcoming Admissions Webinars
            </h2>
          </div>

          <div className="space-y-3">
            {webinars.map((w) => (
              <div
                key={w.id}
                className="p-5 bg-white border border-slate-200 rounded-xl space-y-3"
              >
                <div className="flex items-center justify-between gap-3 text-xs text-slate-500 tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-teal-700" />
                    {w.dateIST} · {w.timeIST}
                  </span>
                  <span>{w.seatsRemaining} seats remaining</span>
                </div>
                <h3 className="font-display font-semibold text-base text-slate-900">
                  {w.title}
                </h3>
                <div className="text-xs text-slate-600">
                  Speaker: {w.speaker} <span aria-hidden="true">·</span> {w.topic}
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setRegWebinarId(w.id);
                      setWebStatus(null);
                    }}
                    className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors cursor-pointer"
                  >
                    Register Free Seat
                  </button>
                </div>

                {regWebinarId === w.id && (
                  <form onSubmit={handleWebinarSubmit} className="pt-3 border-t border-slate-100 space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        required
                        value={webName}
                        onChange={(e) => setWebName(e.target.value)}
                        placeholder="Student / Parent Name"
                        className="px-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg"
                      />
                      <input
                        type="email"
                        required
                        value={webEmail}
                        onChange={(e) => setWebEmail(e.target.value)}
                        placeholder="Email Address"
                        className="px-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg"
                      />
                      <input
                        type="tel"
                        required
                        value={webMobile}
                        onChange={(e) => setWebMobile(e.target.value)}
                        placeholder="Mobile (+91)"
                        className="px-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="submit"
                        className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0F294A] rounded-lg cursor-pointer"
                      >
                        Confirm Registration
                      </button>
                      <button
                        type="button"
                        onClick={() => setRegWebinarId(null)}
                        className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                    {webStatus && <p className="text-xs text-teal-700 font-medium">{webStatus}</p>}
                  </form>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Career Guidance & Knowledge Centre */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-medium text-teal-700">05. Career Guidance</p>
              <h2 className="font-display text-2xl font-bold text-[#0F294A] mt-1">
                Knowledge Centre &amp; SEO Guides
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenKnowledge()}
              className="text-xs font-semibold text-teal-700 hover:underline cursor-pointer"
            >
              Read All Guides
            </button>
          </div>

          <div className="space-y-3">
            {articles.map((art) => (
              <div
                key={art.id}
                className="p-5 bg-white border border-slate-200 rounded-xl space-y-2"
              >
                <div className="text-xs text-slate-500">
                  {art.category} <span aria-hidden="true">·</span> {art.publishedDate} <span aria-hidden="true">·</span> {art.readTime}
                </div>
                <h3 className="font-display font-semibold text-base text-slate-900">
                  {art.title}
                </h3>
                <p className="text-sm text-slate-600 line-clamp-2">{art.summary}</p>
                <button
                  type="button"
                  onClick={() => onOpenKnowledge(art)}
                  className="text-xs font-semibold text-[#0F294A] hover:text-teal-700 inline-flex items-center gap-1 cursor-pointer"
                >
                  Read Briefing
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 06. Direct Enquiry & WhatsApp Counselling Integration */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0F294A] text-white rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-medium text-teal-300">
              Candidates Screening Cell (CU) · Direct Admissions Desk
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
              Request Free Counselling or WhatsApp Fee Breakdown
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Every enquiry flows into one unified CSC CRM &amp; Google Leads Sheet linked with candidatesscreeningcell@gmail.com and connects you with an approved regional counsellor—zero spam, zero unverified promises.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={onOpenGoogleSheets}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-teal-200 bg-white/10 hover:bg-white/15 border border-white/15 rounded-lg transition-colors cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-teal-300" />
                <span>Connect &amp; Enroll Leads in Google Sheet</span>
              </button>
            </div>
          </div>

          <form onSubmit={(e) => handleLeadSubmit(e, false)} className="lg:col-span-7 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={leadName}
                onChange={(e) => setLeadName(e.target.value)}
                placeholder="Student Full Name"
                className="px-3.5 py-2.5 text-sm bg-white text-slate-900 placeholder:text-slate-400 rounded-lg focus:outline-none"
              />
              <input
                type="tel"
                required
                value={leadMobile}
                onChange={(e) => setLeadMobile(e.target.value)}
                placeholder="Mobile / WhatsApp Number (+91)"
                className="px-3.5 py-2.5 text-sm bg-white text-slate-900 placeholder:text-slate-400 rounded-lg focus:outline-none"
              />
              <input
                type="email"
                required
                value={leadEmail}
                onChange={(e) => setLeadEmail(e.target.value)}
                placeholder="Email Address"
                className="px-3.5 py-2.5 text-sm bg-white text-slate-900 placeholder:text-slate-400 rounded-lg focus:outline-none"
              />
              <select
                value={leadCountry}
                onChange={(e) => setLeadCountry(e.target.value as CountryCategory | 'Undecided')}
                className="px-3.5 py-2.5 text-sm bg-white text-slate-900 rounded-lg focus:outline-none"
              >
                <option value="Undecided">Preferred Country (Undecided)</option>
                {countries.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={leadWhatsapp}
                onChange={(e) => setLeadWhatsapp(e.target.checked)}
                className="rounded border-slate-400"
              />
              I consent to receive university fee PDFs and appointment alerts via WhatsApp &amp; Email.
            </label>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={submittingLead}
                className="px-5 py-2.5 text-sm font-semibold text-[#0F294A] bg-white rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                {submittingLead ? 'Submitting...' : 'Submit Callback Request'}
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleWhatsappClick}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-teal-600 rounded-lg hover:bg-teal-500 transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                Connect on WhatsApp Desk ({WHATSAPP_DISPLAY})
              </a>
            </div>

            {leadResult && (
              <div className="flex items-start gap-2 text-xs text-teal-200 pt-1">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{leadResult}</span>
              </div>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
