import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type {
  Appointment,
  AuditLogEntry,
  CommissionRecord,
  Counsellor,
  FeeSyncConfig,
  FeeSyncRun,
  GoogleSheetsLeadConfig,
  KnowledgeArticle,
  LeadRecord,
  NmcSyncConfig,
  NmcSyncRun,
  StudentApplication,
  University,
  UserProfile,
  Webinar,
} from '../src/types/csc.ts';
import { DEFAULT_FEE_SYNC_CONFIG, hydrateUniversityFeeMetadata } from './feeSyncEngine.ts';
import { DEFAULT_GOOGLE_SHEETS_CONFIG } from './googleSheetsEngine.ts';
import { DEFAULT_NMC_SYNC_CONFIG } from './nmcLiveSyncEngine.ts';
import {
  SEED_APPLICATIONS,
  SEED_APPOINTMENTS,
  SEED_ARTICLES,
  SEED_COMMISSIONS,
  SEED_COUNSELLORS,
  SEED_LEADS,
  SEED_UNIVERSITIES,
  SEED_WEBINARS,
} from './seedData.ts';

export interface StoredUser extends UserProfile {
  passwordHash: string;
}

export interface CSCDataStore {
  users: StoredUser[];
  universities: University[];
  counsellors: Counsellor[];
  appointments: Appointment[];
  applications: StudentApplication[];
  leads: LeadRecord[];
  commissions: CommissionRecord[];
  webinars: Webinar[];
  articles: KnowledgeArticle[];
  auditLogs: AuditLogEntry[];
  feeSyncConfig: FeeSyncConfig;
  feeSyncHistory: FeeSyncRun[];
  nmcSyncConfig: NmcSyncConfig;
  nmcSyncHistory: NmcSyncRun[];
  googleSheetsConfig: GoogleSheetsLeadConfig;
  adminClaimHash?: string;
}

function resolveWritableDataDir(): string {
  const appRoot = process.env.CSC_APP_ROOT || process.cwd();
  const preferredDir = process.env.CSC_DATA_DIR || path.resolve(appRoot, 'data');
  try {
    if (!fs.existsSync(preferredDir)) {
      fs.mkdirSync(preferredDir, { recursive: true });
    }
    fs.accessSync(preferredDir, fs.constants.W_OK);
    return preferredDir;
  } catch {
    const fallbackDir = path.join(os.tmpdir(), 'csc-globalpath-data');
    try {
      if (!fs.existsSync(fallbackDir)) {
        fs.mkdirSync(fallbackDir, { recursive: true });
      }
    } catch {
      // Keep in-memory fallback if temp dir is also restricted
    }
    return fallbackDir;
  }
}

const DATA_DIR = resolveWritableDataDir();
const DATA_FILE = path.join(DATA_DIR, 'csc_globalpath.json');

// Session HMAC key in memory (or env) — never written to disk or exposed to browser
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

export function hashSecret(raw: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(raw, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifySecret(raw: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(raw, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export interface SessionPayload {
  userId: string;
  role: UserProfile['role'];
  exp: number;
}

export function signSessionToken(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.userId || !parsed.role || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function createInitialStore(): CSCDataStore {
  const now = new Date().toISOString();
  const sampleUsers: StoredUser[] = [
    {
      id: 'usr-student-demo',
      role: 'student',
      cscStudentId: 'CSC-2026-4812',
      fullName: 'Ananya Sharma',
      email: 'ananya.sharma@example.in',
      mobile: '+91 98765 43210',
      emailVerified: true,
      mobileVerified: true,
      dateOfBirth: '2007-04-19',
      stateCity: 'Pune, Maharashtra',
      neetScore: '412',
      neetYear: '2026',
      class10Marks: '94.2%',
      class12Marks: '91.6% PCB',
      academicBackground: 'CBSE Science (PCB)',
      preferredCountry: 'Russia',
      preferredCourse: 'MBBS / General Medicine (6 Years)',
      annualBudgetINR: 600000,
      preferredIntake: 'September Intake',
      parentConsentGranted: true,
      shortlistedUniversityIds: ['uni-kazan-state', 'uni-tbilisi-state'],
      createdAt: now,
      passwordHash: '', // Sandbox-only profile unless user sets password via registration
    },
    {
      id: 'usr-parent-demo',
      role: 'parent',
      fullName: 'Rajendra Sharma (Parent)',
      email: 'rajendra.sharma@example.in',
      mobile: '+91 98765 43211',
      emailVerified: true,
      mobileVerified: true,
      stateCity: 'Pune, Maharashtra',
      linkedStudentId: 'CSC-2026-4812',
      createdAt: now,
      passwordHash: '',
    },
    {
      id: 'usr-agent-demo',
      role: 'agent',
      agentCode: 'CSC-AGT-1042',
      agentStatus: 'Approved',
      fullName: 'Rajeshwari Education Associates',
      organization: 'Rajeshwari Education Associates, Nagpur',
      email: 'partner.nagpur@example.in',
      mobile: '+91 98230 55443',
      emailVerified: true,
      mobileVerified: true,
      stateCity: 'Nagpur, Maharashtra',
      createdAt: now,
      passwordHash: '',
    },
    {
      id: 'usr-admin-root',
      role: 'admin',
      fullName: 'CSC Admissions Operations Head',
      email: 'operations@cscglobalpath.in',
      mobile: '+91 40 2345 6789',
      emailVerified: true,
      mobileVerified: true,
      stateCity: 'Hyderabad, Telangana',
      createdAt: now,
      passwordHash: '',
    },
    {
      id: 'usr-ceo-root',
      role: 'ceo',
      fullName: 'G. Prasad (Founder & Director)',
      email: 'director@cscglobalpath.in',
      mobile: '+91 40 2345 6700',
      emailVerified: true,
      mobileVerified: true,
      stateCity: 'Hyderabad, Telangana',
      createdAt: now,
      passwordHash: '',
    },
  ];

  return {
    users: sampleUsers,
    universities: SEED_UNIVERSITIES,
    counsellors: SEED_COUNSELLORS,
    appointments: SEED_APPOINTMENTS,
    applications: SEED_APPLICATIONS,
    leads: SEED_LEADS,
    commissions: SEED_COMMISSIONS,
    webinars: SEED_WEBINARS,
    articles: SEED_ARTICLES,
    feeSyncConfig: { ...DEFAULT_FEE_SYNC_CONFIG },
    feeSyncHistory: [],
    nmcSyncConfig: { ...DEFAULT_NMC_SYNC_CONFIG },
    nmcSyncHistory: [],
    googleSheetsConfig: { ...DEFAULT_GOOGLE_SHEETS_CONFIG },
    auditLogs: [
      {
        id: 'aud-1',
        actorId: 'system',
        actorRole: 'system',
        action: 'PLATFORM_INITIALIZED',
        target: 'CSC GlobalPath Verified Registry',
        timestamp: now,
      },
    ],
  };
}

let cachedStore: CSCDataStore | null = null;

export function getStore(): CSCDataStore {
  if (cachedStore) return cachedStore;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(DATA_FILE)) {
    try {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw) as CSCDataStore;
      let mutated = false;
      for (const seedUni of SEED_UNIVERSITIES) {
        const existing = parsed.universities.find((u) => u.id === seedUni.id);
        if (!existing) {
          parsed.universities.push(seedUni);
          mutated = true;
        } else {
          if (seedUni.establishedYear && !existing.establishedYear) {
            existing.establishedYear = seedUni.establishedYear;
            mutated = true;
          }
          if (seedUni.imageUrl && !existing.imageUrl) {
            existing.imageUrl = seedUni.imageUrl;
            mutated = true;
          }
          if (seedUni.state && !existing.state) {
            existing.state = seedUni.state;
            mutated = true;
          }
          if (seedUni.managementType && !existing.managementType) {
            existing.managementType = seedUni.managementType;
            mutated = true;
          }
          if (seedUni.nmcStatus && !existing.nmcStatus) {
            existing.nmcStatus = seedUni.nmcStatus;
            mutated = true;
          }
          if (seedUni.accreditationBody && !existing.accreditationBody) {
            existing.accreditationBody = seedUni.accreditationBody;
            mutated = true;
          }
          if (seedUni.annualMbbsSeats && !existing.annualMbbsSeats) {
            existing.annualMbbsSeats = seedUni.annualMbbsSeats;
            mutated = true;
          }
          if (seedUni.affiliatingUniversity && !existing.affiliatingUniversity) {
            existing.affiliatingUniversity = seedUni.affiliatingUniversity;
            mutated = true;
          }
        }
      }
      if (!parsed.feeSyncConfig) {
        parsed.feeSyncConfig = { ...DEFAULT_FEE_SYNC_CONFIG };
        mutated = true;
      }
      if (!Array.isArray(parsed.feeSyncHistory)) {
        parsed.feeSyncHistory = [];
        mutated = true;
      }
      if (!parsed.googleSheetsConfig) {
        parsed.googleSheetsConfig = { ...DEFAULT_GOOGLE_SHEETS_CONFIG };
        mutated = true;
      }
      if (!parsed.nmcSyncConfig) {
        parsed.nmcSyncConfig = { ...DEFAULT_NMC_SYNC_CONFIG };
        mutated = true;
      }
      if (!Array.isArray(parsed.nmcSyncHistory)) {
        parsed.nmcSyncHistory = [];
        mutated = true;
      }
      for (const uni of parsed.universities) {
        if (hydrateUniversityFeeMetadata(uni)) {
          mutated = true;
        }
      }
      for (const seedCounsellor of SEED_COUNSELLORS) {
        const existing = parsed.counsellors.find((c) => c.id === seedCounsellor.id);
        if (existing) {
          if (seedCounsellor.photoUrl && existing.photoUrl !== seedCounsellor.photoUrl) {
            existing.photoUrl = seedCounsellor.photoUrl;
            mutated = true;
          }
          if (existing.id === 'coun-anjali' && existing.name !== seedCounsellor.name) {
            existing.name = seedCounsellor.name;
            mutated = true;
          }
          if (existing.id === 'coun-anjali' && existing.experienceYears !== seedCounsellor.experienceYears) {
            existing.experienceYears = seedCounsellor.experienceYears;
            mutated = true;
          }
          if (existing.id === 'coun-anjali' && existing.officeCity !== seedCounsellor.officeCity) {
            existing.officeCity = seedCounsellor.officeCity;
            mutated = true;
          }
          if (existing.id === 'coun-prasad' && existing.qualification !== seedCounsellor.qualification) {
            existing.qualification = seedCounsellor.qualification;
            mutated = true;
          }
          if (
            (existing.id === 'coun-prasad' || existing.id === 'coun-anjali') &&
            existing.languages.join(',') !== seedCounsellor.languages.join(',')
          ) {
            existing.languages = [...seedCounsellor.languages];
            mutated = true;
          }
          if ((existing.id === 'coun-prasad' || existing.id === 'coun-anjali') && seedCounsellor.reviews[0]) {
            const existingRev = existing.reviews.find((r) => r.id === seedCounsellor.reviews[0].id);
            const seedRev = seedCounsellor.reviews[0];
            if (
              existingRev &&
              (existingRev.studentName !== seedRev.studentName ||
                existingRev.city !== seedRev.city ||
                existingRev.admittedUniversity !== seedRev.admittedUniversity)
            ) {
              existingRev.studentName = seedRev.studentName;
              existingRev.city = seedRev.city;
              existingRev.admittedUniversity = seedRev.admittedUniversity;
              mutated = true;
            }
          }
        }
      }
      const prasad = parsed.counsellors.find((c) => c.id === 'coun-prasad');
      if (prasad && !prasad.countriesHandled.includes('India')) {
        prasad.countriesHandled.unshift('India');
        mutated = true;
      }
      cachedStore = parsed;
      if (mutated) saveStore(cachedStore);
      return cachedStore;
    } catch {
      cachedStore = createInitialStore();
      saveStore(cachedStore);
      return cachedStore;
    }
  }
  cachedStore = createInitialStore();
  saveStore(cachedStore);
  return cachedStore;
}

export function saveStore(store: CSCDataStore): void {
  cachedStore = store;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpFile = `${DATA_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(store, null, 2), 'utf8');
    fs.renameSync(tmpFile, DATA_FILE);
  } catch (err) {
    console.warn('CSC GlobalPath store disk persistence warning (continuing in-memory):', err);
  }
}

export function sanitizeUser(user: StoredUser): UserProfile {
  const { passwordHash: _ignored, ...safe } = user;
  return safe;
}

export function appendAuditLog(
  store: CSCDataStore,
  actorId: string,
  actorRole: string,
  action: string,
  target: string
): void {
  store.auditLogs.unshift({
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    actorId,
    actorRole,
    action,
    target,
    timestamp: new Date().toISOString(),
  });
  if (store.auditLogs.length > 250) {
    store.auditLogs = store.auditLogs.slice(0, 250);
  }
}
