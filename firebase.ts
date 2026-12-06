import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, getAuth } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const FIREBASE_PROJECT_ID = firebaseConfig.projectId;
export const FIRESTORE_DATABASE_ID = firebaseConfig.firestoreDatabaseId;
export const FIREBASE_CONSOLE_DATA_URL = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/firestore/databases/${firebaseConfig.firestoreDatabaseId}/data`;
export const BOOTSTRAPPED_ADMIN_EMAIL = 'oli4u.ai@gmail.com';

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// ============================================================================
// DEFENSIVE PAYLOAD SANITIZERS (Synchronized with firebase-blueprint.json)
// ============================================================================
const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]+$/;

export function sanitizeFirestoreId(raw: string, fallbackPrefix = 'rec'): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
  if (cleaned && SAFE_ID_REGEX.test(cleaned)) {
    return cleaned;
  }
  return `${fallbackPrefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function truncateText(raw: string | undefined | null, maxLength: number, fallback = ''): string {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) return fallback.slice(0, maxLength);
  return trimmed.slice(0, maxLength);
}

export function sanitizeEmail(raw: string | undefined | null): string {
  const cleaned = truncateText(raw, 200, 'student@medicos.world').toLowerCase();
  return cleaned.includes('@') && cleaned.length >= 3 ? cleaned : 'student@medicos.world';
}

export function sanitizeMobile(raw: string | undefined | null): string {
  const cleaned = truncateText(raw, 32, '+91 0000000000');
  return cleaned.length >= 5 ? cleaned : '+91 0000000000';
}

export const ALLOWED_LEAD_SOURCES = [
  'Website Hero',
  'WhatsApp Enquiry',
  'Webinar',
  'Agent Referral',
  'AI Assistant',
  'Cloud Sync',
] as const;

export const ALLOWED_LEAD_STATUSES = [
  'New',
  'Contacted',
  'Qualified',
  'Enrolled',
  'Closed',
] as const;

export const ALLOWED_APP_STAGES = [
  'New Enquiry',
  'Counselling',
  'University Shortlist',
  'Application Submitted',
  'University Review',
  'Offer Received',
  'Student Decision',
  'Admission Confirmation',
] as const;

export const ALLOWED_VISA_MILESTONES = [
  'Not Started',
  'Invitation Letter Issued',
  'Apostille & Translation',
  'Embassy Visa Filed',
  'Visa Stamped & Travel Ready',
] as const;

export const ALLOWED_APPT_MODES = ['Video Meeting', 'Office Meeting', 'Telephone'] as const;
export const ALLOWED_APPT_STATUSES = ['Confirmed', 'Rescheduled', 'Cancelled', 'Completed'] as const;
