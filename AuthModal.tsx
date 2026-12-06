import { KeyRound, Shield, UserPlus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { CountryCategory, UserProfile } from '../types/csc';

interface AuthModalProps {
  isOpen: boolean;
  initialTab?: 'login' | 'register-student' | 'register-agent' | 'admin';
  countries: CountryCategory[];
  onClose: () => void;
  onAuthenticated: (token: string, user: UserProfile) => void;
}

export function AuthModal({
  isOpen,
  initialTab = 'login',
  countries,
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const [tab, setTab] = useState<'login' | 'register-student' | 'register-agent' | 'admin'>(initialTab);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Student registration state (Module 4 fields)
  const [fullName, setFullName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('2007-05-15');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [stateCity, setStateCity] = useState('');
  const [neetScore, setNeetScore] = useState('');
  const [neetYear, setNeetYear] = useState('2026');
  const [class10Marks, setClass10Marks] = useState('');
  const [class12Marks, setClass12Marks] = useState('');
  const [academicBackground, setAcademicBackground] = useState('CBSE Science (PCB)');
  const [preferredCountry, setPreferredCountry] = useState<CountryCategory>('Russia');
  const [preferredCourse, setPreferredCourse] = useState('MBBS / General Medicine');
  const [annualBudgetINR, setAnnualBudgetINR] = useState('600000');
  const [preferredIntake, setPreferredIntake] = useState('September Intake');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [previewOtpHint, setPreviewOtpHint] = useState<string | null>(null);

  // Agent registration state
  const [agentOrg, setAgentOrg] = useState('');
  const [agentExp, setAgentExp] = useState('4');

  // Admin / CEO claim & login state
  const [adminRole, setAdminRole] = useState<'admin' | 'ceo'>('admin');
  const [adminPasscode, setAdminPasscode] = useState('');
  const [requiresClaim, setRequiresClaim] = useState(false);

  useEffect(() => {
    setTab(initialTab);
    setError(null);
  }, [initialTab, isOpen]);

  useEffect(() => {
    if (!isOpen || tab !== 'admin') return;
    fetch('/api/auth/admin-status')
      .then((r) => r.json())
      .then((data) => setRequiresClaim(Boolean(data.requiresClaim)))
      .catch(() => {});
  }, [isOpen, tab]);

  if (!isOpen) return null;

  const handleRequestOtp = async () => {
    setError(null);
    const res = await fetch('/api/auth/request-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobile, email }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Could not send OTP.');
      return;
    }
    setPreviewOtpHint(data.previewOtp);
  };

  const handleStudentRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/register-student', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          dateOfBirth,
          mobile,
          email,
          stateCity,
          neetScore,
          neetYear,
          class10Marks,
          class12Marks,
          academicBackground,
          preferredCountry,
          preferredCourse,
          annualBudgetINR: Number(annualBudgetINR),
          preferredIntake,
          password,
          otpCode,
          parentConsentGranted: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed.');
        return;
      }
      onAuthenticated(data.token, data.user);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleAgentRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/register-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          organization: agentOrg,
          email,
          mobile,
          stateCity,
          experienceYears: Number(agentExp),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Agent registration failed.');
        return;
      }
      onAuthenticated(data.token, data.user);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Sign-in failed.');
        return;
      }
      onAuthenticated(data.token, data.user);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleSandboxLaunch = async (role: 'student' | 'parent' | 'agent') => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/sandbox-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not launch sample workspace.');
        return;
      }
      onAuthenticated(data.token, data.user);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const endpoint = requiresClaim ? '/api/auth/admin-claim' : '/api/auth/admin-login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: adminPasscode, role: adminRole }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Admin access denied.');
        return;
      }
      onAuthenticated(data.token, data.user);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <div className="text-xs text-teal-700 font-medium">CSC GlobalPath Identity &amp; Role Portals</div>
            <h2 className="font-display text-lg font-bold text-[#0F294A]">
              Sign In or Register Account
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close authentication modal"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 pt-4 flex flex-wrap gap-1.5 border-b border-slate-200 pb-3">
          {(
            [
              { id: 'login', label: 'Sign In / Sample Portals' },
              { id: 'register-student', label: 'Student Registration' },
              { id: 'register-agent', label: 'Agent Application' },
              { id: 'admin', label: 'Admin & Director' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setError(null);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
                tab === t.id
                  ? 'bg-[#0F294A] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-6 space-y-5">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800">
              {error}
            </div>
          )}

          {tab === 'login' && (
            <div className="space-y-6">
              <form onSubmit={handleLogin} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Registered Email</label>
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="student@email.com"
                      className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg placeholder:text-slate-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
                    <input
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg placeholder:text-slate-400"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-[#0F294A] rounded-lg hover:bg-slate-800 cursor-pointer"
                >
                  {loading ? 'Signing In...' : 'Sign In'}
                </button>
              </form>

              <div className="pt-4 border-t border-slate-200 space-y-3">
                <div className="text-xs font-semibold text-slate-900">
                  Instant Sample Portal Preview (Non-Privileged Sandbox Accounts)
                </div>
                <p className="text-xs text-slate-600">
                  Explore live student applications, consent-gated parent oversight, or approved regional agent commission statements in one click.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSandboxLaunch('student')}
                    className="p-3 text-left bg-white border border-slate-200 rounded-xl hover:border-teal-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <div className="text-xs font-bold text-[#0F294A]">Student Portal</div>
                    <div className="text-xs text-slate-500 mt-0.5">CSC-2026-4812 · Ananya</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSandboxLaunch('parent')}
                    className="p-3 text-left bg-white border border-slate-200 rounded-xl hover:border-teal-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <div className="text-xs font-bold text-[#0F294A]">Parent Portal</div>
                    <div className="text-xs text-slate-500 mt-0.5">Consent-Gated Oversight</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSandboxLaunch('agent')}
                    className="p-3 text-left bg-white border border-slate-200 rounded-xl hover:border-teal-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <div className="text-xs font-bold text-[#0F294A]">Agent BDA Portal</div>
                    <div className="text-xs text-slate-500 mt-0.5">CSC-AGT-1042 · Approved</div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'register-student' && (
            <form onSubmit={handleStudentRegister} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+91 98..."
                    className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">State &amp; City</label>
                  <input
                    type="text"
                    value={stateCity}
                    onChange={(e) => setStateCity(e.target.value)}
                    placeholder="e.g., Hyderabad, Telangana"
                    className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Academic Background</label>
                  <input
                    type="text"
                    value={academicBackground}
                    onChange={(e) => setAcademicBackground(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Class 10 Marks (%)</label>
                  <input
                    type="text"
                    value={class10Marks}
                    onChange={(e) => setClass10Marks(e.target.value)}
                    placeholder="e.g., 92%"
                    className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Class 12 Marks (% PCB)</label>
                  <input
                    type="text"
                    value={class12Marks}
                    onChange={(e) => setClass12Marks(e.target.value)}
                    placeholder="e.g., 88% PCB"
                    className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">NEET Score &amp; Year</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={neetScore}
                      onChange={(e) => setNeetScore(e.target.value)}
                      placeholder="Score"
                      className="w-1/2 px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg placeholder:text-slate-400"
                    />
                    <input
                      type="text"
                      value={neetYear}
                      onChange={(e) => setNeetYear(e.target.value)}
                      placeholder="Year"
                      className="w-1/2 px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg placeholder:text-slate-400"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Preferred Country</label>
                  <select
                    value={preferredCountry}
                    onChange={(e) => setPreferredCountry(e.target.value as CountryCategory)}
                    className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg"
                  >
                    {countries.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Preferred Course</label>
                  <input
                    type="text"
                    value={preferredCourse}
                    onChange={(e) => setPreferredCourse(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Annual Family Budget (INR)</label>
                  <input
                    type="number"
                    value={annualBudgetINR}
                    onChange={(e) => setAnnualBudgetINR(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Preferred Intake</label>
                  <select
                    value={preferredIntake}
                    onChange={(e) => setPreferredIntake(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg"
                  >
                    <option value="September Intake">September Intake</option>
                    <option value="October Intake">October Intake</option>
                    <option value="March Intake">March Intake</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Create Password (6+ chars) *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              {/* Mobile OTP + Email Verification Step */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-800">
                    Mobile OTP &amp; Email Verification
                  </span>
                  <button
                    type="button"
                    onClick={handleRequestOtp}
                    className="px-3 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 cursor-pointer"
                  >
                    Send Verification OTP
                  </button>
                </div>
                {previewOtpHint && (
                  <div className="text-xs font-mono text-teal-800">
                    Test Verification Code: <strong>{previewOtpHint}</strong>
                  </div>
                )}
                <input
                  type="text"
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="Enter 6-digit OTP code"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 placeholder:text-slate-400"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#0F294A] rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                {loading ? 'Generating CSC Student ID...' : 'Complete Registration & Generate CSC ID'}
              </button>
            </form>
          )}

          {tab === 'register-agent' && (
            <form onSubmit={handleAgentRegister} className="space-y-4 text-xs">
              <p className="text-slate-600">
                Authorized Business Associate accounts receive a unique Agent ID (<span className="font-mono text-slate-800">CSC-AGT-XXXX</span>) and appear in the public marketplace only after CSC Admin verification.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Principal Contact Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Organization / Consultancy Name *</label>
                  <input
                    type="text"
                    required
                    value={agentOrg}
                    onChange={(e) => setAgentOrg(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Official Email *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Mobile *</label>
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">City &amp; State</label>
                  <input
                    type="text"
                    value={stateCity}
                    onChange={(e) => setStateCity(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Years of Experience</label>
                  <input
                    type="number"
                    value={agentExp}
                    onChange={(e) => setAgentExp(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Portal Password (6+ chars) *</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-[#0F294A] rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                {loading ? 'Submitting Application...' : 'Submit Associate Application'}
              </button>
            </form>
          )}

          {tab === 'admin' && (
            <form onSubmit={handleAdminSubmit} className="space-y-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs text-slate-700">
                <div className="flex items-center gap-2 font-semibold text-[#0F294A]">
                  <Shield className="w-4 h-4 text-teal-700" />
                  {requiresClaim
                    ? 'First-Run CSC Admin & Director Console Setup'
                    : 'CSC Admin CRM & CEO Director Authentication'}
                </div>
                <p>
                  {requiresClaim
                    ? 'No server admin passcode is set yet. Create your initial 8+ character Admin/Director passcode below to claim and lock this console.'
                    : 'Enter your CSC Admin / Director passcode (configured via CSC_ADMIN_PASSCODE or claimed setup).'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(['admin', 'ceo'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setAdminRole(r)}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border cursor-pointer ${
                      adminRole === r
                        ? 'bg-[#0F294A] text-white border-[#0F294A]'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {r === 'admin' ? 'CSC Admin CRM' : 'CEO & Directors Dashboard'}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {requiresClaim ? 'Set Initial Admin/Director Passcode (min 8 chars)' : 'Admin / Director Passcode'}
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={requiresClaim ? 8 : 1}
                    value={adminPasscode}
                    onChange={(e) => setAdminPasscode(e.target.value)}
                    placeholder="Enter secure passcode"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg placeholder:text-slate-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-[#0F294A] rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                {loading
                  ? 'Verifying...'
                  : requiresClaim
                  ? 'Claim Console & Sign In'
                  : 'Unlock Privileged Dashboard'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
