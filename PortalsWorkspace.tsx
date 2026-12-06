import {
  CheckCircle2,
  Download,
  FileText,
  LogOut,
  Printer,
  Send,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type {
  ApplicationStage,
  Appointment,
  AuditLogEntry,
  CommissionRecord,
  Counsellor,
  CountryCategory,
  FeeSyncStatusResponse,
  LeadRecord,
  StudentApplication,
  University,
  UserProfile,
  VisaMilestone,
} from '../types/csc';
import { AdminFeeSyncPanel } from './AdminFeeSyncPanel';
import { FirebaseCloudPanel } from './FirebaseCloudPanel';
import { GoogleSheetsLeadsPanel } from './GoogleSheetsLeadsPanel';

interface PortalsWorkspaceProps {
  token: string;
  currentUser: UserProfile;
  universities: University[];
  countries: CountryCategory[];
  feeSyncStatus: FeeSyncStatusResponse | null;
  syncingFees: boolean;
  onSyncFees: (country?: CountryCategory | 'All') => Promise<void>;
  onFeeDataRefreshed: (universities: University[], status: FeeSyncStatusResponse) => void;
  onLogout: () => void;
  onUserUpdated: (user: UserProfile) => void;
  onSwitchAccount: () => void;
}

const APPLICATION_STAGES: ApplicationStage[] = [
  'New Enquiry',
  'Counselling',
  'University Shortlist',
  'Application Submitted',
  'University Review',
  'Offer Received',
  'Student Decision',
  'Admission Confirmation',
];

const VISA_MILESTONES: VisaMilestone[] = [
  'Not Started',
  'Invitation Letter Issued',
  'Apostille & Translation',
  'Embassy Visa Filed',
  'Visa Stamped & Travel Ready',
];

export function PortalsWorkspace({
  token,
  currentUser,
  universities,
  countries,
  feeSyncStatus,
  syncingFees,
  onSyncFees,
  onFeeDataRefreshed,
  onLogout,
  onUserUpdated,
  onSwitchAccount,
}: PortalsWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [consentBlocked, setConsentBlocked] = useState(false);

  // Student / Parent data
  const [studentProfile, setStudentProfile] = useState<UserProfile | null>(null);
  const [applications, setApplications] = useState<StudentApplication[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [shortlistedUnis, setShortlistedUnis] = useState<University[]>([]);

  // Agent data
  const [agentLeads, setAgentLeads] = useState<LeadRecord[]>([]);
  const [commissions, setCommissions] = useState<CommissionRecord[]>([]);
  const [announcements, setAnnouncements] = useState<{ id: string; date: string; title: string; body: string }[]>([]);

  // Admin CRM data
  const [adminLeads, setAdminLeads] = useState<LeadRecord[]>([]);
  const [adminAgents, setAdminAgents] = useState<UserProfile[]>([]);
  const [adminCounsellors, setAdminCounsellors] = useState<Counsellor[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  // CEO data
  const [ceoData, setCeoData] = useState<{
    kpis: Record<string, number>;
    countryWiseLeads: { country: string; count: number }[];
    universityWiseApplications: { university: string; count: number }[];
    counsellorPerformance: { name: string; type: string; appointments: number; applications: number }[];
    commissions: CommissionRecord[];
  } | null>(null);

  // Interactive form states
  const [docTitle, setDocTitle] = useState('Class 12 Marksheet');
  const [docCategory, setDocCategory] = useState<'Academic' | 'Identity' | 'NEET' | 'Financial' | 'Medical'>('Academic');
  const [docFileName, setDocFileName] = useState('');
  const [noteInput, setNoteInput] = useState<Record<string, string>>({});
  const [applyUniId, setApplyUniId] = useState(universities[0]?.id || '');
  const [rescheduleTarget, setRescheduleTarget] = useState<{ id: string; date: string; slotIST: string } | null>(null);

  // Agent new lead form
  const [newLeadName, setNewLeadName] = useState('');
  const [newLeadMobile, setNewLeadMobile] = useState('');
  const [newLeadEmail, setNewLeadEmail] = useState('');
  const [newLeadCountry, setNewLeadCountry] = useState<CountryCategory>('Russia');

  const authHeaders = useCallback(
    () => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    }),
    [token]
  );

  const loadPortalData = useCallback(async () => {
    setLoading(true);
    setError(null);
    setConsentBlocked(false);
    try {
      if (currentUser.role === 'student' || currentUser.role === 'parent') {
        const res = await fetch('/api/portal/student', { headers: authHeaders() });
        const data = await res.json();
        if (!res.ok) {
          if (data.consentRequired) setConsentBlocked(true);
          setError(data.error || 'Could not load portal.');
          return;
        }
        setStudentProfile(data.student);
        setApplications(data.applications || []);
        setAppointments(data.appointments || []);
        setShortlistedUnis(data.shortlistedUniversities || []);
      } else if (currentUser.role === 'agent') {
        const res = await fetch('/api/portal/agent', { headers: authHeaders() });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Could not load agent portal.');
          return;
        }
        setAgentLeads(data.leads || []);
        setApplications(data.applications || []);
        setCommissions(data.commissions || []);
        setAppointments(data.appointments || []);
        setAnnouncements(data.announcements || []);
      } else if (currentUser.role === 'admin' || currentUser.role === 'ceo') {
        const [adminRes, ceoRes] = await Promise.all([
          fetch('/api/portal/admin', { headers: authHeaders() }),
          fetch('/api/portal/ceo', { headers: authHeaders() }),
        ]);
        const adminJson = await adminRes.json();
        const ceoJson = await ceoRes.json();
        if (!adminRes.ok) {
          setError(adminJson.error || 'Access denied.');
          return;
        }
        setAdminLeads(adminJson.leads || []);
        setApplications(adminJson.applications || []);
        setAppointments(adminJson.appointments || []);
        setAdminAgents(adminJson.agents || []);
        setAdminCounsellors(adminJson.counsellors || []);
        setCommissions(adminJson.commissions || []);
        setAuditLogs(adminJson.auditLogs || []);
        if (ceoRes.ok) setCeoData(ceoJson);
      }
    } finally {
      setLoading(false);
    }
  }, [currentUser.role, authHeaders]);

  useEffect(() => {
    setActiveTab('overview');
    loadPortalData();
  }, [loadPortalData]);

  const handleToggleParentConsent = async () => {
    if (!studentProfile) return;
    const nextVal = !studentProfile.parentConsentGranted;
    const res = await fetch('/api/student/profile', {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ parentConsentGranted: nextVal }),
    });
    const data = await res.json();
    if (res.ok) {
      setStudentProfile(data.user);
      onUserUpdated(data.user);
    }
  };

  const handleCreateApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyUniId) return;
    const res = await fetch('/api/applications', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ universityId: applyUniId }),
    });
    if (res.ok) loadPortalData();
  };

  const handleUploadDocument = async (appId: string, e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/applications/${appId}/documents`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        name: docTitle,
        category: docCategory,
        fileName: docFileName || `${docTitle.toLowerCase().replace(/\s+/g, '_')}.pdf`,
      }),
    });
    if (res.ok) {
      setDocFileName('');
      loadPortalData();
    }
  };

  const handleSendNote = async (appId: string) => {
    const msg = noteInput[appId]?.trim();
    if (!msg) return;
    const res = await fetch(`/api/applications/${appId}/notes`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ message: msg }),
    });
    if (res.ok) {
      setNoteInput((prev) => ({ ...prev, [appId]: '' }));
      loadPortalData();
    }
  };

  const handleAppointmentAction = async (id: string, action: 'cancel' | 'reschedule', date?: string, slotIST?: string) => {
    const res = await fetch(`/api/appointments/${id}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ action, date, slotIST }),
    });
    if (res.ok) {
      setRescheduleTarget(null);
      loadPortalData();
    } else {
      const data = await res.json();
      setError(data.error || 'Could not update appointment.');
    }
  };

  const handleDownloadReceipt = (app: StudentApplication) => {
    const receiptText = [
      'CANDIDATES SCREENING CELL (CU) — CSC GLOBALPATH',
      'Last 25 Years Trusted Brand – G. Prasad',
      '--------------------------------------------------',
      `Receipt Number: ${app.receiptNumber}`,
      `Student Name:   ${app.studentName}`,
      `CSC Student ID: ${app.cscStudentId}`,
      `University:     ${app.universityName} (${app.country})`,
      `Course:         ${app.course}`,
      `Intake:         ${app.intake}`,
      `Current Stage:  ${app.stage}`,
      `Amount Paid:    INR ${app.feePaidINR.toLocaleString('en-IN')}`,
      `Issued Date:    ${app.updatedAt.slice(0, 10)}`,
      '--------------------------------------------------',
      'Note: CSC provides education counselling & admission coordination.',
      'Final admission & visa decisions rest with university & embassy authorities.',
    ].join('\n');
    const blob = new Blob([receiptText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${app.receiptNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAgentSubmitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/portal/agent/leads', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        name: newLeadName,
        mobile: newLeadMobile,
        email: newLeadEmail,
        preferredCountry: newLeadCountry,
      }),
    });
    if (res.ok) {
      setNewLeadName('');
      setNewLeadMobile('');
      setNewLeadEmail('');
      loadPortalData();
    } else {
      const data = await res.json();
      setError(data.error || 'Could not submit lead.');
    }
  };

  const handleExportCEOExcelCSV = () => {
    if (!ceoData) return;
    const rows = [
      ['Metric', 'Value'],
      ['Total Enquiries', String(ceoData.kpis.totalEnquiries)],
      ['New Leads', String(ceoData.kpis.newLeads)],
      ['Counselling Completed', String(ceoData.kpis.counsellingCompleted)],
      ['Appointments Booked', String(ceoData.kpis.appointmentsBooked)],
      ['Applications Submitted', String(ceoData.kpis.applicationsSubmitted)],
      ['Admissions Confirmed / Offers', String(ceoData.kpis.admissionsConfirmed)],
      ['Total Revenue (INR)', String(ceoData.kpis.revenueINR)],
      ['Commission Payable (INR)', String(ceoData.kpis.commissionPayableINR)],
      ['Conversion Ratio (%)', `${ceoData.kpis.conversionRatio}%`],
      [],
      ['Country', 'Lead Count'],
      ...ceoData.countryWiseLeads.map((c) => [c.country, String(c.count)]),
      [],
      ['Counsellor / Associate', 'Appointments', 'Applications'],
      ...ceoData.counsellorPerformance.map((p) => [p.name, String(p.appointments), String(p.applications)]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CSC_GlobalPath_Executive_Report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const navTabs =
    currentUser.role === 'student'
      ? [
          { id: 'overview', label: 'Profile & Shortlist' },
          { id: 'applications', label: 'Applications & Docs' },
          { id: 'appointments', label: 'Appointments' },
        ]
      : currentUser.role === 'parent'
      ? [
          { id: 'overview', label: 'Student Progress & Fees' },
          { id: 'appointments', label: 'Dates & Appointments' },
        ]
      : currentUser.role === 'agent'
      ? [
          { id: 'overview', label: 'Leads & Student Tracking' },
          { id: 'commissions', label: 'Commissions & Statements' },
          { id: 'training', label: 'Training & Circulars' },
        ]
      : [
          { id: 'overview', label: currentUser.role === 'ceo' ? 'CEO Executive Dashboard' : 'Admin CRM Pipeline' },
          { id: 'firebase-cloud', label: 'Firebase Cloud DB' },
          { id: 'google-sheets', label: 'Google Sheets Leads' },
          { id: 'applications', label: 'Applications & Docs' },
          { id: 'agents', label: 'Agents & Commissions' },
          { id: 'fee-sync', label: 'Auto Fee Sync' },
          { id: 'ceo', label: 'CEO Analytics & Export' },
        ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[640px]">
        {/* Workspace Sidebar (260px rail) */}
        <aside className="lg:col-span-3 bg-slate-50 border-b lg:border-b-0 lg:border-r border-slate-200 p-5 flex flex-col justify-between space-y-6 no-print">
          <div className="space-y-5">
            <div className="pb-4 border-b border-slate-200">
              <div className="text-xs font-medium text-teal-700 uppercase tracking-wider">
                {currentUser.role} Portal
              </div>
              <div className="font-display font-bold text-[#0F294A] text-base mt-1">
                {currentUser.fullName}
              </div>
              <div className="font-mono text-xs text-slate-500 mt-0.5 tabular-nums">
                {currentUser.cscStudentId || currentUser.agentCode || currentUser.email}
              </div>
            </div>

            <nav className="space-y-1">
              {navTabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`w-full text-left px-3.5 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    activeTab === t.id
                      ? 'bg-[#0F294A] text-white'
                      : 'text-slate-700 hover:bg-slate-200/70 hover:text-[#0F294A]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-2">
            <button
              type="button"
              onClick={onSwitchAccount}
              className="w-full py-2 px-3 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer"
            >
              Switch Role / Account
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main Viewport */}
        <div className="lg:col-span-9 p-6 sm:p-8 space-y-6 overflow-x-auto">
          {loading ? (
            <div className="space-y-3">
              <div className="h-7 w-64 bg-slate-100 rounded animate-pulse" />
              <div className="h-32 w-full bg-slate-100 rounded-xl animate-pulse" />
            </div>
          ) : consentBlocked ? (
            <div className="p-6 bg-amber-50 border border-amber-200 rounded-xl space-y-3">
              <div className="flex items-center gap-2 font-display font-bold text-amber-900">
                <ShieldAlert className="w-5 h-5" />
                Student Consent Required for Parent Access
              </div>
              <p className="text-sm text-amber-800">{error}</p>
            </div>
          ) : error ? (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800">
              {error}
            </div>
          ) : (
            <>
              {/* ==================== STUDENT & PARENT OVERVIEW ==================== */}
              {(currentUser.role === 'student' || currentUser.role === 'parent') && activeTab === 'overview' && studentProfile && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#0F294A]">
                        {currentUser.role === 'parent'
                          ? `Parent Oversight: ${studentProfile.fullName}`
                          : 'Student Academic Profile & Shortlist'}
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        CSC ID: {studentProfile.cscStudentId} · Target: {studentProfile.preferredCountry} · {studentProfile.preferredIntake}
                      </p>
                    </div>

                    {currentUser.role === 'student' && (
                      <button
                        type="button"
                        onClick={handleToggleParentConsent}
                        className={`px-3.5 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                          studentProfile.parentConsentGranted
                            ? 'bg-teal-50 border-teal-200 text-teal-800'
                            : 'bg-slate-100 border-slate-300 text-slate-700'
                        }`}
                      >
                        Parent Data Sharing: {studentProfile.parentConsentGranted ? 'Granted' : 'Revoked'}
                      </button>
                    )}
                  </div>

                  {/* Academic Summary Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums">
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                      <div className="text-slate-500">NEET Score</div>
                      <div className="font-mono font-bold text-[#0F294A] text-base mt-0.5">
                        {studentProfile.neetScore || '—'} ({studentProfile.neetYear || '2026'})
                      </div>
                    </div>
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                      <div className="text-slate-500">Class 12 Marks</div>
                      <div className="font-mono font-bold text-[#0F294A] text-base mt-0.5">
                        {studentProfile.class12Marks || '—'}
                      </div>
                    </div>
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                      <div className="text-slate-500">Annual Budget</div>
                      <div className="font-mono font-bold text-[#0F294A] text-base mt-0.5">
                        ₹{((studentProfile.annualBudgetINR || 500000) / 100000).toFixed(1)}L / yr
                      </div>
                    </div>
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                      <div className="text-slate-500">Active Applications</div>
                      <div className="font-mono font-bold text-teal-700 text-base mt-0.5">
                        {applications.length}
                      </div>
                    </div>
                  </div>

                  {/* Shortlisted Universities */}
                  <div className="space-y-3">
                    <h3 className="font-display font-semibold text-sm text-[#0F294A]">
                      University Shortlist &amp; Fee Transparency
                    </h3>
                    {shortlistedUnis.length === 0 ? (
                      <p className="text-xs text-slate-500">No universities shortlisted yet. Use the University Directory to save colleges.</p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {shortlistedUnis.map((u) => (
                          <div key={u.id} className="p-4 bg-white border border-slate-200 rounded-xl text-xs space-y-1.5 tabular-nums">
                            <div className="font-display font-bold text-sm text-[#0F294A]">{u.name}</div>
                            <div className="text-slate-500">{u.city}, {u.country} · Deadline {u.applicationDeadline}</div>
                            <div className="flex justify-between pt-1">
                              <span className="text-slate-500">Confirmed Tuition:</span>
                              <span className="font-semibold text-[#0F294A]">₹{(u.tuitionFeeAnnualINR / 100000).toFixed(2)}L/yr</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-500">Est. Hostel + Living:</span>
                              <span className="text-slate-700">~₹{((u.hostelFeeAnnualINR + u.estimatedLivingAnnualINR) / 100000).toFixed(2)}L/yr</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Parent View also shows Applications Progress directly */}
                  {currentUser.role === 'parent' && applications.length > 0 && (
                    <div className="space-y-3 pt-2">
                      <h3 className="font-display font-semibold text-sm text-[#0F294A]">
                        Live Application Progress
                      </h3>
                      {applications.map((app) => (
                        <div key={app.id} className="p-4 bg-white border border-slate-200 rounded-xl space-y-2 text-xs">
                          <div className="flex flex-wrap justify-between gap-2">
                            <span className="font-display font-bold text-sm text-[#0F294A]">{app.universityName}</span>
                            <span className="font-semibold text-teal-700">Stage: {app.stage}</span>
                          </div>
                          <div className="text-slate-700">
                            Visa Coordination: {app.visaMilestone} · Counsellor: {app.assignedCounsellorName}
                          </div>
                          <div className="text-slate-500">
                            Pending: {app.pendingRequirements.join(' · ') || 'None'}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ==================== STUDENT APPLICATIONS & DOCUMENTS ==================== */}
              {currentUser.role === 'student' && activeTab === 'applications' && (
                <div className="space-y-6">
                  <form onSubmit={handleCreateApplication} className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row gap-3 items-end">
                    <div className="flex-1 w-full">
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Submit New University Application
                      </label>
                      <select
                        value={applyUniId}
                        onChange={(e) => setApplyUniId(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg"
                      >
                        {universities.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name} ({u.country}) — Tuition ₹{(u.tuitionFeeAnnualINR / 100000).toFixed(2)}L/yr
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#0F294A] rounded-lg hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                    >
                      Submit Application
                    </button>
                  </form>

                  {applications.map((app) => {
                    const currentIndex = APPLICATION_STAGES.indexOf(app.stage);
                    return (
                      <div key={app.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
                          <div>
                            <div className="text-xs text-teal-700 font-medium">
                              {app.country} · {app.intake} · Assigned Counsellor: {app.assignedCounsellorName}
                            </div>
                            <h3 className="font-display text-lg font-bold text-[#0F294A]">{app.universityName}</h3>
                            <div className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                              Receipt: {app.receiptNumber} · Visa Coordination: {app.visaMilestone}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDownloadReceipt(app)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-slate-300 rounded-lg text-slate-700 bg-white hover:bg-slate-50 cursor-pointer shrink-0"
                          >
                            <Download className="w-3.5 h-3.5" />
                            Download Receipt
                          </button>
                        </div>

                        {/* 8-Stage Progress Stepper */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                          {APPLICATION_STAGES.map((stage, idx) => {
                            const done = idx <= currentIndex;
                            return (
                              <div
                                key={stage}
                                className={`p-2 rounded-lg border ${
                                  done
                                    ? 'bg-teal-50 border-teal-300 text-teal-900 font-semibold'
                                    : 'bg-slate-50 border-slate-200 text-slate-400'
                                }`}
                              >
                                {idx + 1}. {stage}
                              </div>
                            );
                          })}
                        </div>

                        {/* Document Upload & Checklist */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                          <div className="space-y-2.5">
                            <h4 className="font-display font-semibold text-xs text-[#0F294A]">
                              Uploaded Documents ({app.documents.length})
                            </h4>
                            <div className="space-y-1.5">
                              {app.documents.map((d) => (
                                <div key={d.id} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <FileText className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                    <span className="truncate font-medium text-slate-800">{d.name}</span>
                                  </div>
                                  <span className={d.verifiedStatus === 'Verified' ? 'text-teal-700 font-semibold' : 'text-amber-700'}>
                                    {d.verifiedStatus}
                                  </span>
                                </div>
                              ))}
                            </div>

                            <form onSubmit={(e) => handleUploadDocument(app.id, e)} className="pt-2 space-y-2">
                              <div className="grid grid-cols-2 gap-2">
                                <input
                                  type="text"
                                  value={docTitle}
                                  onChange={(e) => setDocTitle(e.target.value)}
                                  placeholder="Document name"
                                  className="px-2.5 py-1.5 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg placeholder:text-slate-400"
                                />
                                <select
                                  value={docCategory}
                                  onChange={(e) => setDocCategory(e.target.value as 'Academic' | 'Identity' | 'NEET' | 'Financial' | 'Medical')}
                                  className="px-2.5 py-1.5 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg"
                                >
                                  <option value="Academic">Academic</option>
                                  <option value="Identity">Identity</option>
                                  <option value="NEET">NEET</option>
                                  <option value="Financial">Financial</option>
                                  <option value="Medical">Medical</option>
                                </select>
                              </div>
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={docFileName}
                                  onChange={(e) => setDocFileName(e.target.value)}
                                  placeholder="e.g., apostille_marksheet.pdf"
                                  className="flex-1 px-2.5 py-1.5 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg placeholder:text-slate-400"
                                />
                                <button
                                  type="submit"
                                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#0F294A] rounded-lg hover:bg-slate-800 cursor-pointer"
                                >
                                  <Upload className="w-3 h-3" />
                                  Upload
                                </button>
                              </div>
                            </form>
                          </div>

                          {/* Counsellor Communication */}
                          <div className="space-y-2.5">
                            <h4 className="font-display font-semibold text-xs text-[#0F294A]">
                              Counsellor Communication
                            </h4>
                            <div className="space-y-2 max-h-40 overflow-y-auto">
                              {app.notes.map((n) => (
                                <div key={n.id} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs">
                                  <div className="font-semibold text-[#0F294A]">
                                    {n.authorName} · <span className="text-slate-500 font-normal">{n.authorRole}</span>
                                  </div>
                                  <p className="text-slate-700 mt-0.5">{n.message}</p>
                                </div>
                              ))}
                            </div>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={noteInput[app.id] || ''}
                                onChange={(e) => setNoteInput((prev) => ({ ...prev, [app.id]: e.target.value }))}
                                placeholder="Message assigned counsellor..."
                                className="flex-1 px-2.5 py-1.5 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg placeholder:text-slate-400"
                              />
                              <button
                                type="button"
                                onClick={() => handleSendNote(app.id)}
                                className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0F294A] hover:bg-slate-800 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Send className="w-3 h-3" />
                                Send
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* ==================== STUDENT & PARENT APPOINTMENTS ==================== */}
              {(currentUser.role === 'student' || currentUser.role === 'parent') && activeTab === 'appointments' && (
                <div className="space-y-4">
                  <h2 className="font-display text-xl font-bold text-[#0F294A]">
                    Counselling Appointments (IST)
                  </h2>
                  {appointments.length === 0 ? (
                    <p className="text-xs text-slate-500">No counselling sessions scheduled yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {appointments.map((apt) => (
                        <div key={apt.id} className="p-4 bg-white border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                          <div className="space-y-1">
                            <div className="font-display font-bold text-sm text-[#0F294A]">
                              {apt.counsellorName} · {apt.mode}
                            </div>
                            <div className="font-mono text-slate-700 tabular-nums">
                              {apt.date} at {apt.slotIST} · Status: <strong>{apt.status}</strong>
                            </div>
                            {apt.meetingLink && (
                              <div className="font-mono text-teal-700">{apt.meetingLink}</div>
                            )}
                          </div>

                          {currentUser.role === 'student' && apt.status !== 'Cancelled' && (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setRescheduleTarget({
                                    id: apt.id,
                                    date: apt.date,
                                    slotIST: apt.slotIST,
                                  })
                                }
                                className="px-3 py-1.5 border border-slate-300 rounded-lg font-medium text-slate-700 bg-white hover:bg-slate-50 cursor-pointer"
                              >
                                Reschedule
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAppointmentAction(apt.id, 'cancel')}
                                className="px-3 py-1.5 border border-rose-200 text-rose-700 bg-rose-50 rounded-lg font-medium hover:bg-rose-100 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {rescheduleTarget && (
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 text-xs">
                      <div className="font-semibold text-[#0F294A]">Reschedule Appointment (IST)</div>
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="date"
                          value={rescheduleTarget.date}
                          onChange={(e) => setRescheduleTarget({ ...rescheduleTarget, date: e.target.value })}
                          className="px-3 py-1.5 border border-slate-300 rounded-lg bg-white text-slate-900"
                        />
                        <select
                          value={rescheduleTarget.slotIST}
                          onChange={(e) => setRescheduleTarget({ ...rescheduleTarget, slotIST: e.target.value })}
                          className="px-3 py-1.5 border border-slate-300 rounded-lg bg-white text-slate-900"
                        >
                          <option value="10:30 AM IST">10:30 AM IST</option>
                          <option value="12:00 PM IST">12:00 PM IST</option>
                          <option value="03:30 PM IST">03:30 PM IST</option>
                          <option value="05:00 PM IST">05:00 PM IST</option>
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            handleAppointmentAction(
                              rescheduleTarget.id,
                              'reschedule',
                              rescheduleTarget.date,
                              rescheduleTarget.slotIST
                            )
                          }
                          className="px-4 py-1.5 bg-[#0F294A] hover:bg-slate-800 text-white font-semibold rounded-lg cursor-pointer"
                        >
                          Save New Slot
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ==================== AGENT / BDA PORTAL ==================== */}
              {currentUser.role === 'agent' && activeTab === 'overview' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#0F294A]">
                        Authorized Agent Lead &amp; Student Tracker
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Agent ID: <span className="font-mono text-slate-800">{currentUser.agentCode}</span> · Approval Status: <strong className="text-teal-700">{currentUser.agentStatus}</strong>
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleAgentSubmitLead} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                    <div className="text-xs font-semibold text-[#0F294A]">Submit New Student Lead to CSC CRM</div>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <input
                        type="text"
                        required
                        value={newLeadName}
                        onChange={(e) => setNewLeadName(e.target.value)}
                        placeholder="Student Name"
                        className="px-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg placeholder:text-slate-400"
                      />
                      <input
                        type="tel"
                        required
                        value={newLeadMobile}
                        onChange={(e) => setNewLeadMobile(e.target.value)}
                        placeholder="Mobile (+91)"
                        className="px-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg placeholder:text-slate-400"
                      />
                      <input
                        type="email"
                        required
                        value={newLeadEmail}
                        onChange={(e) => setNewLeadEmail(e.target.value)}
                        placeholder="Email"
                        className="px-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg placeholder:text-slate-400"
                      />
                      <select
                        value={newLeadCountry}
                        onChange={(e) => setNewLeadCountry(e.target.value as CountryCategory)}
                        className="px-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg"
                      >
                        {countries.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#0F294A] hover:bg-slate-800 rounded-lg cursor-pointer"
                    >
                      Register Lead
                    </button>
                  </form>

                  <div className="space-y-2">
                    <h3 className="font-display font-semibold text-sm text-[#0F294A]">
                      Your Authorized Student Applications ({applications.length}) &amp; Assigned Leads ({agentLeads.length})
                    </h3>
                    <div className="border border-slate-200 rounded-xl overflow-x-auto bg-white">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                          <tr>
                            <th className="py-2.5 px-4">Student</th>
                            <th className="py-2.5 px-4">Destination / University</th>
                            <th className="py-2.5 px-4">Stage / Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700">
                          {applications.map((a) => (
                            <tr key={a.id}>
                              <td className="py-2.5 px-4 font-medium text-[#0F294A]">
                                {a.studentName} <span className="font-mono text-slate-500">({a.cscStudentId})</span>
                              </td>
                              <td className="py-2.5 px-4">{a.universityName} ({a.country})</td>
                              <td className="py-2.5 px-4 text-teal-700 font-semibold">{a.stage}</td>
                            </tr>
                          ))}
                          {agentLeads.map((l) => (
                            <tr key={l.id}>
                              <td className="py-2.5 px-4 font-medium text-[#0F294A]">{l.name}</td>
                              <td className="py-2.5 px-4">{l.preferredCountry} · {l.preferredCourse}</td>
                              <td className="py-2.5 px-4 text-slate-700">{l.status}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {currentUser.role === 'agent' && activeTab === 'commissions' && (
                <div className="space-y-4">
                  <h2 className="font-display text-xl font-bold text-[#0F294A]">
                    Commission Dashboard &amp; Payment Statements
                  </h2>
                  <div className="border border-slate-200 rounded-xl overflow-x-auto bg-white">
                    <table className="w-full text-left text-xs tabular-nums">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                        <tr>
                          <th className="py-2.5 px-4">Statement Ref</th>
                          <th className="py-2.5 px-4">Student</th>
                          <th className="py-2.5 px-4">University</th>
                          <th className="py-2.5 px-4">Amount (INR)</th>
                          <th className="py-2.5 px-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {commissions.map((c) => (
                          <tr key={c.id}>
                            <td className="py-2.5 px-4 font-mono">{c.statementRef}</td>
                            <td className="py-2.5 px-4 font-medium text-[#0F294A]">{c.studentName}</td>
                            <td className="py-2.5 px-4">{c.universityName}</td>
                            <td className="py-2.5 px-4 font-mono font-semibold text-[#0F294A]">₹{c.commissionAmountINR.toLocaleString('en-IN')}</td>
                            <td className="py-2.5 px-4 text-teal-700 font-semibold">{c.paymentStatus}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {currentUser.role === 'agent' && activeTab === 'training' && (
                <div className="space-y-4">
                  <h2 className="font-display text-xl font-bold text-[#0F294A]">
                    Agent Announcements &amp; Compliance Training
                  </h2>
                  {announcements.map((ann) => (
                    <div key={ann.id} className="p-4 bg-white border border-slate-200 rounded-xl space-y-1 text-xs">
                      <div className="text-slate-500 font-mono">{ann.date}</div>
                      <div className="font-display font-bold text-sm text-[#0F294A]">{ann.title}</div>
                      <p className="text-slate-700">{ann.body}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* ==================== ADMIN CRM & CEO OVERVIEW ==================== */}
              {(currentUser.role === 'admin' || currentUser.role === 'ceo') &&
                ((currentUser.role === 'admin' && activeTab === 'overview') ||
                  (currentUser.role === 'ceo' && activeTab === 'admin')) && (
                  <div className="space-y-6">
                    <h2 className="font-display text-xl font-bold text-[#0F294A]">
                      CSC Centralized CRM — Lead Management &amp; Assignment
                    </h2>

                    <div className="border border-slate-200 rounded-xl overflow-x-auto bg-white">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                          <tr>
                            <th className="py-2.5 px-4">Student / Source</th>
                            <th className="py-2.5 px-4">Country</th>
                            <th className="py-2.5 px-4">Status</th>
                            <th className="py-2.5 px-4">Assign Counsellor</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700">
                          {adminLeads.map((l) => (
                            <tr key={l.id}>
                              <td className="py-2.5 px-4">
                                <div className="font-semibold text-[#0F294A]">{l.name}</div>
                                <div className="text-slate-500">{l.source} · {l.mobile}</div>
                              </td>
                              <td className="py-2.5 px-4">{l.preferredCountry}</td>
                              <td className="py-2.5 px-4">
                                <select
                                  value={l.status}
                                  onChange={async (e) => {
                                    await fetch(`/api/admin/leads/${l.id}`, {
                                      method: 'PATCH',
                                      headers: authHeaders(),
                                      body: JSON.stringify({ status: e.target.value }),
                                    });
                                    loadPortalData();
                                  }}
                                  className="px-2 py-1 border border-slate-300 rounded bg-white text-slate-900"
                                >
                                  <option value="New Enquiry">New Enquiry</option>
                                  <option value="Assigned to Agent">Assigned to Agent</option>
                                  <option value="Assigned to Counsellor">Assigned to Counsellor</option>
                                  <option value="Counselling Done">Counselling Done</option>
                                  <option value="Converted to Application">Converted to Application</option>
                                </select>
                              </td>
                              <td className="py-2.5 px-4">
                                <select
                                  value={l.assignedCounsellorId || ''}
                                  onChange={async (e) => {
                                    await fetch(`/api/admin/leads/${l.id}`, {
                                      method: 'PATCH',
                                      headers: authHeaders(),
                                      body: JSON.stringify({ assignedCounsellorId: e.target.value }),
                                    });
                                    loadPortalData();
                                  }}
                                  className="px-2 py-1 border border-slate-300 rounded bg-white text-slate-900"
                                >
                                  <option value="">Unassigned</option>
                                  {adminCounsellors.map((c) => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                  ))}
                                </select>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Recent Audit Log */}
                    <div className="space-y-2">
                      <h3 className="font-display font-semibold text-sm text-[#0F294A]">
                        Security &amp; Operations Audit Trail
                      </h3>
                      <div className="max-h-44 overflow-y-auto bg-slate-50 border border-slate-200 rounded-xl divide-y divide-slate-200 text-xs">
                        {auditLogs.slice(0, 12).map((log) => (
                          <div key={log.id} className="px-4 py-2 flex items-center justify-between gap-4">
                            <span className="font-mono text-slate-800">{log.action} · {log.target}</span>
                            <span className="font-mono text-slate-500 shrink-0">{log.timestamp.slice(0, 19).replace('T', ' ')}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

              {(currentUser.role === 'admin' || currentUser.role === 'ceo') && activeTab === 'applications' && (
                <div className="space-y-5">
                  <h2 className="font-display text-xl font-bold text-[#0F294A]">
                    Application Tracking &amp; Document Verification Workflow
                  </h2>
                  {applications.map((app) => (
                    <div key={app.id} className="p-4 bg-white border border-slate-200 rounded-xl space-y-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="font-display font-bold text-sm text-[#0F294A]">
                            {app.studentName} ({app.cscStudentId}) → {app.universityName}
                          </div>
                          <div className="text-slate-500">{app.country} · Receipt {app.receiptNumber}</div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <select
                            value={app.stage}
                            onChange={async (e) => {
                              await fetch(`/api/admin/applications/${app.id}`, {
                                method: 'PATCH',
                                headers: authHeaders(),
                                body: JSON.stringify({ stage: e.target.value }),
                              });
                              loadPortalData();
                            }}
                            className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white text-slate-900 font-semibold"
                          >
                            {APPLICATION_STAGES.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                          <select
                            value={app.visaMilestone}
                            onChange={async (e) => {
                              await fetch(`/api/admin/applications/${app.id}`, {
                                method: 'PATCH',
                                headers: authHeaders(),
                                body: JSON.stringify({ visaMilestone: e.target.value }),
                              });
                              loadPortalData();
                            }}
                            className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white text-slate-900"
                          >
                            {VISA_MILESTONES.map((v) => (
                              <option key={v} value={v}>{v}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {app.documents.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-200">
                          {app.documents.map((d) => (
                            <div key={d.id} className="p-2 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between gap-2 text-slate-800">
                              <span className="truncate">{d.name}</span>
                              <select
                                value={d.verifiedStatus}
                                onChange={async (e) => {
                                  await fetch(`/api/admin/applications/${app.id}`, {
                                    method: 'PATCH',
                                    headers: authHeaders(),
                                    body: JSON.stringify({ verifyDocId: d.id, docStatus: e.target.value }),
                                  });
                                  loadPortalData();
                                }}
                                className="px-2 py-0.5 border border-slate-300 rounded bg-white text-slate-900"
                              >
                                <option value="Pending Review">Pending Review</option>
                                <option value="Verified">Verified</option>
                                <option value="Re-upload Required">Re-upload Required</option>
                              </select>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {(currentUser.role === 'admin' || currentUser.role === 'ceo') && activeTab === 'agents' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#0F294A]">
                      Agent Approval Queue &amp; Compliance Governance
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Only agents marked Approved appear publicly in the CSC Counsellor &amp; Agent Marketplace.
                    </p>
                  </div>

                  <div className="border border-slate-200 rounded-xl overflow-x-auto bg-white">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                        <tr>
                          <th className="py-2.5 px-4">Agent Code</th>
                          <th className="py-2.5 px-4">Organization</th>
                          <th className="py-2.5 px-4">City</th>
                          <th className="py-2.5 px-4">Approval Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {adminAgents.map((ag) => (
                          <tr key={ag.id}>
                            <td className="py-2.5 px-4 font-mono">{ag.agentCode}</td>
                            <td className="py-2.5 px-4 font-medium text-[#0F294A]">{ag.organization || ag.fullName}</td>
                            <td className="py-2.5 px-4">{ag.stateCity}</td>
                            <td className="py-2.5 px-4">
                              <select
                                value={ag.agentStatus || 'Pending'}
                                onChange={async (e) => {
                                  await fetch(`/api/admin/agents/${ag.id}/approval`, {
                                    method: 'PATCH',
                                    headers: authHeaders(),
                                    body: JSON.stringify({ status: e.target.value }),
                                  });
                                  loadPortalData();
                                }}
                                className="px-2 py-1 border border-slate-300 rounded bg-white text-slate-900 font-semibold"
                              >
                                <option value="Pending">Pending</option>
                                <option value="Approved">Approved</option>
                                <option value="Suspended">Suspended</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display font-semibold text-sm text-[#0F294A]">Commission Disbursement Ledger</h3>
                    <div className="border border-slate-200 rounded-xl overflow-x-auto bg-white">
                      <table className="w-full text-left text-xs tabular-nums">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                          <tr>
                            <th className="py-2.5 px-4">Agent</th>
                            <th className="py-2.5 px-4">Student</th>
                            <th className="py-2.5 px-4">Commission</th>
                            <th className="py-2.5 px-4">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700">
                          {commissions.map((c) => (
                            <tr key={c.id}>
                              <td className="py-2.5 px-4 font-medium text-[#0F294A]">{c.agentName} ({c.agentCode})</td>
                              <td className="py-2.5 px-4">{c.studentName}</td>
                              <td className="py-2.5 px-4 font-mono">₹{c.commissionAmountINR.toLocaleString('en-IN')}</td>
                              <td className="py-2.5 px-4">
                                <select
                                  value={c.paymentStatus}
                                  onChange={async (e) => {
                                    await fetch(`/api/admin/commissions/${c.id}`, {
                                      method: 'PATCH',
                                      headers: authHeaders(),
                                      body: JSON.stringify({ paymentStatus: e.target.value }),
                                    });
                                    loadPortalData();
                                  }}
                                  className="px-2 py-1 border border-slate-300 rounded bg-white text-slate-900"
                                >
                                  <option value="Pending Admission">Pending Admission</option>
                                  <option value="Approved Payable">Approved Payable</option>
                                  <option value="Paid">Paid</option>
                                </select>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== CEO & DIRECTORS DASHBOARD ==================== */}
              {(currentUser.role === 'ceo' || currentUser.role === 'admin') &&
                ((currentUser.role === 'ceo' && activeTab === 'overview') || activeTab === 'ceo') &&
                ceoData && (
                  <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
                      <div>
                        <p className="text-xs font-medium text-teal-700">Module 11 · Executive Command</p>
                        <h2 className="font-display text-xl font-bold text-[#0F294A]">
                          CEO &amp; Directors Management Dashboard
                        </h2>
                      </div>
                      <div className="flex items-center gap-2 no-print">
                        <button
                          type="button"
                          onClick={handleExportCEOExcelCSV}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0F294A] hover:bg-slate-800 rounded-lg cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Export Excel (CSV)
                        </button>
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          Export PDF
                        </button>
                      </div>
                    </div>

                    {/* 10 Executive KPIs */}
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs tabular-nums">
                      {[
                        { label: 'Total Enquiries', val: ceoData.kpis.totalEnquiries },
                        { label: 'New Leads', val: ceoData.kpis.newLeads },
                        { label: 'Counselling Done', val: ceoData.kpis.counsellingCompleted },
                        { label: 'Appointments Booked', val: ceoData.kpis.appointmentsBooked },
                        { label: 'Applications Submitted', val: ceoData.kpis.applicationsSubmitted },
                        { label: 'Offers / Admissions', val: ceoData.kpis.admissionsConfirmed },
                        { label: 'Conversion Ratio', val: `${ceoData.kpis.conversionRatio}%` },
                        { label: 'Revenue Collected', val: `₹${ceoData.kpis.revenueINR.toLocaleString('en-IN')}` },
                        { label: 'Commission Payable', val: `₹${ceoData.kpis.commissionPayableINR.toLocaleString('en-IN')}` },
                        { label: 'Outstanding Payable', val: `₹${ceoData.kpis.outstandingPaymentsINR.toLocaleString('en-IN')}` },
                      ].map((kpi) => (
                        <div key={kpi.label} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                          <div className="text-slate-500">{kpi.label}</div>
                          <div className="font-mono font-bold text-[#0F294A] text-base mt-1">{kpi.val}</div>
                        </div>
                      ))}
                    </div>

                    {/* Country-wise Leads & University-wise Applications */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-3">
                        <h3 className="font-display font-semibold text-sm text-[#0F294A]">Country-Wise Leads</h3>
                        <div className="space-y-2 text-xs tabular-nums">
                          {ceoData.countryWiseLeads.map((item) => {
                            const max = Math.max(...ceoData.countryWiseLeads.map((c) => c.count), 1);
                            const widthPct = Math.round((item.count / max) * 100);
                            return (
                              <div key={item.country} className="space-y-1">
                                <div className="flex justify-between">
                                  <span className="text-slate-700 font-medium">{item.country}</span>
                                  <span className="font-mono font-semibold text-[#0F294A]">{item.count}</span>
                                </div>
                                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                  <div className="h-full bg-[#0F294A] rounded-full" style={{ width: `${widthPct}%` }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-3">
                        <h3 className="font-display font-semibold text-sm text-[#0F294A]">
                          Counsellor &amp; Agent Performance
                        </h3>
                        <table className="w-full text-left text-xs tabular-nums">
                          <thead className="border-b border-slate-200 text-slate-600">
                            <tr>
                              <th className="py-1.5">Advisor</th>
                              <th className="py-1.5 text-right">Appointments</th>
                              <th className="py-1.5 text-right">Applications</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-slate-700">
                            {ceoData.counsellorPerformance.map((p) => (
                              <tr key={p.name}>
                                <td className="py-2 font-medium text-[#0F294A]">{p.name}</td>
                                <td className="py-2 text-right font-mono">{p.appointments}</td>
                                <td className="py-2 text-right font-mono text-teal-700 font-semibold">{p.applications}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {currentUser.role === 'ceo' && (
                      <div className="flex items-center gap-2 text-xs text-teal-800 bg-teal-50 border border-teal-200 p-3 rounded-xl">
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-teal-700" />
                        <span>Live figures reflect verified CSC CRM enquiries, applications, and commission statements.</span>
                      </div>
                    )}
                  </div>
                )}

              {(currentUser.role === 'admin' || currentUser.role === 'ceo') && activeTab === 'firebase-cloud' && (
                <FirebaseCloudPanel
                  universities={universities}
                  countries={countries}
                  adminToken={token}
                  localLeads={adminLeads}
                  localApplications={applications}
                  localAppointments={appointments}
                />
              )}

              {(currentUser.role === 'admin' || currentUser.role === 'ceo') && activeTab === 'google-sheets' && (
                <GoogleSheetsLeadsPanel
                  adminToken={token}
                  onSyncCompleted={() => {
                    void loadPortalData();
                  }}
                />
              )}

              {(currentUser.role === 'admin' || currentUser.role === 'ceo') && activeTab === 'fee-sync' && (
                <AdminFeeSyncPanel
                  token={token}
                  universities={universities}
                  feeSyncStatus={feeSyncStatus}
                  syncingFees={syncingFees}
                  onSyncFees={onSyncFees}
                  onDataRefreshed={onFeeDataRefreshed}
                />
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
