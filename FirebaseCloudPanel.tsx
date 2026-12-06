import {
  CheckCircle2,
  Cloud,
  CloudUpload,
  Database,
  ExternalLink,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { useEffect, useMemo, useState } from 'react';
import { useFirebase } from '../contexts/FirebaseContext';
import {
  ALLOWED_APPT_MODES,
  ALLOWED_APPT_STATUSES,
  ALLOWED_APP_STAGES,
  ALLOWED_LEAD_SOURCES,
  ALLOWED_LEAD_STATUSES,
  ALLOWED_VISA_MILESTONES,
  FIREBASE_CONSOLE_DATA_URL,
  FIREBASE_PROJECT_ID,
  FIRESTORE_DATABASE_ID,
  OperationType,
  db,
  handleFirestoreError,
  sanitizeEmail,
  sanitizeFirestoreId,
  sanitizeMobile,
  truncateText,
} from '../lib/firebase';
import type {
  Appointment,
  CountryCategory,
  LeadRecord,
  StudentApplication,
  University,
} from '../types/csc';

interface CloudLeadDoc {
  id: string;
  ownerId: string;
  name: string;
  mobile: string;
  email: string;
  preferredCountry: string;
  source: string;
  whatsappOptIn: boolean;
  status: string;
  notes: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

interface CloudApplicationDoc {
  id: string;
  ownerId: string;
  studentName: string;
  universityId: string;
  universityName: string;
  country: string;
  stage: string;
  visaMilestone: string;
  createdAt?: Timestamp | null;
}

interface CloudAppointmentDoc {
  id: string;
  ownerId: string;
  studentName: string;
  studentEmail: string;
  studentMobile: string;
  counsellorId: string;
  counsellorName: string;
  date: string;
  slotIST: string;
  mode: string;
  status: string;
  createdAt?: Timestamp | null;
}

interface CloudSnapshotDoc {
  id: string;
  syncedByUid: string;
  syncedByEmail: string;
  totalUniversities: number;
  totalCountries: number;
  totalLeads: number;
  totalApplications: number;
  totalAppointments: number;
  notes: string;
  createdAt?: Timestamp | null;
}

interface FirebaseCloudPanelProps {
  universities: University[];
  countries: CountryCategory[];
  adminToken: string | null;
  localLeads?: LeadRecord[];
  localApplications?: StudentApplication[];
  localAppointments?: Appointment[];
  onSyncNotice?: (msg: string) => void;
}

function formatTs(ts?: Timestamp | null): string {
  if (!ts || typeof ts.toDate !== 'function') return 'Just now';
  return ts.toDate().toLocaleString('en-IN');
}

export function FirebaseCloudPanel({
  universities,
  countries,
  adminToken,
  localLeads,
  localApplications,
  localAppointments,
  onSyncNotice,
}: FirebaseCloudPanelProps) {
  const {
    firebaseUser,
    authReady,
    isFirebaseAdmin,
    authError,
    signingIn,
    signInWithGoogle,
    signOutFirebase,
  } = useFirebase();

  const [activeCollection, setActiveCollection] = useState<
    'leads' | 'applications' | 'appointments' | 'snapshots'
  >('leads');
  const [searchTerm, setSearchTerm] = useState('');
  const [cloudLeads, setCloudLeads] = useState<CloudLeadDoc[]>([]);
  const [cloudApps, setCloudApps] = useState<CloudApplicationDoc[]>([]);
  const [cloudAppts, setCloudAppts] = useState<CloudAppointmentDoc[]>([]);
  const [cloudSnapshots, setCloudSnapshots] = useState<CloudSnapshotDoc[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [panelError, setPanelError] = useState<string | null>(null);

  // Quick Add Cloud Lead form state
  const [newName, setNewName] = useState('');
  const [newMobile, setNewMobile] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newCountry, setNewCountry] = useState<string>('India');
  const [newNotes, setNewNotes] = useState('');
  const [savingLead, setSavingLead] = useState(false);

  // Attach real-time Firestore listeners ONLY when authReady && firebaseUser && emailVerified
  useEffect(() => {
    if (!authReady || !firebaseUser || !firebaseUser.emailVerified) {
      setCloudLeads([]);
      setCloudApps([]);
      setCloudAppts([]);
      setCloudSnapshots([]);
      return;
    }

    const uid = firebaseUser.uid;
    const leadsQuery = isFirebaseAdmin
      ? query(collection(db, 'leads'))
      : query(collection(db, 'leads'), where('ownerId', '==', uid));
    const appsQuery = isFirebaseAdmin
      ? query(collection(db, 'applications'))
      : query(collection(db, 'applications'), where('ownerId', '==', uid));
    const apptsQuery = isFirebaseAdmin
      ? query(collection(db, 'appointments'))
      : query(collection(db, 'appointments'), where('ownerId', '==', uid));

    const unsubLeads = onSnapshot(
      leadsQuery,
      (snap) => {
        setCloudLeads(snap.docs.map((d) => d.data() as CloudLeadDoc));
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'leads');
        } catch (wrapped) {
          setPanelError(wrapped instanceof Error ? wrapped.message : String(wrapped));
        }
      }
    );

    const unsubApps = onSnapshot(
      appsQuery,
      (snap) => {
        setCloudApps(snap.docs.map((d) => d.data() as CloudApplicationDoc));
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'applications');
        } catch (wrapped) {
          setPanelError(wrapped instanceof Error ? wrapped.message : String(wrapped));
        }
      }
    );

    const unsubAppts = onSnapshot(
      apptsQuery,
      (snap) => {
        setCloudAppts(snap.docs.map((d) => d.data() as CloudAppointmentDoc));
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'appointments');
        } catch (wrapped) {
          setPanelError(wrapped instanceof Error ? wrapped.message : String(wrapped));
        }
      }
    );

    let unsubSnapshots: (() => void) | undefined;
    if (isFirebaseAdmin) {
      unsubSnapshots = onSnapshot(
        query(collection(db, 'catalogSnapshots')),
        (snap) => {
          setCloudSnapshots(snap.docs.map((d) => d.data() as CloudSnapshotDoc));
        },
        (error) => {
          try {
            handleFirestoreError(error, OperationType.LIST, 'catalogSnapshots');
          } catch (wrapped) {
            setPanelError(wrapped instanceof Error ? wrapped.message : String(wrapped));
          }
        }
      );
    }

    return () => {
      unsubLeads();
      unsubApps();
      unsubAppts();
      if (unsubSnapshots) unsubSnapshots();
    };
  }, [authReady, firebaseUser, isFirebaseAdmin]);

  const handleSyncBackendToFirestore = async () => {
    if (!firebaseUser || !firebaseUser.emailVerified) {
      setPanelError('Please sign in with your verified Google account first.');
      return;
    }

    setSyncing(true);
    setPanelError(null);
    setStatusMessage(null);

    try {
      let leadsToSync = localLeads || [];
      let appsToSync = localApplications || [];
      let apptsToSync = localAppointments || [];

      if (adminToken && leadsToSync.length === 0) {
        const res = await fetch('/api/portal/admin', {
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        if (res.ok) {
          const data = await res.json();
          leadsToSync = data.leads || [];
          appsToSync = data.applications || [];
          apptsToSync = data.appointments || [];
        }
      }

      const ownerUid = sanitizeFirestoreId(firebaseUser.uid, 'usr');
      const batch = writeBatch(db);
      let writtenCount = 0;

      // Sync up to 150 leads
      for (const lead of leadsToSync.slice(0, 150)) {
        const docId = sanitizeFirestoreId(lead.id, 'lead');
        const safeSource = (ALLOWED_LEAD_SOURCES as readonly string[]).includes(lead.source)
          ? lead.source
          : 'Cloud Sync';
        const safeStatus =
          isFirebaseAdmin && (ALLOWED_LEAD_STATUSES as readonly string[]).includes(lead.status)
            ? lead.status
            : 'New';

        batch.set(doc(db, 'leads', docId), {
          id: docId,
          ownerId: ownerUid,
          name: truncateText(lead.name, 120, 'Student Enquiry'),
          mobile: sanitizeMobile(lead.mobile),
          email: sanitizeEmail(lead.email),
          preferredCountry: truncateText(lead.preferredCountry, 64, 'India'),
          source: safeSource,
          whatsappOptIn: Boolean(lead.whatsappOptIn),
          status: safeStatus,
          notes: truncateText(lead.notes, 1000, ''),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        writtenCount += 1;
      }

      // Sync up to 150 applications
      for (const appItem of appsToSync.slice(0, 150)) {
        const docId = sanitizeFirestoreId(appItem.id, 'app');
        const safeStage =
          isFirebaseAdmin && (ALLOWED_APP_STAGES as readonly string[]).includes(appItem.stage)
            ? appItem.stage
            : 'New Enquiry';
        const safeVisa =
          isFirebaseAdmin &&
          (ALLOWED_VISA_MILESTONES as readonly string[]).includes(appItem.visaMilestone)
            ? appItem.visaMilestone
            : 'Not Started';

        batch.set(doc(db, 'applications', docId), {
          id: docId,
          ownerId: ownerUid,
          studentName: truncateText(appItem.studentName, 120, 'Student'),
          universityId: sanitizeFirestoreId(appItem.universityId, 'uni'),
          universityName: truncateText(appItem.universityName, 220, 'University'),
          country: truncateText(appItem.country, 64, 'India'),
          stage: safeStage,
          visaMilestone: safeVisa,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        writtenCount += 1;
      }

      // Sync up to 150 appointments
      for (const appt of apptsToSync.slice(0, 150)) {
        const docId = sanitizeFirestoreId(appt.id, 'apt');
        const safeMode = (ALLOWED_APPT_MODES as readonly string[]).includes(appt.mode)
          ? appt.mode
          : 'Video Meeting';
        const safeStatus =
          isFirebaseAdmin && (ALLOWED_APPT_STATUSES as readonly string[]).includes(appt.status)
            ? appt.status
            : 'Confirmed';

        batch.set(doc(db, 'appointments', docId), {
          id: docId,
          ownerId: ownerUid,
          studentName: truncateText(appt.studentName, 120, 'Student'),
          studentEmail: sanitizeEmail(appt.studentEmail),
          studentMobile: sanitizeMobile(appt.studentMobile),
          counsellorId: sanitizeFirestoreId(appt.counsellorId, 'coun'),
          counsellorName: truncateText(appt.counsellorName, 120, 'CSC Counsellor'),
          date: truncateText(appt.date, 20, '2026-12-01'),
          slotIST: truncateText(appt.slotIST, 40, '11:00 AM IST'),
          mode: safeMode,
          status: safeStatus,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        writtenCount += 1;
      }

      // Save catalog backup snapshot (Admin only)
      if (isFirebaseAdmin) {
        const snapId = `snap-${Date.now()}`;
        batch.set(doc(db, 'catalogSnapshots', snapId), {
          id: snapId,
          syncedByUid: ownerUid,
          syncedByEmail: sanitizeEmail(firebaseUser.email),
          totalUniversities: Math.min(universities.length, 50000),
          totalCountries: Math.min(countries.length, 250),
          totalLeads: Math.max(leadsToSync.length, cloudLeads.length),
          totalApplications: Math.max(appsToSync.length, cloudApps.length),
          totalAppointments: Math.max(apptsToSync.length, cloudAppts.length),
          notes: truncateText(
            `Cloud Firestore backup synced with ${universities.length} verified colleges across ${countries.length} countries.`,
            500
          ),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        writtenCount += 1;
      }

      if (writtenCount === 0) {
        setStatusMessage(
          'Sign in to Admin Portal or add a cloud record below to sync backend CRM records into Firestore.'
        );
      } else {
        await batch.commit();
        const msg = `Synced ${writtenCount} cloud record(s) permanently to Firebase Firestore.`;
        setStatusMessage(msg);
        onSyncNotice?.(msg);
      }
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, 'batch-sync');
      } catch (wrapped) {
        setPanelError(wrapped instanceof Error ? wrapped.message : String(wrapped));
      }
    } finally {
      setSyncing(false);
    }
  };

  const handleCreateCloudLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    setSavingLead(true);
    setPanelError(null);
    setStatusMessage(null);

    const leadId = sanitizeFirestoreId(`lead-${Date.now()}`);
    const ownerUid = sanitizeFirestoreId(firebaseUser.uid, 'usr');

    try {
      await setDoc(doc(db, 'leads', leadId), {
        id: leadId,
        ownerId: ownerUid,
        name: truncateText(newName, 120, 'Student'),
        mobile: sanitizeMobile(newMobile),
        email: sanitizeEmail(newEmail),
        preferredCountry: truncateText(newCountry, 64, 'India'),
        source: 'Cloud Sync',
        whatsappOptIn: true,
        status: 'New',
        notes: truncateText(newNotes, 1000, ''),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNewName('');
      setNewMobile('');
      setNewEmail('');
      setNewNotes('');
      setStatusMessage('Lead saved permanently to Firebase Firestore.');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, `leads/${leadId}`);
      } catch (wrapped) {
        setPanelError(wrapped instanceof Error ? wrapped.message : String(wrapped));
      }
    } finally {
      setSavingLead(false);
    }
  };

  const handleUpdateLeadStatus = async (lead: CloudLeadDoc, nextStatus: string) => {
    if (!isFirebaseAdmin) return;
    setPanelError(null);
    try {
      await updateDoc(doc(db, 'leads', lead.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `leads/${lead.id}`);
      } catch (wrapped) {
        setPanelError(wrapped instanceof Error ? wrapped.message : String(wrapped));
      }
    }
  };

  const handleDeleteLead = async (leadId: string) => {
    if (!isFirebaseAdmin) return;
    setPanelError(null);
    try {
      await deleteDoc(doc(db, 'leads', leadId));
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `leads/${leadId}`);
      } catch (wrapped) {
        setPanelError(wrapped instanceof Error ? wrapped.message : String(wrapped));
      }
    }
  };

  const q = searchTerm.trim().toLowerCase();

  const filteredLeads = useMemo(
    () =>
      cloudLeads.filter(
        (l) =>
          !q ||
          l.name.toLowerCase().includes(q) ||
          l.email.toLowerCase().includes(q) ||
          l.mobile.toLowerCase().includes(q) ||
          l.preferredCountry.toLowerCase().includes(q) ||
          l.status.toLowerCase().includes(q) ||
          l.notes.toLowerCase().includes(q)
      ),
    [cloudLeads, q]
  );

  const filteredApps = useMemo(
    () =>
      cloudApps.filter(
        (a) =>
          !q ||
          a.studentName.toLowerCase().includes(q) ||
          a.universityName.toLowerCase().includes(q) ||
          a.country.toLowerCase().includes(q) ||
          a.stage.toLowerCase().includes(q)
      ),
    [cloudApps, q]
  );

  const filteredAppts = useMemo(
    () =>
      cloudAppts.filter(
        (a) =>
          !q ||
          a.studentName.toLowerCase().includes(q) ||
          a.studentEmail.toLowerCase().includes(q) ||
          a.counsellorName.toLowerCase().includes(q) ||
          a.status.toLowerCase().includes(q)
      ),
    [cloudAppts, q]
  );

  return (
    <div className="space-y-6">
      {/* Header Summary Card */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-teal-800">
            <Database className="w-4 h-4" />
            <span>Firebase Cloud Firestore — Permanent Backend Database</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
            Project <span className="font-mono font-semibold text-slate-800">{FIREBASE_PROJECT_ID}</span> · Database{' '}
            <span className="font-mono font-semibold text-slate-800">{FIRESTORE_DATABASE_ID}</span>. All cloud leads,
            applications, appointments, and catalog backup snapshots persist securely with verified Google Sign-In and
            strict Firestore security rules.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href={FIREBASE_CONSOLE_DATA_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F294A] bg-white border border-slate-300 rounded-lg hover:bg-slate-100 whitespace-nowrap"
          >
            <span>Open Firebase Console</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          {firebaseUser ? (
            <button
              type="button"
              onClick={() => void signOutFirebase()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-700 bg-white border border-rose-200 rounded-lg hover:bg-rose-50 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out ({firebaseUser.email})</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={!authReady || signingIn}
              onClick={() => void signInWithGoogle()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F294A] rounded-lg hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
            >
              <Cloud className="w-3.5 h-3.5" />
              <span>{signingIn ? 'Signing in...' : 'Sign In with Google'}</span>
            </button>
          )}
        </div>
      </div>

      {(authError || panelError) && (
        <div className="p-3.5 text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-xl break-words">
          {authError || panelError}
        </div>
      )}

      {statusMessage && (
        <div className="p-3.5 text-xs text-teal-900 bg-teal-50 border border-teal-200 rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {!firebaseUser ? (
        <div className="p-8 text-center bg-white border border-slate-200 rounded-xl space-y-3">
          <ShieldCheck className="w-8 h-8 text-teal-700 mx-auto" />
          <h3 className="font-display font-bold text-base text-[#0F294A]">
            Sign In with Google to Search &amp; Sync Your Cloud Backend Data
          </h3>
          <p className="text-xs text-slate-600 max-w-lg mx-auto leading-relaxed">
            Sign in with your verified Google account (admin account <span className="font-mono">oli4u.ai@gmail.com</span>{' '}
            gets full CRM read/search/backup access across all collections; student accounts see only their own records).
          </p>
          <button
            type="button"
            disabled={!authReady || signingIn}
            onClick={() => void signInWithGoogle()}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 disabled:opacity-50 cursor-pointer"
          >
            <Cloud className="w-4 h-4" />
            <span>{signingIn ? 'Connecting Google Account...' : 'Sign In with Google'}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Action Strip: Sync + Real-Time Search */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search cloud leads, student names, phone, email, country, or university..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <button
              type="button"
              disabled={syncing}
              onClick={() => void handleSyncBackendToFirestore()}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              <CloudUpload className="w-3.5 h-3.5" />
              <span>{syncing ? 'Syncing to Cloud...' : 'Sync Backend Data to Firestore'}</span>
            </button>
          </div>

          {/* Collection Switcher */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'leads', label: `Cloud Leads (${cloudLeads.length})` },
                { id: 'applications', label: `Applications (${cloudApps.length})` },
                { id: 'appointments', label: `Appointments (${cloudAppts.length})` },
                ...(isFirebaseAdmin
                  ? [{ id: 'snapshots' as const, label: `Catalog Backups (${cloudSnapshots.length})` }]
                  : []),
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCollection(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer transition-colors ${
                  activeCollection === tab.id
                    ? 'bg-[#0F294A] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Collection Views */}
          {activeCollection === 'leads' && (
            <div className="space-y-4">
              {/* Quick Add Cloud Lead */}
              <form
                onSubmit={handleCreateCloudLead}
                className="bg-slate-50 border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 items-end"
              >
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Student Name"
                  className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                />
                <input
                  type="tel"
                  required
                  maxLength={32}
                  value={newMobile}
                  onChange={(e) => setNewMobile(e.target.value)}
                  placeholder="Mobile (+91...)"
                  className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                />
                <input
                  type="email"
                  required
                  maxLength={200}
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="Email Address"
                  className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                />
                <select
                  value={newCountry}
                  onChange={(e) => setNewCountry(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                >
                  {countries.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  maxLength={1000}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Notes (optional)"
                  className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                />
                <button
                  type="submit"
                  disabled={savingLead}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0F294A] rounded-lg hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{savingLead ? 'Saving...' : 'Save Cloud Lead'}</span>
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="px-3.5 py-2.5 font-semibold">Student</th>
                      <th className="px-3.5 py-2.5 font-semibold">Contact</th>
                      <th className="px-3.5 py-2.5 font-semibold">Country</th>
                      <th className="px-3.5 py-2.5 font-semibold">Status</th>
                      <th className="px-3.5 py-2.5 font-semibold">Saved At</th>
                      {isFirebaseAdmin && <th className="px-3.5 py-2.5 font-semibold text-right">Action</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredLeads.length === 0 ? (
                      <tr>
                        <td colSpan={isFirebaseAdmin ? 6 : 5} className="px-4 py-8 text-center text-slate-500">
                          No cloud leads found yet. Click “Sync Backend Data to Firestore” or add a lead above.
                        </td>
                      </tr>
                    ) : (
                      filteredLeads.map((lead) => (
                        <tr key={lead.id} className="hover:bg-slate-50/70">
                          <td className="px-3.5 py-2.5">
                            <div className="font-semibold text-slate-900">{lead.name}</div>
                            {lead.notes && (
                              <div className="text-[11px] text-slate-500 max-w-xs truncate">{lead.notes}</div>
                            )}
                          </td>
                          <td className="px-3.5 py-2.5 font-mono text-[11px] text-slate-700">
                            <div>{lead.mobile}</div>
                            <div className="text-slate-500">{lead.email}</div>
                          </td>
                          <td className="px-3.5 py-2.5 text-slate-700">{lead.preferredCountry}</td>
                          <td className="px-3.5 py-2.5">
                            {isFirebaseAdmin ? (
                              <select
                                value={lead.status}
                                onChange={(e) => void handleUpdateLeadStatus(lead, e.target.value)}
                                className="px-2 py-1 text-[11px] bg-white border border-slate-300 rounded-md"
                              >
                                {ALLOWED_LEAD_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <span className="font-medium text-teal-800">{lead.status}</span>
                            )}
                          </td>
                          <td className="px-3.5 py-2.5 text-[11px] text-slate-500 tabular-nums">
                            {formatTs(lead.createdAt)}
                          </td>
                          {isFirebaseAdmin && (
                            <td className="px-3.5 py-2.5 text-right">
                              <button
                                type="button"
                                onClick={() => void handleDeleteLead(lead.id)}
                                aria-label={`Delete ${lead.name}`}
                                className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-md cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeCollection === 'applications' && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-3.5 py-2.5 font-semibold">Student</th>
                    <th className="px-3.5 py-2.5 font-semibold">University</th>
                    <th className="px-3.5 py-2.5 font-semibold">Country</th>
                    <th className="px-3.5 py-2.5 font-semibold">Stage</th>
                    <th className="px-3.5 py-2.5 font-semibold">Visa Milestone</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredApps.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                        No cloud applications synced yet.
                      </td>
                    </tr>
                  ) : (
                    filteredApps.map((app) => (
                      <tr key={app.id} className="hover:bg-slate-50/70">
                        <td className="px-3.5 py-2.5 font-semibold text-slate-900">{app.studentName}</td>
                        <td className="px-3.5 py-2.5 text-slate-700">{app.universityName}</td>
                        <td className="px-3.5 py-2.5 text-slate-700">{app.country}</td>
                        <td className="px-3.5 py-2.5 text-teal-800 font-medium">{app.stage}</td>
                        <td className="px-3.5 py-2.5 text-slate-600">{app.visaMilestone}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeCollection === 'appointments' && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-3.5 py-2.5 font-semibold">Student</th>
                    <th className="px-3.5 py-2.5 font-semibold">Counsellor</th>
                    <th className="px-3.5 py-2.5 font-semibold">Schedule</th>
                    <th className="px-3.5 py-2.5 font-semibold">Mode</th>
                    <th className="px-3.5 py-2.5 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAppts.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                        No cloud appointments synced yet.
                      </td>
                    </tr>
                  ) : (
                    filteredAppts.map((apt) => (
                      <tr key={apt.id} className="hover:bg-slate-50/70">
                        <td className="px-3.5 py-2.5">
                          <div className="font-semibold text-slate-900">{apt.studentName}</div>
                          <div className="text-[11px] text-slate-500">{apt.studentMobile}</div>
                        </td>
                        <td className="px-3.5 py-2.5 text-slate-700">{apt.counsellorName}</td>
                        <td className="px-3.5 py-2.5 font-mono text-[11px] text-slate-700">
                          {apt.date} · {apt.slotIST}
                        </td>
                        <td className="px-3.5 py-2.5 text-slate-700">{apt.mode}</td>
                        <td className="px-3.5 py-2.5 font-medium text-teal-800">{apt.status}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeCollection === 'snapshots' && isFirebaseAdmin && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {cloudSnapshots.length === 0 ? (
                <div className="col-span-full p-8 text-center bg-white border border-slate-200 rounded-xl text-xs text-slate-500">
                  No catalog backup snapshots yet. Click “Sync Backend Data to Firestore” above to create one.
                </div>
              ) : (
                cloudSnapshots.map((snap) => (
                  <div key={snap.id} className="p-4 bg-white border border-slate-200 rounded-xl space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-[#0F294A]">{snap.id}</span>
                      <span className="text-[11px] text-slate-500">{formatTs(snap.createdAt)}</span>
                    </div>
                    <p className="text-xs text-slate-600">{snap.notes}</p>
                    <div className="flex flex-wrap gap-3 text-[11px] font-mono text-teal-800 tabular-nums pt-1">
                      <span>{snap.totalUniversities} Universities</span>
                      <span>·</span>
                      <span>{snap.totalCountries} Countries</span>
                      <span>·</span>
                      <span>{snap.totalLeads} Leads</span>
                      <span>·</span>
                      <span>{snap.totalApplications} Apps</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
