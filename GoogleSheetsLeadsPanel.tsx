import type { User } from 'firebase/auth';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileSpreadsheet,
  Link2,
  LogOut,
  Mail,
  Plus,
  RefreshCw,
  Share2,
  Table2,
  Unlink,
  UploadCloud,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  googleWorkspaceLogout,
  googleWorkspaceSignIn,
  initGoogleWorkspaceAuth,
  subscribeGoogleWorkspaceAuth,
} from '../lib/googleWorkspaceAuth';
import type { GoogleSheetsLeadConfig, LeadRecord } from '../types/csc';

interface GoogleSheetsLeadsPanelProps {
  adminToken?: string | null;
  onSyncCompleted?: (enrolledCount: number) => void;
}

interface PendingConfirmAction {
  title: string;
  description: string;
  details: string[];
  confirmLabel: string;
  tone?: 'primary' | 'danger';
  execute: () => Promise<void>;
}

const DEFAULT_EMAIL = 'candidatesscreeningcell@gmail.com';

function GoogleSignInButton({
  onClick,
  loading,
}: {
  onClick: () => void;
  loading: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="gsi-material-button inline-flex items-center justify-center gap-3 px-4 py-2.5 bg-white text-[#1f1f1f] border border-[#747775] rounded-lg text-sm font-medium shadow-xs hover:bg-slate-50 active:bg-slate-100 disabled:opacity-60 transition-colors cursor-pointer"
    >
      <span className="w-5 h-5 shrink-0 block" aria-hidden="true">
        <svg
          version="1.1"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 48 48"
          className="w-5 h-5 block"
        >
          <path
            fill="#EA4335"
            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
          />
          <path
            fill="#4285F4"
            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
          />
          <path
            fill="#FBBC05"
            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
          />
          <path
            fill="#34A853"
            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
          />
          <path fill="none" d="M0 0h48v48H0z" />
        </svg>
      </span>
      <span className="gsi-material-button-contents">
        {loading ? 'Signing in with Google...' : 'Sign in with Google'}
      </span>
    </button>
  );
}

export function GoogleSheetsLeadsPanel({
  adminToken,
  onSyncCompleted,
}: GoogleSheetsLeadsPanelProps) {
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [config, setConfig] = useState<GoogleSheetsLeadConfig | null>(null);
  const [stats, setStats] = useState({ totalLeads: 0, syncedLeadsCount: 0, pendingLeadsCount: 0 });
  const [pendingLeads, setPendingLeads] = useState<LeadRecord[]>([]);
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [sheetPreview, setSheetPreview] = useState<{ headers: string[]; rows: string[][] }>({
    headers: [],
    rows: [],
  });
  const [loadingPreview, setLoadingPreview] = useState(false);

  // Form states
  const [setupMode, setSetupMode] = useState<'create' | 'connect'>('create');
  const [sheetTitle, setSheetTitle] = useState('CSC GlobalPath — Unified Leads Sheet');
  const [sheetTabName, setSheetTabName] = useState('CSC Unified Leads');
  const [existingSheetInput, setExistingSheetInput] = useState('');
  const [linkedEmail, setLinkedEmail] = useState(DEFAULT_EMAIL);
  const [shareOnConnect, setShareOnConnect] = useState(true);

  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<PendingConfirmAction | null>(null);

  // Initialize Firebase Auth listener + subscribe to in-memory token cache
  useEffect(() => {
    const unsubInit = initGoogleWorkspaceAuth(
      () => setNeedsAuth(false),
      () => setNeedsAuth(true)
    );
    const unsubState = subscribeGoogleWorkspaceAuth((user, tok) => {
      setGoogleUser(user);
      setGoogleToken(tok);
      setNeedsAuth(!tok);
    });
    return () => {
      unsubInit();
      unsubState();
    };
  }, []);

  const buildRequestHeaders = useCallback(
    (includeJson = true): Record<string, string> => {
      const headers: Record<string, string> = {};
      if (includeJson) headers['Content-Type'] = 'application/json';
      if (adminToken) {
        headers.Authorization = `Bearer ${adminToken}`;
        if (googleToken) headers['X-Google-Access-Token'] = googleToken;
      } else if (googleToken) {
        headers.Authorization = `Bearer ${googleToken}`;
      }
      return headers;
    },
    [adminToken, googleToken]
  );

  const loadConfigAndStats = useCallback(async () => {
    try {
      const res = await fetch('/api/google-sheets/config');
      const data = await res.json();
      if (res.ok && data.config) {
        setConfig(data.config);
        setStats(data.stats || { totalLeads: 0, syncedLeadsCount: 0, pendingLeadsCount: 0 });
        if (data.config.linkedEmail) {
          setLinkedEmail(data.config.linkedEmail);
        }
      }
    } catch {
      // Non-blocking
    }
  }, []);

  const loadPendingLeads = useCallback(async () => {
    if (!googleToken && !adminToken) {
      setPendingLeads([]);
      return;
    }
    try {
      const res = await fetch('/api/google-sheets/leads', {
        headers: buildRequestHeaders(false),
      });
      if (!res.ok) return;
      const data = await res.json();
      setPendingLeads(Array.isArray(data.pendingLeads) ? data.pendingLeads : []);
      setStats({
        totalLeads: Number(data.totalLeads || 0),
        syncedLeadsCount: Number(data.syncedLeadsCount || 0),
        pendingLeadsCount: Number(data.pendingLeadsCount || 0),
      });
    } catch {
      // Non-blocking
    }
  }, [googleToken, adminToken, buildRequestHeaders]);

  const loadLiveSheetRows = useCallback(async () => {
    if (!googleToken || !config?.spreadsheetId) return;
    setLoadingPreview(true);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/google-sheets/rows', {
        headers: {
          Authorization: `Bearer ${googleToken}`,
          'X-Google-Access-Token': googleToken,
        },
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) setNeedsAuth(true);
        setErrorMessage(data.error || 'Could not load live rows from Google Sheet.');
        return;
      }
      setSheetNames(Array.isArray(data.sheetNames) ? data.sheetNames : []);
      setSheetPreview({
        headers: Array.isArray(data.headers) ? data.headers : [],
        rows: Array.isArray(data.rows) ? data.rows : [],
      });
    } catch {
      setErrorMessage('Network error while fetching live Google Sheet rows.');
    } finally {
      setLoadingPreview(false);
    }
  }, [googleToken, config?.spreadsheetId]);

  useEffect(() => {
    void loadConfigAndStats();
  }, [loadConfigAndStats]);

  useEffect(() => {
    void loadPendingLeads();
  }, [loadPendingLeads]);

  useEffect(() => {
    if (googleToken && config?.spreadsheetId) {
      void loadLiveSheetRows();
    }
  }, [googleToken, config?.spreadsheetId, loadLiveSheetRows]);

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const res = await googleWorkspaceSignIn();
      setGoogleUser(res.user);
      setGoogleToken(res.accessToken);
      setNeedsAuth(false);
      setStatusMessage(
        `Signed in to Google as ${res.user.email || 'Google Account'}. You can now create, link, and enroll leads into your single Google Sheet.`
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Google sign-in was cancelled or failed.';
      setErrorMessage(msg);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleGoogleSignOut = async () => {
    await googleWorkspaceLogout();
    setSheetPreview({ headers: [], rows: [] });
    setStatusMessage('Signed out of Google Workspace session.');
  };

  const runConfirmedAction = async () => {
    if (!confirmDialog) return;
    const action = confirmDialog;
    setConfirmDialog(null);
    setErrorMessage(null);
    setStatusMessage(null);
    await action.execute();
  };

  // Trigger Confirmation Modal: Create Unified Leads Google Sheet
  const requestCreateSheet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!googleToken) {
      setNeedsAuth(true);
      setErrorMessage('Please sign in with Google first.');
      return;
    }
    const targetEmail = linkedEmail.trim().toLowerCase();
    setConfirmDialog({
      title: 'Create Unified Google Sheet & Link Email?',
      description:
        'This will create a new Google Sheets spreadsheet in your Google Drive, add the 11-column CSC Leads header row, and grant Editor access to your designated email.',
      details: [
        `Spreadsheet Title: ${sheetTitle.trim() || 'CSC GlobalPath — Unified Leads Sheet'}`,
        `Worksheet Tab: ${sheetTabName.trim() || 'CSC Unified Leads'}`,
        `Linked Email (Editor Access): ${targetEmail}`,
      ],
      confirmLabel: 'Confirm & Create Sheet',
      tone: 'primary',
      execute: async () => {
        setBusyAction('create');
        try {
          const res = await fetch('/api/google-sheets/create', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${googleToken}`,
              'X-Google-Access-Token': googleToken,
            },
            body: JSON.stringify({
              title: sheetTitle.trim(),
              sheetName: sheetTabName.trim(),
              linkedEmail: targetEmail,
            }),
          });
          const data = await res.json();
          if (!res.ok) {
            setErrorMessage(data.error || 'Could not create Google Sheet.');
            return;
          }
          setConfig(data.config);
          setSheetNames(Array.isArray(data.sheetNames) ? data.sheetNames : [data.config.sheetName]);
          setStatusMessage(
            `Unified Google Sheet "${data.config.spreadsheetTitle}" created! ${data.shareNotice || ''}`
          );
          await loadConfigAndStats();
          await loadPendingLeads();
        } finally {
          setBusyAction(null);
        }
      },
    });
  };

  // Trigger Confirmation Modal: Connect Existing Google Sheet
  const requestConnectExistingSheet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!googleToken) {
      setNeedsAuth(true);
      setErrorMessage('Please sign in with Google first.');
      return;
    }
    if (!existingSheetInput.trim()) {
      setErrorMessage('Please paste a Google Sheets URL or Spreadsheet ID.');
      return;
    }
    const targetEmail = linkedEmail.trim().toLowerCase();
    setConfirmDialog({
      title: 'Connect Existing Google Sheet?',
      description:
        'This will inspect the spreadsheet tabs, initialize the header row if the selected tab is empty, and optionally share Editor access with your linked email.',
      details: [
        `Target Spreadsheet: ${existingSheetInput.trim()}`,
        `Linked Email: ${targetEmail} (${shareOnConnect ? 'Will share Editor access' : 'Do not modify permissions'})`,
      ],
      confirmLabel: 'Confirm & Connect Sheet',
      tone: 'primary',
      execute: async () => {
        setBusyAction('connect');
        try {
          const res = await fetch('/api/google-sheets/connect', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${googleToken}`,
              'X-Google-Access-Token': googleToken,
            },
            body: JSON.stringify({
              spreadsheetIdOrUrl: existingSheetInput.trim(),
              linkedEmail: targetEmail,
              shareWithEmail: shareOnConnect,
            }),
          });
          const data = await res.json();
          if (!res.ok) {
            setErrorMessage(data.error || 'Could not connect Google Sheet.');
            return;
          }
          setConfig(data.config);
          setSheetNames(Array.isArray(data.sheetNames) ? data.sheetNames : [data.config.sheetName]);
          setExistingSheetInput('');
          setStatusMessage(
            `Connected to "${data.config.spreadsheetTitle}" (Tab: ${data.config.sheetName}). ${data.shareNotice || ''}`
          );
          await loadConfigAndStats();
          await loadPendingLeads();
        } finally {
          setBusyAction(null);
        }
      },
    });
  };

  // Trigger Confirmation Modal: Enroll Pending Leads into Single Google Sheet
  const requestEnrollPendingLeads = () => {
    if (!googleToken) {
      setNeedsAuth(true);
      setErrorMessage('Please sign in with Google first.');
      return;
    }
    if (!config?.spreadsheetId) {
      setErrorMessage('Please create or connect a unified Google Sheet first.');
      return;
    }
    if (stats.pendingLeadsCount === 0) {
      setStatusMessage('All leads are already enrolled in your unified Google Sheet.');
      return;
    }

    const previewNames = pendingLeads
      .slice(0, 5)
      .map((l) => `${l.name} (${l.source} · ${l.preferredCountry})`);
    const extraCount = Math.max(0, stats.pendingLeadsCount - previewNames.length);

    setConfirmDialog({
      title: `Enroll ${stats.pendingLeadsCount} Pending Lead${stats.pendingLeadsCount === 1 ? '' : 's'} to Google Sheet?`,
      description: `This will append ${stats.pendingLeadsCount} lead row(s) into your single unified Google Sheet.`,
      details: [
        `Spreadsheet: ${config.spreadsheetTitle}`,
        `Worksheet Tab: ${config.sheetName}`,
        `Linked Email: ${config.linkedEmail}`,
        ...previewNames.map((item) => `Lead: ${item}`),
        ...(extraCount > 0 ? [`...and ${extraCount} more pending lead(s)`] : []),
      ],
      confirmLabel: `Confirm & Enroll ${stats.pendingLeadsCount} Lead${stats.pendingLeadsCount === 1 ? '' : 's'}`,
      tone: 'primary',
      execute: async () => {
        setBusyAction('sync');
        try {
          const res = await fetch('/api/google-sheets/sync-leads', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${googleToken}`,
              'X-Google-Access-Token': googleToken,
            },
            body: JSON.stringify({}),
          });
          const data = await res.json();
          if (!res.ok) {
            setErrorMessage(data.error || 'Could not enroll leads into Google Sheet.');
            return;
          }
          if (data.config) setConfig(data.config);
          if (data.stats) setStats(data.stats);
          setStatusMessage(
            `Enrolled ${data.enrolledCount} lead(s) into "${config.spreadsheetTitle}" (${data.updatedRange || config.sheetName}).`
          );
          onSyncCompleted?.(Number(data.enrolledCount || 0));
          await loadPendingLeads();
          await loadLiveSheetRows();
        } finally {
          setBusyAction(null);
        }
      },
    });
  };

  // Trigger Confirmation Modal: Share Spreadsheet with Linked Email
  const requestShareEmail = () => {
    if (!googleToken) {
      setNeedsAuth(true);
      setErrorMessage('Please sign in with Google to share spreadsheet access.');
      return;
    }
    if (!config?.spreadsheetId) return;
    const targetEmail = linkedEmail.trim().toLowerCase();
    setConfirmDialog({
      title: `Share Google Sheet with ${targetEmail}?`,
      description:
        'This will grant Editor (writer) access to the linked email address via Google Drive permissions and send an email notification.',
      details: [
        `Spreadsheet: ${config.spreadsheetTitle}`,
        `Recipient Email: ${targetEmail}`,
        `Permission Level: Editor (Writer)`,
      ],
      confirmLabel: 'Confirm & Share Access',
      tone: 'primary',
      execute: async () => {
        setBusyAction('share');
        try {
          const res = await fetch('/api/google-sheets/share', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${googleToken}`,
              'X-Google-Access-Token': googleToken,
            },
            body: JSON.stringify({ linkedEmail: targetEmail }),
          });
          const data = await res.json();
          if (!res.ok) {
            setErrorMessage(data.error || 'Could not share spreadsheet.');
            return;
          }
          if (data.config) setConfig(data.config);
          setStatusMessage(data.message || `Shared spreadsheet with ${targetEmail}.`);
        } finally {
          setBusyAction(null);
        }
      },
    });
  };

  // Trigger Confirmation Modal: Change Active Tab
  const handleSelectTab = (nextTab: string) => {
    if (!config?.spreadsheetId || nextTab === config.sheetName) return;
    setConfirmDialog({
      title: `Switch Target Sheet Tab to "${nextTab}"?`,
      description: 'Future lead enrollments will be appended into this worksheet tab.',
      details: [`Spreadsheet: ${config.spreadsheetTitle}`, `New Target Tab: ${nextTab}`],
      confirmLabel: 'Switch Tab',
      tone: 'primary',
      execute: async () => {
        setBusyAction('tab');
        try {
          const res = await fetch('/api/google-sheets/config', {
            method: 'PATCH',
            headers: buildRequestHeaders(true),
            body: JSON.stringify({ sheetName: nextTab }),
          });
          const data = await res.json();
          if (!res.ok) {
            setErrorMessage(data.error || 'Could not switch worksheet tab.');
            return;
          }
          setConfig(data.config);
          setStatusMessage(`Active enrollment tab updated to "${nextTab}".`);
          await loadLiveSheetRows();
        } finally {
          setBusyAction(null);
        }
      },
    });
  };

  // Trigger Confirmation Modal: Disconnect Sheet
  const requestDisconnectSheet = () => {
    if (!config?.spreadsheetId) return;
    setConfirmDialog({
      title: 'Disconnect Unified Google Sheet?',
      description:
        'This will unlink the spreadsheet from CSC GlobalPath so you can create or connect a different sheet. Your existing Google Sheet file and rows in Google Drive will NOT be deleted.',
      details: [`Currently Linked: ${config.spreadsheetTitle}`],
      confirmLabel: 'Disconnect Sheet',
      tone: 'danger',
      execute: async () => {
        setBusyAction('disconnect');
        try {
          const res = await fetch('/api/google-sheets/config', {
            method: 'PATCH',
            headers: buildRequestHeaders(true),
            body: JSON.stringify({ disconnect: true }),
          });
          const data = await res.json();
          if (!res.ok) {
            setErrorMessage(data.error || 'Could not disconnect sheet.');
            return;
          }
          setConfig(data.config);
          setSheetPreview({ headers: [], rows: [] });
          setSheetNames([]);
          setStatusMessage('Disconnected Google Sheet configuration. Your Drive file remains untouched.');
          await loadConfigAndStats();
        } finally {
          setBusyAction(null);
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Google Sign-In Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700">
            <FileSpreadsheet className="w-4 h-4" />
            <span>Google Sheets Unified Lead Backend</span>
          </div>
          <h3 className="font-display text-xl font-bold text-[#0F294A] mt-1">
            Enroll All Leads into One Master Google Sheet
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Consolidate Website Callbacks, WhatsApp Enquiries, Counsellor Bookings, NEET Predictor, JR/SR ship, Webinars &amp; AI Chatbot leads into one sheet linked with{' '}
            <span className="font-semibold text-slate-800">{config?.linkedEmail || DEFAULT_EMAIL}</span>.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {needsAuth ? (
            <GoogleSignInButton onClick={handleGoogleLogin} loading={isLoggingIn} />
          ) : (
            <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs">
              <div className="min-w-0">
                <div className="font-semibold text-slate-900 truncate max-w-[190px]">
                  {googleUser?.email || 'Google Connected'}
                </div>
                <div className="text-[11px] text-teal-700">Google Sheets session active</div>
              </div>
              <button
                type="button"
                onClick={handleGoogleSignOut}
                title="Sign out of Google session"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
          <div className="text-xs text-slate-500">Total Captured Leads (All Channels)</div>
          <div className="font-display text-2xl font-bold text-[#0F294A] mt-1 tabular-nums">
            {stats.totalLeads}
          </div>
        </div>
        <div className="p-4 bg-teal-50/60 border border-teal-200 rounded-xl">
          <div className="text-xs text-teal-800">Enrolled in Unified Sheet</div>
          <div className="font-display text-2xl font-bold text-teal-900 mt-1 tabular-nums">
            {stats.syncedLeadsCount}
          </div>
        </div>
        <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl">
          <div className="text-xs text-amber-900">Pending Enrollment</div>
          <div className="font-display text-2xl font-bold text-amber-900 mt-1 tabular-nums">
            {stats.pendingLeadsCount}
          </div>
        </div>
      </div>

      {/* Status & Error Banners */}
      {statusMessage && (
        <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-900 flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
          <span>{statusMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Connected Unified Sheet Summary OR Setup Wizard */}
      {config?.spreadsheetId ? (
        <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-700">
                <CheckCircle2 className="w-4 h-4" />
                <span>Unified Leads Sheet Connected</span>
              </div>
              <h4 className="font-display text-lg font-bold text-[#0F294A]">
                {config.spreadsheetTitle}
              </h4>
              <div className="text-xs text-slate-600 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>
                  Tab: <strong className="text-slate-900">{config.sheetName}</strong>
                </span>
                <span>·</span>
                <span>
                  Linked Email: <strong className="text-slate-900">{config.linkedEmail}</strong> (
                  {config.emailSharedStatus})
                </span>
                {config.lastSyncedAt && (
                  <>
                    <span>·</span>
                    <span className="tabular-nums">
                      Last Enrolled: {new Date(config.lastSyncedAt).toLocaleString('en-IN')}
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {config.spreadsheetUrl && (
                <a
                  href={config.spreadsheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F294A] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  <span>Open in Google Sheets</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              <button
                type="button"
                disabled={busyAction !== null || needsAuth || stats.pendingLeadsCount === 0}
                onClick={requestEnrollPendingLeads}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-45 rounded-lg transition-colors cursor-pointer"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>
                  {busyAction === 'sync'
                    ? 'Enrolling Leads...'
                    : `Enroll Pending Leads (${stats.pendingLeadsCount})`}
                </span>
              </button>
            </div>
          </div>

          {/* Linked Email Sharing & Tab Selector Controls */}
          <div className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-6 space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Linked Email for Sheet Access
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={linkedEmail}
                    onChange={(e) => setLinkedEmail(e.target.value)}
                    placeholder="candidatesscreeningcell@gmail.com"
                    className="w-full pl-8 pr-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
                <button
                  type="button"
                  disabled={busyAction !== null || needsAuth}
                  onClick={requestShareEmail}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0F294A] hover:bg-slate-800 disabled:opacity-45 rounded-lg whitespace-nowrap cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{busyAction === 'share' ? 'Sharing...' : 'Share Access'}</span>
                </button>
              </div>
            </div>

            {sheetNames.length > 0 && (
              <div className="md:col-span-4 space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Target Worksheet Tab
                </label>
                <select
                  value={config.sheetName}
                  onChange={(e) => handleSelectTab(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  {sheetNames.map((tab) => (
                    <option key={tab} value={tab}>
                      {tab}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="md:col-span-2 flex md:justify-end">
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={requestDisconnectSheet}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-lg cursor-pointer"
              >
                <Unlink className="w-3.5 h-3.5" />
                <span>Disconnect</span>
              </button>
            </div>
          </div>

          {needsAuth && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-3">
              <span>
                Sign in with Google (recommended: <strong>{config.linkedEmail}</strong>) to enroll pending leads and view live spreadsheet rows.
              </span>
              <GoogleSignInButton onClick={handleGoogleLogin} loading={isLoggingIn} />
            </div>
          )}
        </div>
      ) : (
        <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-4">
          {needsAuth ? (
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-3">
              <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center mx-auto">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <h4 className="font-display font-bold text-base text-[#0F294A]">
                  Sign in with Google to Set Up Your Unified Leads Sheet
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Sign in directly with <strong>{DEFAULT_EMAIL}</strong> (or any Google account — we will automatically share Editor access with <strong>{DEFAULT_EMAIL}</strong>).
                </p>
              </div>
              <div className="pt-1 flex justify-center">
                <GoogleSignInButton onClick={handleGoogleLogin} loading={isLoggingIn} />
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
                <button
                  type="button"
                  onClick={() => setSetupMode('create')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                    setupMode === 'create'
                      ? 'bg-[#0F294A] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create New Unified Leads Sheet</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSetupMode('connect')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                    setupMode === 'connect'
                      ? 'bg-[#0F294A] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Link2 className="w-3.5 h-3.5" />
                  <span>Connect Existing Google Sheet</span>
                </button>
              </div>

              {setupMode === 'create' ? (
                <form onSubmit={requestCreateSheet} className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-700">
                        Master Spreadsheet Title
                      </label>
                      <input
                        type="text"
                        required
                        value={sheetTitle}
                        onChange={(e) => setSheetTitle(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-700">
                        Single Worksheet Tab Name
                      </label>
                      <input
                        type="text"
                        required
                        value={sheetTabName}
                        onChange={(e) => setSheetTabName(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-700">
                        Link &amp; Share with Email
                      </label>
                      <input
                        type="email"
                        required
                        value={linkedEmail}
                        onChange={(e) => setLinkedEmail(e.target.value)}
                        placeholder="candidatesscreeningcell@gmail.com"
                        className="w-full px-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={busyAction !== null}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-50 rounded-lg cursor-pointer"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>
                      {busyAction === 'create'
                        ? 'Creating Unified Sheet...'
                        : 'Create Master Leads Google Sheet'}
                    </span>
                  </button>
                </form>
              ) : (
                <form onSubmit={requestConnectExistingSheet} className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-700">
                        Google Sheet URL or Spreadsheet ID
                      </label>
                      <input
                        type="text"
                        required
                        value={existingSheetInput}
                        onChange={(e) => setExistingSheetInput(e.target.value)}
                        placeholder="https://docs.google.com/spreadsheets/d/..."
                        className="w-full px-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-700">
                        Linked Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={linkedEmail}
                        onChange={(e) => setLinkedEmail(e.target.value)}
                        placeholder="candidatesscreeningcell@gmail.com"
                        className="w-full px-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shareOnConnect}
                      onChange={(e) => setShareOnConnect(e.target.checked)}
                      className="rounded border-slate-300"
                    />
                    <span>Also share Editor access with {linkedEmail || DEFAULT_EMAIL}</span>
                  </label>
                  <div>
                    <button
                      type="submit"
                      disabled={busyAction !== null}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-50 rounded-lg cursor-pointer"
                    >
                      <Link2 className="w-4 h-4" />
                      <span>
                        {busyAction === 'connect' ? 'Connecting Sheet...' : 'Connect Google Sheet'}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      )}

      {/* Pending Leads Queue (Preview before enrolling) */}
      {pendingLeads.length > 0 && (
        <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="font-display font-bold text-sm text-[#0F294A]">
                Pending Leads Ready to Enroll ({stats.pendingLeadsCount})
              </h4>
              <p className="text-xs text-slate-500">
                Captured from Website Callbacks, WhatsApp Desk, Counsellor Bookings, NEET Predictor, JR/SR ship &amp; AI Chatbot.
              </p>
            </div>
            {config?.spreadsheetId && !needsAuth && (
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={requestEnrollPendingLeads}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg cursor-pointer"
              >
                Enroll All to Sheet
              </button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3 font-semibold">Candidate</th>
                  <th className="py-2 pr-3 font-semibold">Mobile / Email</th>
                  <th className="py-2 pr-3 font-semibold">Country</th>
                  <th className="py-2 pr-3 font-semibold">Source</th>
                  <th className="py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pendingLeads.slice(0, 12).map((lead) => (
                  <tr key={lead.id}>
                    <td className="py-2 pr-3 font-medium text-slate-900">{lead.name}</td>
                    <td className="py-2 pr-3 text-slate-600 tabular-nums">
                      <div>{lead.mobile}</div>
                      <div className="text-[11px] text-slate-500">{lead.email}</div>
                    </td>
                    <td className="py-2 pr-3 text-slate-700">{lead.preferredCountry}</td>
                    <td className="py-2 pr-3 text-slate-600">{lead.source}</td>
                    <td className="py-2 text-amber-800 font-medium">Pending Sheet Sync</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Live Google Sheet Rows Preview */}
      {config?.spreadsheetId && !needsAuth && (
        <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2">
              <Table2 className="w-4 h-4 text-teal-700" />
              <h4 className="font-display font-bold text-sm text-[#0F294A]">
                Live Google Sheet Preview ({config.sheetName})
              </h4>
            </div>
            <button
              type="button"
              disabled={loadingPreview}
              onClick={loadLiveSheetRows}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingPreview ? 'animate-spin' : ''}`} />
              <span>{loadingPreview ? 'Refreshing...' : 'Refresh Sheet Rows'}</span>
            </button>
          </div>

          {sheetPreview.rows.length === 0 ? (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
              No lead rows written to <strong>{config.sheetName}</strong> yet. Click{' '}
              <strong>Enroll Pending Leads</strong> above to populate your sheet.
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-[11px] border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    {sheetPreview.headers.slice(0, 10).map((col, idx) => (
                      <th key={idx} className="py-2 px-2.5 font-semibold whitespace-nowrap">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {sheetPreview.rows.slice(-20).reverse().map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50/70">
                      {sheetPreview.headers.slice(0, 10).map((_, cIdx) => (
                        <td key={cIdx} className="py-2 px-2.5 whitespace-nowrap tabular-nums">
                          {row[cIdx] || '—'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Mandatory Explicit User Confirmation Modal before Mutating Google Workspace Data */}
      {confirmDialog && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-[#0F294A] text-white">
              <h4 className="font-display font-bold text-base">{confirmDialog.title}</h4>
            </div>
            <div className="p-5 space-y-4 text-xs text-slate-700">
              <p className="leading-relaxed">{confirmDialog.description}</p>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                {confirmDialog.details.map((line, i) => (
                  <div key={i} className="text-slate-800 font-medium break-all">
                    • {line}
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmDialog(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={runConfirmedAction}
                  className={`px-4 py-2 text-xs font-semibold text-white rounded-lg cursor-pointer ${
                    confirmDialog.tone === 'danger'
                      ? 'bg-rose-700 hover:bg-rose-800'
                      : 'bg-teal-700 hover:bg-teal-800'
                  }`}
                >
                  {confirmDialog.confirmLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
