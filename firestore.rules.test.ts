/**
 * Firestore Security Rules — Dirty Dozen Verification Suite (Phase 0 TDD)
 *
 * Verifies all 12 adversarial payloads from security_spec.md against firestore.rules.
 * Run against the Firebase Emulator Suite when testing locally with @firebase/rules-unit-testing.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  actor: {
    uid: string | null;
    email?: string;
    email_verified?: boolean;
  };
  payload?: Record<string, unknown>;
  expectedOutcome: 'PERMISSION_DENIED';
  enforcingPillar: string;
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Shadow Field Injection on Lead Create',
    collectionPath: 'leads/lead-shadow-1',
    operation: 'create',
    actor: { uid: 'user-a', email: 'student@example.com', email_verified: true },
    payload: {
      id: 'lead-shadow-1',
      ownerId: 'user-a',
      name: 'Test Student',
      mobile: '+91 9876543210',
      email: 'student@example.com',
      preferredCountry: 'Russia',
      source: 'Website Hero',
      whatsappOptIn: true,
      status: 'New',
      notes: 'Normal note',
      isVerified: true,
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingPillar: 'Pillar 2: Strict Keys hasOnly() on isValidLead()',
  },
  {
    id: 2,
    name: 'Self-Assigned Admin Role Escalation',
    collectionPath: 'users/user-a',
    operation: 'create',
    actor: { uid: 'user-a', email: 'attacker@example.com', email_verified: true },
    payload: {
      uid: 'user-a',
      displayName: 'Attacker',
      role: 'admin',
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingPillar: 'Pillar 4: Prevent Self-Assigned Roles (role == "student")',
  },
  {
    id: 3,
    name: 'Unverified Email Admin Spoof',
    collectionPath: 'leads',
    operation: 'list',
    actor: { uid: 'spoof-uid', email: 'oli4u.ai@gmail.com', email_verified: false },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingPillar: 'Pillar 4 & Phase 5: email_verified == true gate in isAdmin()',
  },
  {
    id: 4,
    name: 'Cross-Tenant PII Read',
    collectionPath: 'users/user-a/private/info',
    operation: 'get',
    actor: { uid: 'user-b', email: 'other@example.com', email_verified: true },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingPillar: 'Pillar 6: PII Isolation (isOwner(userId) || isAdmin())',
  },
  {
    id: 5,
    name: 'Blanket List Query Scraping',
    collectionPath: 'leads',
    operation: 'list',
    actor: { uid: 'user-b', email: 'other@example.com', email_verified: true },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingPillar: 'Pillar 8: Secure List Queries checking resource.data.ownerId == request.auth.uid',
  },
  {
    id: 6,
    name: 'Owner Spoofing on Create',
    collectionPath: 'leads/lead-spoof-1',
    operation: 'create',
    actor: { uid: 'user-a', email: 'student@example.com', email_verified: true },
    payload: {
      id: 'lead-spoof-1',
      ownerId: 'user-b',
      name: 'Spoofed Owner',
      mobile: '+91 9876543210',
      email: 'student@example.com',
      preferredCountry: 'India',
      source: 'Website Hero',
      whatsappOptIn: false,
      status: 'New',
      notes: '',
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingPillar: 'Pillar 2: Identity Integrity (ownerId == request.auth.uid)',
  },
  {
    id: 7,
    name: 'Immutable Field Tampering on Update',
    collectionPath: 'leads/lead-own-1',
    operation: 'update',
    actor: { uid: 'user-a', email: 'student@example.com', email_verified: true },
    payload: { ownerId: 'user-b' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingPillar: 'Immortal Field Rule & Action-Based affectedKeys().hasOnly()',
  },
  {
    id: 8,
    name: 'Client-Forged Timestamp on Create',
    collectionPath: 'applications/app-forged-1',
    operation: 'create',
    actor: { uid: 'user-a', email: 'student@example.com', email_verified: true },
    payload: {
      id: 'app-forged-1',
      ownerId: 'user-a',
      studentName: 'Test',
      universityId: 'uni-kazan-state',
      universityName: 'Kazan State Medical University',
      country: 'Russia',
      stage: 'New Enquiry',
      visaMilestone: 'Not Started',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingPillar: 'Temporal Integrity (createdAt == request.time)',
  },
  {
    id: 9,
    name: 'Terminal State Bypass on Closed Lead',
    collectionPath: 'leads/lead-closed-1',
    operation: 'update',
    actor: { uid: 'user-a', email: 'student@example.com', email_verified: true },
    payload: { notes: 'Trying to reopen closed lead' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingPillar: 'Terminal State Locking (existing().status != "Closed" && existing().status != "Enrolled")',
  },
  {
    id: 10,
    name: 'ID Poisoning Attack',
    collectionPath: 'leads/invalid$id!with*bad#chars',
    operation: 'create',
    actor: { uid: 'user-a', email: 'student@example.com', email_verified: true },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingPillar: 'Pillar 3: Path Variable Hardening isValidId(leadId)',
  },
  {
    id: 11,
    name: 'Value Poisoning & Array Overflow',
    collectionPath: 'users/user-a/private/info',
    operation: 'update',
    actor: { uid: 'user-a', email: 'student@example.com', email_verified: true },
    payload: {
      shortlistedIds: Array.from({ length: 30 }, (_, i) => `uni-${i}`),
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingPillar: 'Pillar 5: Total Array Guarding (size() <= 25 && element type check)',
  },
  {
    id: 12,
    name: 'Orphaned Subcollection Write',
    collectionPath: 'users/orphan-user/private/info',
    operation: 'create',
    actor: { uid: 'orphan-user', email: 'orphan@example.com', email_verified: true },
    payload: {
      ownerId: 'orphan-user',
      email: 'orphan@example.com',
      mobile: '+91 9999999999',
      preferredCountry: 'India',
      shortlistedIds: [],
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingPillar: 'Pillar 1: Master Gate exists(/databases/$(database)/documents/users/$(userId))',
  },
];
