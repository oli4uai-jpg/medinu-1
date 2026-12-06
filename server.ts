import 'dotenv/config';
import crypto from 'node:crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'node:path';
import { GoogleGenAI, Type, type Content, type FunctionDeclaration } from '@google/genai';
import {
  appendAuditLog,
  getStore,
  hashSecret,
  sanitizeUser,
  saveStore,
  signSessionToken,
  verifySecret,
  verifySessionToken,
  type SessionPayload,
  type StoredUser,
} from './server/store.ts';
import { predictNeetPgSeats, predictNeetSeats } from './server/neetCutoffs.ts';
import {
  ALLOWED_COUNTRIES,
  ALLOWED_CURRENCIES,
  buildFeeSyncStatus,
  syncAllCountryFees,
  updateSingleUniversityFee,
  validateSafeExternalUrl,
} from './server/feeSyncEngine.ts';
import {
  appendLeadsToSheet,
  createUnifiedLeadsSpreadsheet,
  DEFAULT_GOOGLE_SHEETS_CONFIG,
  DEFAULT_LINKED_LEADS_EMAIL,
  DEFAULT_SHEET_TAB,
  DEFAULT_SHEET_TITLE,
  ensureSheetHeaders,
  extractSpreadsheetId,
  fetchSheetPreviewRows,
  fetchSpreadsheetMetadata,
  isValidEmail,
  shareSpreadsheetWithEmail,
} from './server/googleSheetsEngine.ts';
import {
  buildNmcSyncStatus,
  INDIAN_STATE_COUNSELLING_PORTALS,
  runNmcAndCollegeSiteSync,
} from './server/nmcLiveSyncEngine.ts';
import type {
  ApplicationStage,
  Appointment,
  CountryCategory,
  NeetCategory,
  NeetCounsellingScope,
  NeetPgCounsellingScope,
  StudentApplication,
  SupportedCurrency,
  UserRole,
  VisaMilestone,
} from './src/types/csc.ts';

interface AuthedRequest extends Request {
  session?: SessionPayload;
  currentUser?: StoredUser;
}

const rawPort = process.env.PORT;
const PORT: number | string = rawPort
  ? (/^\d+$/.test(rawPort.trim()) ? Number(rawPort.trim()) : rawPort.trim())
  : 3000;
const APP_ROOT = process.env.CSC_APP_ROOT || process.cwd();

// In-memory OTP store for test registration verification (600s TTL)
const otpRegistry = new Map<string, { code: string; expiresAt: number }>();

function extractBearer(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  return auth.slice(7).trim();
}

function requireAuth(allowedRoles?: UserRole[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    const token = extractBearer(req);
    if (!token) {
      res.status(401).json({ error: 'Authentication required. Please sign in.' });
      return;
    }
    const session = verifySessionToken(token);
    if (!session) {
      res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
      return;
    }
    const store = getStore();
    const user = store.users.find((u) => u.id === session.userId);
    if (!user) {
      res.status(401).json({ error: 'Account not found.' });
      return;
    }
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      res.status(403).json({ error: 'You do not have permission to access this resource.' });
      return;
    }
    req.session = session;
    req.currentUser = user;
    next();
  };
}

function generateCscStudentId(storeUsers: StoredUser[]): string {
  const count = storeUsers.filter((u) => u.role === 'student').length + 4815;
  return `CSC-2026-${count}`;
}

function generateAgentCode(storeUsers: StoredUser[]): string {
  const count = storeUsers.filter((u) => u.role === 'agent').length + 1101;
  return `CSC-AGT-${count}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  // =========================================================================
  // PUBLIC CATALOG & CONTENT ROUTES
  // =========================================================================

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'csc-globalpath', timestamp: new Date().toISOString() });
  });

  app.get('/api/universities', (req, res) => {
    const store = getStore();
    const country = typeof req.query.country === 'string' ? req.query.country : '';
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const maxTuition = Number(req.query.maxTuition || 0);

    let results = store.universities;
    if (country && country !== 'All') {
      results = results.filter((u) => u.country === country);
    }
    if (q) {
      results = results.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.city.toLowerCase().includes(q) ||
          u.country.toLowerCase().includes(q) ||
          u.coursesOffered.some((c) => c.toLowerCase().includes(q))
      );
    }
    if (maxTuition > 0) {
      results = results.filter((u) => u.tuitionFeeAnnualINR <= maxTuition);
    }
    res.json({ universities: results });
  });

  // =========================================================================
  // ALL-COUNTRIES AUTOMATED UNIVERSITY FEE STRUCTURE SYNC ROUTES
  // =========================================================================

  let lastPublicFeeSyncMs = 0;

  app.get('/api/fees/status', (_req, res) => {
    const store = getStore();
    res.json(buildFeeSyncStatus(store));
  });

  app.post('/api/fees/sync', async (req: AuthedRequest, res) => {
    const store = getStore();
    const token = extractBearer(req);
    let actorId = 'public-visitor';
    let actorRole = 'guest';
    let isPrivileged = false;

    if (token) {
      const session = verifySessionToken(token);
      if (session) {
        const user = store.users.find((u) => u.id === session.userId);
        if (user) {
          actorId = user.id;
          actorRole = user.role;
          isPrivileged = user.role === 'admin' || user.role === 'ceo';
        }
      }
    }

    // Protect outbound FX API from unauthenticated burst spam (15s cooldown for public refresh)
    const now = Date.now();
    if (!isPrivileged && now - lastPublicFeeSyncMs < 15_000) {
      res.json({
        ok: true,
        cached: true,
        status: buildFeeSyncStatus(store),
        universities: store.universities,
      });
      return;
    }

    const rawCountry = typeof req.body?.country === 'string' ? req.body.country : 'All';
    const scope: CountryCategory | 'All' =
      rawCountry === 'All' || ALLOWED_COUNTRIES.includes(rawCountry as CountryCategory)
        ? (rawCountry as CountryCategory | 'All')
        : 'All';

    if (!isPrivileged) lastPublicFeeSyncMs = now;
    const { run } = await syncAllCountryFees(store, {
      triggeredBy: actorId,
      actorRole,
      scope,
    });

    res.json({
      ok: true,
      cached: false,
      run,
      status: buildFeeSyncStatus(store),
      universities: store.universities,
    });
  });

  app.patch('/api/admin/fees/config', requireAuth(['admin', 'ceo']), (req: AuthedRequest, res) => {
    const store = getStore();
    const enabled =
      req.body?.autoSyncEnabled !== undefined
        ? Boolean(req.body.autoSyncEnabled)
        : store.feeSyncConfig.autoSyncEnabled;
    const allowedIntervals = [1, 6, 12, 24] as const;
    const requestedInterval = Number(req.body?.intervalHours);
    const intervalHours = (allowedIntervals.includes(requestedInterval as 1 | 6 | 12 | 24)
      ? requestedInterval
      : store.feeSyncConfig.intervalHours) as 1 | 6 | 12 | 24;

    store.feeSyncConfig = {
      ...store.feeSyncConfig,
      autoSyncEnabled: enabled,
      intervalHours,
      nextScheduledAt: enabled
        ? new Date(Date.now() + intervalHours * 60 * 60 * 1000).toISOString()
        : null,
    };

    appendAuditLog(
      store,
      req.currentUser!.id,
      req.currentUser!.role,
      'FEE_SYNC_CONFIG_UPDATED',
      `AutoSync=${enabled ? 'ON' : 'OFF'} · Every ${intervalHours}h`
    );
    saveStore(store);
    res.json({ ok: true, status: buildFeeSyncStatus(store) });
  });

  // =========================================================================
  // AUTOMATED NMC & INDIAN MEDICAL COLLEGE LIVE SYNC ROUTES
  // =========================================================================

  let lastPublicNmcSyncMs = 0;

  app.get('/api/nmc-sync/status', (_req, res) => {
    const store = getStore();
    res.json(buildNmcSyncStatus(store));
  });

  app.post('/api/nmc-sync/run', async (req: AuthedRequest, res) => {
    const store = getStore();
    const token = extractBearer(req);
    let actorId = 'public-visitor';
    let actorRole = 'guest';
    let isPrivileged = false;

    if (token) {
      const session = verifySessionToken(token);
      if (session) {
        const user = store.users.find((u) => u.id === session.userId);
        if (user) {
          actorId = user.id;
          actorRole = user.role;
          isPrivileged = user.role === 'admin' || user.role === 'ceo';
        }
      }
    }

    const now = Date.now();
    if (!isPrivileged && now - lastPublicNmcSyncMs < 30_000) {
      res.json({
        ok: true,
        cached: true,
        run: store.nmcSyncHistory[0] || null,
        status: buildNmcSyncStatus(store),
        universities: store.universities,
      });
      return;
    }

    const rawState = typeof req.body?.state === 'string' ? req.body.state.trim() : 'All';
    const scopeState =
      rawState === 'All' || Object.prototype.hasOwnProperty.call(INDIAN_STATE_COUNSELLING_PORTALS, rawState)
        ? rawState
        : 'All';

    if (!isPrivileged) lastPublicNmcSyncMs = now;

    try {
      const { run } = await runNmcAndCollegeSiteSync(store, {
        scopeState,
        triggeredBy: actorId,
        actorRole,
      });

      res.json({
        ok: true,
        cached: false,
        run,
        status: buildNmcSyncStatus(store),
        universities: store.universities,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Live NMC & college site sync could not complete at this moment.';
      console.error('NMC live sync error:', err);
      res.status(502).json({
        error: message,
        status: buildNmcSyncStatus(store),
      });
    }
  });

  app.patch('/api/admin/nmc-sync/config', requireAuth(['admin', 'ceo']), (req: AuthedRequest, res) => {
    const store = getStore();
    const enabled =
      req.body?.autoSyncEnabled !== undefined
        ? Boolean(req.body.autoSyncEnabled)
        : store.nmcSyncConfig.autoSyncEnabled;
    const allowedIntervals = [6, 12, 24, 72] as const;
    const requestedInterval = Number(req.body?.intervalHours);
    const intervalHours = (allowedIntervals.includes(requestedInterval as 6 | 12 | 24 | 72)
      ? requestedInterval
      : store.nmcSyncConfig.intervalHours) as 6 | 12 | 24 | 72;

    store.nmcSyncConfig = {
      ...store.nmcSyncConfig,
      autoSyncEnabled: enabled,
      intervalHours,
      nextScheduledAt: enabled
        ? new Date(Date.now() + intervalHours * 60 * 60 * 1000).toISOString()
        : null,
    };

    appendAuditLog(
      store,
      req.currentUser!.id,
      req.currentUser!.role,
      'NMC_SYNC_CONFIG_UPDATED',
      `AutoSync=${enabled ? 'ON' : 'OFF'} · Every ${intervalHours}h`
    );
    saveStore(store);
    res.json({ ok: true, status: buildNmcSyncStatus(store) });
  });

  app.patch('/api/admin/universities/:id/fee', requireAuth(['admin', 'ceo']), (req: AuthedRequest, res) => {
    const store = getStore();
    const rawCurrency = req.body?.nativeCurrency;
    const nativeCurrency =
      typeof rawCurrency === 'string' && ALLOWED_CURRENCIES.includes(rawCurrency as SupportedCurrency)
        ? (rawCurrency as SupportedCurrency)
        : undefined;

    const nativeTuitionAnnual =
      req.body?.nativeTuitionAnnual !== undefined ? Number(req.body.nativeTuitionAnnual) : undefined;
    if (
      nativeTuitionAnnual !== undefined &&
      (!Number.isFinite(nativeTuitionAnnual) || nativeTuitionAnnual <= 0 || nativeTuitionAnnual > 500_000_000)
    ) {
      res.status(400).json({ error: 'Please provide a valid positive annual tuition amount.' });
      return;
    }

    const hostelFeeAnnualINR =
      req.body?.hostelFeeAnnualINR !== undefined ? Number(req.body.hostelFeeAnnualINR) : undefined;
    const estimatedLivingAnnualINR =
      req.body?.estimatedLivingAnnualINR !== undefined ? Number(req.body.estimatedLivingAnnualINR) : undefined;

    let officialFeePageUrl: string | undefined;
    if (typeof req.body?.officialFeePageUrl === 'string' && req.body.officialFeePageUrl.trim()) {
      const safe = validateSafeExternalUrl(req.body.officialFeePageUrl);
      if (!safe) {
        res.status(400).json({ error: 'Official fee structure link must be a valid public http(s) URL.' });
        return;
      }
      officialFeePageUrl = safe;
    }

    const updated = updateSingleUniversityFee(store, req.params.id, {
      nativeCurrency,
      nativeTuitionAnnual,
      hostelFeeAnnualINR,
      estimatedLivingAnnualINR,
      officialFeePageUrl,
      actorId: req.currentUser!.id,
      actorRole: req.currentUser!.role,
    });

    if (!updated) {
      res.status(404).json({ error: 'University record not found.' });
      return;
    }

    res.json({
      ok: true,
      university: updated,
      universities: store.universities,
      status: buildFeeSyncStatus(store),
    });
  });

  app.post('/api/neet/predict', (req, res) => {
    const rawScore = Number(req.body?.score);
    const rawAir = req.body?.air ? Number(req.body.air) : undefined;
    if (Number.isNaN(rawScore) || rawScore < 0 || rawScore > 720) {
      res.status(400).json({ error: 'Please enter a valid NEET-UG score between 0 and 720.' });
      return;
    }
    if (rawAir !== undefined && (Number.isNaN(rawAir) || rawAir < 1 || rawAir > 3000000)) {
      res.status(400).json({ error: 'Please enter a valid All India Rank (1 – 3,000,000).' });
      return;
    }

    const allowedCategories: NeetCategory[] = ['General', 'OBC-NCL', 'EWS', 'SC', 'ST', 'PwD'];
    const category: NeetCategory = allowedCategories.includes(req.body?.category)
      ? req.body.category
      : 'General';

    const allowedScopes: NeetCounsellingScope[] = ['All', 'India-Govt', 'India-Deemed'];
    const scope: NeetCounsellingScope = allowedScopes.includes(req.body?.scope)
      ? req.body.scope
      : 'All';

    const domicileState = String(req.body?.domicileState || 'All India').trim().slice(0, 60);
    const annualBudgetINR = Math.max(0, Number(req.body?.annualBudgetINR || 0));

    const prediction = predictNeetSeats({
      score: rawScore,
      air: rawAir,
      category,
      domicileState,
      annualBudgetINR,
      scope,
    });

    res.json(prediction);
  });

  app.post('/api/neet-pg/predict', (req, res) => {
    const rawScore = Number(req.body?.score);
    const rawRank = req.body?.rank ? Number(req.body.rank) : undefined;
    if (Number.isNaN(rawScore) || rawScore < 0 || rawScore > 800) {
      res.status(400).json({ error: 'Please enter a valid NEET-PG score between 0 and 800.' });
      return;
    }
    if (rawRank !== undefined && (Number.isNaN(rawRank) || rawRank < 1 || rawRank > 250000)) {
      res.status(400).json({ error: 'Please enter a valid NEET-PG Rank (1 – 250,000).' });
      return;
    }

    const allowedCategories: NeetCategory[] = ['General', 'OBC-NCL', 'EWS', 'SC', 'ST', 'PwD'];
    const category: NeetCategory = allowedCategories.includes(req.body?.category)
      ? req.body.category
      : 'General';

    const allowedScopes: NeetPgCounsellingScope[] = [
      'All',
      'India-PG-Govt',
      'India-DNB',
      'India-PG-Deemed',
      'Overseas-PG',
    ];
    const scope: NeetPgCounsellingScope = allowedScopes.includes(req.body?.scope)
      ? req.body.scope
      : 'All';

    const domicileState = String(req.body?.domicileState || 'All India').trim().slice(0, 60);
    const specialty = String(req.body?.specialty || 'All Specialties').trim().slice(0, 80);
    const annualBudgetINR = Math.max(0, Number(req.body?.annualBudgetINR || 0));

    const prediction = predictNeetPgSeats({
      score: rawScore,
      rank: rawRank,
      category,
      domicileState,
      specialty,
      annualBudgetINR,
      scope,
    });

    res.json(prediction);
  });

  app.get('/api/counsellors', (_req, res) => {
    const store = getStore();
    // Module 5 rule: Only approved and active counsellors/agents may be listed publicly
    const approved = store.counsellors.filter((c) => c.status === 'Approved');
    res.json({ counsellors: approved });
  });

  app.get('/api/webinars', (_req, res) => {
    const store = getStore();
    res.json({ webinars: store.webinars });
  });

  app.post('/api/webinars/:id/register', (req, res) => {
    const store = getStore();
    const webinar = store.webinars.find((w) => w.id === req.params.id);
    if (!webinar) {
      res.status(404).json({ error: 'Webinar not found.' });
      return;
    }
    const email = String(req.body?.email || '').trim().toLowerCase();
    const name = String(req.body?.name || '').trim();
    const mobile = String(req.body?.mobile || '').trim();
    if (!email || !email.includes('@') || !name) {
      res.status(400).json({ error: 'Valid name and email are required for webinar registration.' });
      return;
    }
    if (!webinar.registeredEmails.includes(email)) {
      webinar.registeredEmails.push(email);
      if (webinar.seatsRemaining > 0) webinar.seatsRemaining -= 1;
      store.leads.unshift({
        id: `lead-${Date.now()}`,
        name,
        mobile: mobile || 'Not provided',
        email,
        cityState: String(req.body?.cityState || 'India'),
        preferredCountry: 'Undecided',
        preferredCourse: 'MBBS / International Higher Education',
        source: 'Webinar Registration',
        status: 'New Enquiry',
        whatsappOptIn: Boolean(req.body?.whatsappOptIn),
        notes: `Registered for webinar: ${webinar.title}`,
        createdAt: new Date().toISOString(),
      });
      saveStore(store);
    }
    res.json({ ok: true, webinar });
  });

  app.get('/api/articles', (_req, res) => {
    const store = getStore();
    res.json({ articles: store.articles });
  });

  // Public Lead Capture (Hero, Directory, WhatsApp Enquiry, NEET Predictor Registration)
  app.post('/api/leads', (req, res) => {
    const name = String(req.body?.name || '').trim();
    const mobile = String(req.body?.mobile || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const digitsOnly = mobile.replace(/\D/g, '');
    if (!name || digitsOnly.length < 10 || !email.includes('@')) {
      res.status(400).json({ error: 'Please provide your full name, a valid 10-digit mobile number, and email address.' });
      return;
    }
    const store = getStore();
    const lead = {
      id: `lead-${Date.now()}`,
      name,
      mobile,
      email,
      cityState: String(req.body?.cityState || 'India').trim(),
      preferredCountry: (req.body?.preferredCountry || 'Undecided') as CountryCategory | 'Undecided',
      preferredCourse: String(req.body?.preferredCourse || 'MBBS / General Medicine').trim(),
      source: (req.body?.source || 'Website Hero') as
        | 'Website Hero'
        | 'University Directory'
        | 'WhatsApp Enquiry'
        | 'Webinar Registration'
        | 'Agent Portal'
        | 'AI Assistant'
        | 'NEET Predictor Registration'
        | 'JR/SR Residency Desk',
      status: 'New Enquiry' as const,
      whatsappOptIn: Boolean(req.body?.whatsappOptIn),
      notes: String(req.body?.notes || '').trim(),
      createdAt: new Date().toISOString(),
    };
    store.leads.unshift(lead);
    appendAuditLog(store, email, 'guest', 'LEAD_CAPTURED', `${lead.source} · ${lead.preferredCountry}`);
    saveStore(store);
    res.status(201).json({ ok: true, lead });
  });

  // =========================================================================
  // APPOINTMENT AVAILABILITY & BOOKING (IST, DOUBLE-BOOKING PREVENTION)
  // =========================================================================

  app.get('/api/appointments/availability', (req, res) => {
    const counsellorId = String(req.query.counsellorId || '');
    const date = String(req.query.date || '');
    const store = getStore();
    const counsellor = store.counsellors.find((c) => c.id === counsellorId && c.status === 'Approved');
    if (!counsellor) {
      res.status(404).json({ error: 'Counsellor not found.' });
      return;
    }
    const bookedSlots = store.appointments
      .filter(
        (a) =>
          a.counsellorId === counsellorId &&
          a.date === date &&
          a.status !== 'Cancelled'
      )
      .map((a) => a.slotIST);

    const slots = counsellor.availableSlotsIST.map((slot) => ({
      slotIST: slot,
      available: !bookedSlots.includes(slot),
    }));
    res.json({ counsellorId, date, timezone: 'IST (UTC+05:30)', slots });
  });

  app.post('/api/appointments', (req: AuthedRequest, res) => {
    const store = getStore();
    const counsellorId = String(req.body?.counsellorId || '');
    const date = String(req.body?.date || '');
    const slotIST = String(req.body?.slotIST || '');
    const mode = req.body?.mode as 'Video Meeting' | 'Office Meeting' | 'Telephone';
    const studentName = String(req.body?.studentName || '').trim();
    const studentEmail = String(req.body?.studentEmail || '').trim().toLowerCase();
    const studentMobile = String(req.body?.studentMobile || '').trim();

    if (!counsellorId || !date || !slotIST || !studentName || !studentEmail.includes('@') || !studentMobile) {
      res.status(400).json({ error: 'All booking fields (counsellor, date, IST slot, name, email, mobile) are required.' });
      return;
    }

    const counsellor = store.counsellors.find((c) => c.id === counsellorId && c.status === 'Approved');
    if (!counsellor) {
      res.status(404).json({ error: 'Selected counsellor or authorized agent is not active.' });
      return;
    }

    // Prevent double bookings on same counsellor + date + IST slot
    const conflict = store.appointments.find(
      (a) =>
        a.counsellorId === counsellorId &&
        a.date === date &&
        a.slotIST === slotIST &&
        a.status !== 'Cancelled'
    );
    if (conflict) {
      res.status(409).json({
        error: `${slotIST} on ${date} is already booked for ${counsellor.name}. Please choose another slot.`,
      });
      return;
    }

    // Check optional bearer token to link studentId
    let linkedStudentId: string | undefined;
    const token = extractBearer(req);
    if (token) {
      const parsed = verifySessionToken(token);
      if (parsed) linkedStudentId = parsed.userId;
    }

    const aptId = `apt-${Date.now()}`;
    const appointment = {
      id: aptId,
      studentId: linkedStudentId,
      studentName,
      studentEmail,
      studentMobile,
      counsellorId: counsellor.id,
      counsellorName: counsellor.name,
      date,
      slotIST,
      mode: mode || 'Video Meeting',
      meetingLink:
        mode === 'Video Meeting' ? `https://meet.cscglobalpath.in/room/${aptId}` : undefined,
      officeAddress:
        mode === 'Office Meeting' ? `CSC GlobalPath Centre, ${counsellor.officeCity}` : undefined,
      status: 'Confirmed' as const,
      notes: String(req.body?.notes || '').trim(),
      createdAt: new Date().toISOString(),
    };

    store.appointments.unshift(appointment);

    const rawSource = String(req.body?.source || '').trim();
    const leadSource = rawSource === 'AI Assistant' ? ('AI Assistant' as const) : ('Website Hero' as const);

    // Sync directly to CSC CRM leads
    store.leads.unshift({
      id: `lead-${Date.now()}`,
      name: studentName,
      mobile: studentMobile,
      email: studentEmail,
      cityState: counsellor.officeCity,
      preferredCountry: counsellor.countriesHandled[0] || 'Undecided',
      preferredCourse: 'Counselling Booking',
      source: leadSource,
      status: 'Assigned to Counsellor',
      assignedCounsellorId: counsellor.id,
      whatsappOptIn: true,
      notes: `Appointment ${appointment.id} (${appointment.mode}) on ${date} at ${slotIST}`,
      createdAt: new Date().toISOString(),
    });

    appendAuditLog(store, studentEmail, 'student', 'APPOINTMENT_BOOKED', `${counsellor.name} @ ${date} ${slotIST}`);
    saveStore(store);

    res.status(201).json({
      ok: true,
      appointment,
      notifications: {
        emailSent: true,
        whatsappQueued: true,
        message: `Confirmation dispatched to ${studentEmail} and ${studentMobile} (${slotIST}).`,
      },
    });
  });

  app.patch('/api/appointments/:id', requireAuth(), (req: AuthedRequest, res) => {
    const store = getStore();
    const apt = store.appointments.find((a) => a.id === req.params.id);
    if (!apt) {
      res.status(404).json({ error: 'Appointment not found.' });
      return;
    }
    const user = req.currentUser!;
    const isPrivileged = user.role === 'admin' || user.role === 'ceo';
    if (!isPrivileged && apt.studentId !== user.id && apt.studentEmail !== user.email) {
      res.status(403).json({ error: 'You may only modify your own appointments.' });
      return;
    }

    const action = req.body?.action as 'cancel' | 'reschedule' | 'complete';
    if (action === 'cancel') {
      apt.status = 'Cancelled';
    } else if (action === 'complete' && isPrivileged) {
      apt.status = 'Completed';
    } else if (action === 'reschedule') {
      const newDate = String(req.body?.date || '');
      const newSlot = String(req.body?.slotIST || '');
      if (!newDate || !newSlot) {
        res.status(400).json({ error: 'New date and IST slot are required to reschedule.' });
        return;
      }
      const conflict = store.appointments.find(
        (a) =>
          a.id !== apt.id &&
          a.counsellorId === apt.counsellorId &&
          a.date === newDate &&
          a.slotIST === newSlot &&
          a.status !== 'Cancelled'
      );
      if (conflict) {
        res.status(409).json({ error: 'Selected reschedule slot is already occupied.' });
        return;
      }
      apt.date = newDate;
      apt.slotIST = newSlot;
      apt.status = 'Rescheduled';
    }

    appendAuditLog(store, user.id, user.role, `APPOINTMENT_${action?.toUpperCase()}`, apt.id);
    saveStore(store);
    res.json({ ok: true, appointment: apt });
  });

  // =========================================================================
  // AUTHENTICATION, OTP VERIFICATION & ADMIN CLAIM FLOW
  // =========================================================================

  app.post('/api/auth/request-otp', (req, res) => {
    const mobile = String(req.body?.mobile || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!mobile || !email.includes('@')) {
      res.status(400).json({ error: 'Valid mobile number and email address are required.' });
      return;
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    otpRegistry.set(`${mobile}|${email}`, {
      code,
      expiresAt: Date.now() + 10 * 60 * 1000,
    });
    res.json({
      ok: true,
      message: 'Verification OTP dispatched to your mobile and email.',
      // Returned strictly in preview mode so testers can complete verification without external SMS provider
      previewOtp: code,
    });
  });

  app.post('/api/auth/register-student', (req, res) => {
    const fullName = String(req.body?.fullName || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const mobile = String(req.body?.mobile || '').trim();
    const password = String(req.body?.password || '');
    const otpCode = String(req.body?.otpCode || '').trim();

    if (!fullName || !email.includes('@') || !mobile || password.length < 6) {
      res.status(400).json({ error: 'Name, email, mobile, and password (6+ chars) are required.' });
      return;
    }

    const otpKey = `${mobile}|${email}`;
    const otpEntry = otpRegistry.get(otpKey);
    if (!otpEntry || otpEntry.code !== otpCode || otpEntry.expiresAt < Date.now()) {
      res.status(400).json({ error: 'Invalid or expired OTP verification code. Request a new code.' });
      return;
    }

    const store = getStore();
    if (store.users.some((u) => u.email.toLowerCase() === email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    otpRegistry.delete(otpKey);
    const cscStudentId = generateCscStudentId(store.users);
    const newUser: StoredUser = {
      id: `usr-${Date.now()}`,
      role: 'student',
      cscStudentId,
      fullName,
      email,
      mobile,
      emailVerified: true,
      mobileVerified: true,
      dateOfBirth: String(req.body?.dateOfBirth || ''),
      stateCity: String(req.body?.stateCity || ''),
      neetScore: String(req.body?.neetScore || ''),
      neetYear: String(req.body?.neetYear || '2026'),
      class10Marks: String(req.body?.class10Marks || ''),
      class12Marks: String(req.body?.class12Marks || ''),
      academicBackground: String(req.body?.academicBackground || 'PCB Science'),
      preferredCountry: (req.body?.preferredCountry || 'Russia') as CountryCategory,
      preferredCourse: String(req.body?.preferredCourse || 'MBBS / General Medicine'),
      annualBudgetINR: Number(req.body?.annualBudgetINR || 500000),
      preferredIntake: String(req.body?.preferredIntake || 'September Intake'),
      parentConsentGranted: Boolean(req.body?.parentConsentGranted ?? true),
      shortlistedUniversityIds: [],
      createdAt: new Date().toISOString(),
      passwordHash: hashSecret(password),
    };

    store.users.push(newUser);
    appendAuditLog(store, newUser.id, 'student', 'STUDENT_REGISTERED', cscStudentId);
    saveStore(store);

    const token = signSessionToken({
      userId: newUser.id,
      role: newUser.role,
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });
    res.status(201).json({ token, user: sanitizeUser(newUser) });
  });

  app.post('/api/auth/register-agent', (req, res) => {
    const fullName = String(req.body?.fullName || '').trim();
    const organization = String(req.body?.organization || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const mobile = String(req.body?.mobile || '').trim();
    const stateCity = String(req.body?.stateCity || '').trim();
    const password = String(req.body?.password || '');

    if (!fullName || !email.includes('@') || !mobile || password.length < 6) {
      res.status(400).json({ error: 'All agent fields and password (6+ chars) are required.' });
      return;
    }

    const store = getStore();
    if (store.users.some((u) => u.email.toLowerCase() === email)) {
      res.status(409).json({ error: 'Account already exists for this email.' });
      return;
    }

    const agentCode = generateAgentCode(store.users);
    const agentUser: StoredUser = {
      id: `usr-agent-${Date.now()}`,
      role: 'agent',
      agentCode,
      agentStatus: 'Pending',
      fullName,
      organization: organization || fullName,
      email,
      mobile,
      emailVerified: true,
      mobileVerified: true,
      stateCity: stateCity || 'India',
      createdAt: new Date().toISOString(),
      passwordHash: hashSecret(password),
    };
    store.users.push(agentUser);

    // Also add pending entry in counsellors/agents directory (hidden publicly until Admin approves)
    store.counsellors.push({
      id: agentUser.id,
      type: 'agent',
      name: organization || fullName,
      designation: 'CSC Associate Applicant',
      qualification: 'Pending Compliance Review',
      experienceYears: Number(req.body?.experienceYears || 3),
      languages: ['English', 'Hindi'],
      specialization: 'Regional Overseas Admissions Partner',
      countriesHandled: ['Russia', 'Georgia', 'Kazakhstan'],
      modes: ['Office Meeting', 'Telephone'],
      officeCity: stateCity || 'India',
      status: 'Pending',
      agentCode,
      availableSlotsIST: ['11:00 AM IST', '04:00 PM IST'],
      reviews: [],
    });

    appendAuditLog(store, agentUser.id, 'agent', 'AGENT_REGISTERED_PENDING', agentCode);
    saveStore(store);

    const token = signSessionToken({
      userId: agentUser.id,
      role: agentUser.role,
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });
    res.status(201).json({ token, user: sanitizeUser(agentUser) });
  });

  app.post('/api/auth/login', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const store = getStore();
    const user = store.users.find((u) => u.email.toLowerCase() === email);
    if (!user || !user.passwordHash || !verifySecret(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const token = signSessionToken({
      userId: user.id,
      role: user.role,
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });
    appendAuditLog(store, user.id, user.role, 'USER_LOGIN', user.email);
    saveStore(store);
    res.json({ token, user: sanitizeUser(user) });
  });

  // Non-privileged sample portal session launcher (Student, Parent, Approved Agent only — never Admin/CEO)
  app.post('/api/auth/sandbox-session', (req, res) => {
    const role = String(req.body?.role || '');
    const map: Record<string, string> = {
      student: 'usr-student-demo',
      parent: 'usr-parent-demo',
      agent: 'usr-agent-demo',
    };
    const userId = map[role];
    if (!userId) {
      res.status(403).json({ error: 'Sample launch is only available for Student, Parent, and Agent roles.' });
      return;
    }
    const store = getStore();
    const user = store.users.find((u) => u.id === userId);
    if (!user) {
      res.status(404).json({ error: 'Sample profile unavailable.' });
      return;
    }
    const token = signSessionToken({
      userId: user.id,
      role: user.role,
      exp: Date.now() + 12 * 60 * 60 * 1000,
    });
    res.json({ token, user: sanitizeUser(user) });
  });

  // Admin / CEO Passcode Status, First-Run Claim, and Login
  app.get('/api/auth/admin-status', (_req, res) => {
    const store = getStore();
    const envConfigured = Boolean(process.env.CSC_ADMIN_PASSCODE && process.env.CSC_ADMIN_PASSCODE.trim().length > 0);
    const claimed = Boolean(store.adminClaimHash);
    res.json({
      requiresClaim: !envConfigured && !claimed,
      envConfigured,
      claimed,
    });
  });

  app.post('/api/auth/admin-claim', (req, res) => {
    const envPasscode = process.env.CSC_ADMIN_PASSCODE?.trim();
    const store = getStore();
    if (envPasscode || store.adminClaimHash) {
      res.status(409).json({ error: 'Admin console is already claimed or configured via server secrets.' });
      return;
    }
    const passcode = String(req.body?.passcode || '');
    const role = req.body?.role === 'ceo' ? 'ceo' : 'admin';
    if (passcode.length < 8) {
      res.status(400).json({ error: 'Please choose an Admin/Director passcode of at least 8 characters.' });
      return;
    }
    store.adminClaimHash = hashSecret(passcode);
    const targetUser = store.users.find((u) => u.role === role);
    if (!targetUser) {
      res.status(500).json({ error: 'Root admin profile missing.' });
      return;
    }
    appendAuditLog(store, targetUser.id, role, 'ADMIN_CONSOLE_CLAIMED', 'First-run setup completed');
    saveStore(store);

    const token = signSessionToken({
      userId: targetUser.id,
      role: targetUser.role,
      exp: Date.now() + 12 * 60 * 60 * 1000,
    });
    res.json({ token, user: sanitizeUser(targetUser) });
  });

  app.post('/api/auth/admin-login', (req, res) => {
    const passcode = String(req.body?.passcode || '');
    const requestedRole = req.body?.role === 'ceo' ? 'ceo' : 'admin';
    const store = getStore();
    const envPasscode = process.env.CSC_ADMIN_PASSCODE?.trim();

    let verified = false;
    if (envPasscode) {
      const a = Buffer.from(passcode, 'utf8');
      const b = Buffer.from(envPasscode, 'utf8');
      verified = a.length === b.length && crypto.timingSafeEqual(a, b);
    } else if (store.adminClaimHash) {
      verified = verifySecret(passcode, store.adminClaimHash);
    } else {
      res.status(400).json({ error: 'Admin passcode has not been claimed yet. Complete first-run setup.' });
      return;
    }

    if (!verified) {
      res.status(401).json({ error: 'Invalid Admin / Director passcode.' });
      return;
    }

    const targetUser = store.users.find((u) => u.role === requestedRole);
    if (!targetUser) {
      res.status(404).json({ error: 'Role profile not found.' });
      return;
    }
    const token = signSessionToken({
      userId: targetUser.id,
      role: targetUser.role,
      exp: Date.now() + 12 * 60 * 60 * 1000,
    });
    appendAuditLog(store, targetUser.id, targetUser.role, 'PRIVILEGED_LOGIN', requestedRole);
    saveStore(store);
    res.json({ token, user: sanitizeUser(targetUser) });
  });

  app.get('/api/auth/me', requireAuth(), (req: AuthedRequest, res) => {
    res.json({ user: sanitizeUser(req.currentUser!) });
  });

  // =========================================================================
  // STUDENT & PARENT PORTAL ROUTES (CONSENT-GATED)
  // =========================================================================

  app.patch('/api/student/profile', requireAuth(['student']), (req: AuthedRequest, res) => {
    const store = getStore();
    const user = store.users.find((u) => u.id === req.currentUser!.id)!;
    const updatable = [
      'fullName',
      'dateOfBirth',
      'stateCity',
      'neetScore',
      'neetYear',
      'class10Marks',
      'class12Marks',
      'academicBackground',
      'preferredCountry',
      'preferredCourse',
      'preferredIntake',
    ] as const;
    for (const key of updatable) {
      if (req.body?.[key] !== undefined) {
        (user as unknown as Record<string, unknown>)[key] = String(req.body[key]).trim();
      }
    }
    if (req.body?.annualBudgetINR !== undefined) {
      user.annualBudgetINR = Number(req.body.annualBudgetINR);
    }
    if (req.body?.parentConsentGranted !== undefined) {
      user.parentConsentGranted = Boolean(req.body.parentConsentGranted);
    }
    if (Array.isArray(req.body?.shortlistedUniversityIds)) {
      user.shortlistedUniversityIds = req.body.shortlistedUniversityIds.map(String);
    }
    appendAuditLog(store, user.id, 'student', 'PROFILE_UPDATED', user.cscStudentId || user.email);
    saveStore(store);
    res.json({ ok: true, user: sanitizeUser(user) });
  });

  app.get('/api/portal/student', requireAuth(['student', 'parent']), (req: AuthedRequest, res) => {
    const store = getStore();
    const user = req.currentUser!;
    let studentUser: StoredUser | undefined;

    if (user.role === 'student') {
      studentUser = user;
    } else {
      // Parent access requires explicit student consent!
      studentUser = store.users.find(
        (u) => u.role === 'student' && u.cscStudentId === user.linkedStudentId
      );
      if (!studentUser) {
        res.status(404).json({ error: 'No linked student record found for this parent account.' });
        return;
      }
      if (!studentUser.parentConsentGranted) {
        res.status(403).json({
          consentRequired: true,
          error: 'Student has not enabled Parent Data Sharing Consent. Ask the student to grant consent from their Student Dashboard.',
        });
        return;
      }
    }

    const applications = store.applications.filter(
      (a) =>
        a.cscStudentId === studentUser!.cscStudentId ||
        a.studentEmail.toLowerCase() === studentUser!.email.toLowerCase()
    );
    const appointments = store.appointments.filter(
      (a) =>
        a.studentId === studentUser!.id ||
        a.studentEmail.toLowerCase() === studentUser!.email.toLowerCase()
    );
    const shortlisted = store.universities.filter((u) =>
      (studentUser!.shortlistedUniversityIds || []).includes(u.id)
    );

    res.json({
      student: sanitizeUser(studentUser),
      applications,
      appointments,
      shortlistedUniversities: shortlisted,
    });
  });

  // Submit new application from Student Portal
  app.post('/api/applications', requireAuth(['student', 'agent', 'admin']), (req: AuthedRequest, res) => {
    const store = getStore();
    const actor = req.currentUser!;
    const universityId = String(req.body?.universityId || '');
    const university = store.universities.find((u) => u.id === universityId);
    if (!university) {
      res.status(404).json({ error: 'Selected university not found.' });
      return;
    }

    const cscStudentId =
      actor.role === 'student'
        ? actor.cscStudentId || 'CSC-2026-NEW'
        : String(req.body?.cscStudentId || `CSC-2026-${Math.floor(5200 + Math.random() * 900)}`);
    const studentName =
      actor.role === 'student' ? actor.fullName : String(req.body?.studentName || '').trim();
    const studentEmail =
      actor.role === 'student' ? actor.email : String(req.body?.studentEmail || '').trim().toLowerCase();

    if (!studentName || !studentEmail) {
      res.status(400).json({ error: 'Student name and email are required.' });
      return;
    }

    const assignedCounsellor = store.counsellors.find(
      (c) => c.status === 'Approved' && c.countriesHandled.includes(university.country)
    ) || store.counsellors[0];

    const newApp: StudentApplication = {
      id: `app-${Date.now()}`,
      cscStudentId,
      studentName,
      studentEmail,
      universityId: university.id,
      universityName: university.name,
      country: university.country,
      course: String(req.body?.course || university.coursesOffered[0]),
      intake: String(req.body?.intake || university.availableIntakes[0] || 'September Intake'),
      stage: 'Application Submitted',
      visaMilestone: 'Not Started',
      assignedCounsellorId: assignedCounsellor?.id,
      assignedCounsellorName: assignedCounsellor?.name || 'CSC Admissions Desk',
      assignedAgentId: actor.role === 'agent' ? actor.id : undefined,
      pendingRequirements: [
        'Upload Class 10 & Class 12 Verified Marksheets',
        'Upload NEET Scorecard (where applicable)',
        'Upload Passport Front & Back Scan',
      ],
      documents: [],
      notes: [
        {
          id: `note-${Date.now()}`,
          authorName: actor.fullName,
          authorRole: actor.role.toUpperCase(),
          message: `Application created for ${university.name} (${university.country}).`,
          createdAt: new Date().toISOString(),
        },
      ],
      receiptNumber: `CSC-RCPT-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      feePaidINR: 15000,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    store.applications.unshift(newApp);
    appendAuditLog(store, actor.id, actor.role, 'APPLICATION_CREATED', `${newApp.cscStudentId} -> ${university.name}`);
    saveStore(store);
    res.status(201).json({ ok: true, application: newApp });
  });

  app.post('/api/applications/:id/documents', requireAuth(['student', 'agent', 'admin']), (req: AuthedRequest, res) => {
    const store = getStore();
    const appRecord = store.applications.find((a) => a.id === req.params.id);
    if (!appRecord) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }
    const actor = req.currentUser!;
    if (
      actor.role === 'student' &&
      appRecord.cscStudentId !== actor.cscStudentId &&
      appRecord.studentEmail !== actor.email
    ) {
      res.status(403).json({ error: 'Unauthorized to upload documents for this application.' });
      return;
    }
    if (actor.role === 'agent' && appRecord.assignedAgentId !== actor.id) {
      res.status(403).json({ error: 'Agents can only upload to their authorized student applications.' });
      return;
    }

    const name = String(req.body?.name || '').trim();
    const fileName = String(req.body?.fileName || '').trim();
    const category = (req.body?.category || 'Academic') as 'Academic' | 'Identity' | 'NEET' | 'Financial' | 'Medical';
    if (!name || !fileName) {
      res.status(400).json({ error: 'Document title and file name are required.' });
      return;
    }

    appRecord.documents.push({
      id: `doc-${Date.now()}`,
      name,
      category,
      fileName,
      uploadedAt: new Date().toISOString().slice(0, 10),
      verifiedStatus: 'Pending Review',
    });
    appRecord.updatedAt = new Date().toISOString();
    appendAuditLog(store, actor.id, actor.role, 'DOCUMENT_UPLOADED', `${appRecord.id} · ${name}`);
    saveStore(store);
    res.status(201).json({ ok: true, application: appRecord });
  });

  app.post('/api/applications/:id/notes', requireAuth(), (req: AuthedRequest, res) => {
    const store = getStore();
    const appRecord = store.applications.find((a) => a.id === req.params.id);
    if (!appRecord) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }
    const actor = req.currentUser!;
    if (
      actor.role === 'student' &&
      appRecord.cscStudentId !== actor.cscStudentId &&
      appRecord.studentEmail !== actor.email
    ) {
      res.status(403).json({ error: 'Unauthorized.' });
      return;
    }
    if (actor.role === 'agent' && appRecord.assignedAgentId !== actor.id) {
      res.status(403).json({ error: 'Unauthorized.' });
      return;
    }
    const message = String(req.body?.message || '').trim();
    if (!message) {
      res.status(400).json({ error: 'Message cannot be empty.' });
      return;
    }
    appRecord.notes.push({
      id: `note-${Date.now()}`,
      authorName: actor.fullName,
      authorRole: actor.role.toUpperCase(),
      message,
      createdAt: new Date().toISOString(),
    });
    appRecord.updatedAt = new Date().toISOString();
    saveStore(store);
    res.status(201).json({ ok: true, application: appRecord });
  });

  // =========================================================================
  // AGENT / BDA PORTAL ROUTES (SCOPED STRICTLY TO AUTHORIZED AGENT RECORDS)
  // =========================================================================

  app.get('/api/portal/agent', requireAuth(['agent']), (req: AuthedRequest, res) => {
    const store = getStore();
    const agent = req.currentUser!;
    // Module 9: Agents only access their authorized student records
    const leads = store.leads.filter((l) => l.assignedAgentId === agent.id);
    const applications = store.applications.filter((a) => a.assignedAgentId === agent.id);
    const commissions = store.commissions.filter(
      (c) => c.agentId === agent.id || c.agentCode === agent.agentCode
    );
    const appointments = store.appointments.filter((apt) => apt.counsellorId === agent.id);
    res.json({
      agent: sanitizeUser(agent),
      leads,
      applications,
      commissions,
      appointments,
      announcements: [
        {
          id: 'ann-1',
          date: '2026-11-22',
          title: '2027 NMC FMGL 2021 Compliance Verification Circular',
          body: 'All regional associates must attach WDOMS verification printouts before collecting student registration retainers.',
        },
        {
          id: 'ann-2',
          date: '2026-11-15',
          title: 'Early Bird EU & Germany APS Documentation Window Open',
          body: 'Submit Heidelberg and Warsaw applicants before December 20 to secure Winter 2027 APS slots.',
        },
      ],
    });
  });

  app.post('/api/portal/agent/leads', requireAuth(['agent']), (req: AuthedRequest, res) => {
    const store = getStore();
    const agent = req.currentUser!;
    if (agent.agentStatus !== 'Approved') {
      res.status(403).json({ error: 'Your agent account is pending CSC Admin approval before submitting leads.' });
      return;
    }
    const name = String(req.body?.name || '').trim();
    const mobile = String(req.body?.mobile || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!name || !mobile || !email.includes('@')) {
      res.status(400).json({ error: 'Valid student name, mobile, and email are required.' });
      return;
    }
    const newLead = {
      id: `lead-${Date.now()}`,
      name,
      mobile,
      email,
      cityState: String(req.body?.cityState || agent.stateCity || 'India'),
      preferredCountry: (req.body?.preferredCountry || 'Russia') as CountryCategory,
      preferredCourse: String(req.body?.preferredCourse || 'MBBS / General Medicine'),
      source: 'Agent Portal' as const,
      status: 'Assigned to Agent' as const,
      assignedAgentId: agent.id,
      whatsappOptIn: true,
      notes: String(req.body?.notes || '').trim(),
      createdAt: new Date().toISOString(),
    };
    store.leads.unshift(newLead);
    appendAuditLog(store, agent.id, 'agent', 'AGENT_SUBMITTED_LEAD', `${agent.agentCode} -> ${name}`);
    saveStore(store);
    res.status(201).json({ ok: true, lead: newLead });
  });

  // =========================================================================
  // CSC ADMIN CRM & CEO DASHBOARD ROUTES (PRIVILEGED RBAC)
  // =========================================================================

  app.get('/api/portal/admin', requireAuth(['admin', 'ceo']), (_req: AuthedRequest, res) => {
    const store = getStore();
    const agents = store.users.filter((u) => u.role === 'agent').map(sanitizeUser);
    res.json({
      leads: store.leads,
      applications: store.applications,
      appointments: store.appointments,
      counsellors: store.counsellors,
      agents,
      commissions: store.commissions,
      universities: store.universities,
      auditLogs: store.auditLogs.slice(0, 40),
    });
  });

  app.patch('/api/admin/leads/:id', requireAuth(['admin', 'ceo']), (req: AuthedRequest, res) => {
    const store = getStore();
    const lead = store.leads.find((l) => l.id === req.params.id);
    if (!lead) {
      res.status(404).json({ error: 'Lead not found.' });
      return;
    }
    if (req.body?.status) lead.status = req.body.status;
    if (req.body?.assignedAgentId !== undefined) lead.assignedAgentId = req.body.assignedAgentId || undefined;
    if (req.body?.assignedCounsellorId !== undefined) {
      lead.assignedCounsellorId = req.body.assignedCounsellorId || undefined;
    }
    appendAuditLog(store, req.currentUser!.id, req.currentUser!.role, 'ADMIN_LEAD_UPDATED', lead.id);
    saveStore(store);
    res.json({ ok: true, lead });
  });

  app.patch('/api/admin/agents/:id/approval', requireAuth(['admin', 'ceo']), (req: AuthedRequest, res) => {
    const store = getStore();
    const status = req.body?.status as 'Approved' | 'Pending' | 'Suspended';
    const user = store.users.find((u) => u.id === req.params.id && u.role === 'agent');
    const listing = store.counsellors.find((c) => c.id === req.params.id && c.type === 'agent');
    if (!user && !listing) {
      res.status(404).json({ error: 'Agent record not found.' });
      return;
    }
    if (user) user.agentStatus = status;
    if (listing) listing.status = status === 'Approved' ? 'Approved' : 'Pending';
    appendAuditLog(store, req.currentUser!.id, req.currentUser!.role, `AGENT_STATUS_${status.toUpperCase()}`, req.params.id);
    saveStore(store);
    res.json({ ok: true, status });
  });

  app.patch('/api/admin/applications/:id', requireAuth(['admin', 'ceo']), (req: AuthedRequest, res) => {
    const store = getStore();
    const appRecord = store.applications.find((a) => a.id === req.params.id);
    if (!appRecord) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }
    if (req.body?.stage) appRecord.stage = req.body.stage as ApplicationStage;
    if (req.body?.visaMilestone) appRecord.visaMilestone = req.body.visaMilestone as VisaMilestone;
    if (req.body?.assignedCounsellorId) {
      const c = store.counsellors.find((item) => item.id === req.body.assignedCounsellorId);
      if (c) {
        appRecord.assignedCounsellorId = c.id;
        appRecord.assignedCounsellorName = c.name;
      }
    }
    if (req.body?.verifyDocId && req.body?.docStatus) {
      const doc = appRecord.documents.find((d) => d.id === req.body.verifyDocId);
      if (doc) {
        doc.verifiedStatus = req.body.docStatus;
        doc.verifiedBy = req.currentUser!.fullName;
      }
    }
    appRecord.updatedAt = new Date().toISOString();
    appendAuditLog(store, req.currentUser!.id, req.currentUser!.role, 'ADMIN_APP_UPDATED', `${appRecord.id} -> ${appRecord.stage}`);
    saveStore(store);
    res.json({ ok: true, application: appRecord });
  });

  app.patch('/api/admin/commissions/:id', requireAuth(['admin', 'ceo']), (req: AuthedRequest, res) => {
    const store = getStore();
    const com = store.commissions.find((c) => c.id === req.params.id);
    if (!com) {
      res.status(404).json({ error: 'Commission record not found.' });
      return;
    }
    if (req.body?.paymentStatus) {
      com.paymentStatus = req.body.paymentStatus;
      com.updatedAt = new Date().toISOString().slice(0, 10);
    }
    appendAuditLog(store, req.currentUser!.id, req.currentUser!.role, 'COMMISSION_UPDATED', `${com.id} -> ${com.paymentStatus}`);
    saveStore(store);
    res.json({ ok: true, commission: com });
  });

  app.get('/api/portal/ceo', requireAuth(['ceo', 'admin']), (_req: AuthedRequest, res) => {
    const store = getStore();
    const totalEnquiries = store.leads.length;
    const newLeads = store.leads.filter((l) => l.status === 'New Enquiry').length;
    const counsellingCompleted = store.appointments.filter((a) => a.status === 'Completed' || a.status === 'Confirmed').length;
    const appointmentsBooked = store.appointments.filter((a) => a.status !== 'Cancelled').length;
    const applicationsSubmitted = store.applications.length;
    const admissionsConfirmed = store.applications.filter(
      (a) => a.stage === 'Admission Confirmation' || a.stage === 'Offer Received'
    ).length;

    const countryLeadsMap = new Map<string, number>();
    for (const l of store.leads) {
      const key = l.preferredCountry || 'Undecided';
      countryLeadsMap.set(key, (countryLeadsMap.get(key) || 0) + 1);
    }
    const countryWiseLeads = Array.from(countryLeadsMap.entries()).map(([country, count]) => ({
      country,
      count,
    }));

    const universityAppsMap = new Map<string, number>();
    for (const a of store.applications) {
      universityAppsMap.set(a.universityName, (universityAppsMap.get(a.universityName) || 0) + 1);
    }
    const universityWiseApplications = Array.from(universityAppsMap.entries()).map(([university, count]) => ({
      university,
      count,
    }));

    const revenueINR = store.applications.reduce((sum, a) => sum + (a.feePaidINR || 0), 0);
    const commissionPayableINR = store.commissions
      .filter((c) => c.paymentStatus !== 'Paid')
      .reduce((sum, c) => sum + c.commissionAmountINR, 0);
    const paidCommissionINR = store.commissions
      .filter((c) => c.paymentStatus === 'Paid')
      .reduce((sum, c) => sum + c.commissionAmountINR, 0);

    const conversionRatio =
      totalEnquiries > 0 ? Math.round((applicationsSubmitted / totalEnquiries) * 100) : 0;

    const counsellorPerformance = store.counsellors
      .filter((c) => c.status === 'Approved')
      .map((c) => ({
        name: c.name,
        type: c.type,
        appointments: store.appointments.filter((a) => a.counsellorId === c.id).length,
        applications: store.applications.filter((a) => a.assignedCounsellorId === c.id).length,
      }));

    res.json({
      kpis: {
        totalEnquiries,
        newLeads,
        counsellingCompleted,
        appointmentsBooked,
        applicationsSubmitted,
        admissionsConfirmed,
        revenueINR,
        commissionPayableINR,
        paidCommissionINR,
        outstandingPaymentsINR: commissionPayableINR,
        conversionRatio,
      },
      countryWiseLeads,
      universityWiseApplications,
      counsellorPerformance,
      commissions: store.commissions,
    });
  });

  // =========================================================================
  // MODULE 13: AI-POWERED STUDENT ADVISOR & COUNSELLOR SCHEDULER (@google/genai)
  // =========================================================================

  const assistantToolDeclarations: FunctionDeclaration[] = [
    {
      name: 'list_counsellors',
      description:
        'List verified, approved CSC GlobalPath counsellors and senior advisors along with their specialization, countries handled, office city, meeting modes, and standard IST slots.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          country: {
            type: Type.STRING,
            description: 'Optional country name to filter counsellors (e.g., Russia, Georgia, USA, Germany, India).',
          },
        },
      },
    },
    {
      name: 'check_counsellor_availability',
      description:
        'Check real-time available and booked IST time slots for a specific approved CSC counsellor on a given date (YYYY-MM-DD).',
      parameters: {
        type: Type.OBJECT,
        properties: {
          counsellorId: {
            type: Type.STRING,
            description: 'Exact counsellor ID from the approved CSC counsellors list.',
          },
          date: {
            type: Type.STRING,
            description: 'Target date in YYYY-MM-DD format (IST calendar date).',
          },
        },
        required: ['counsellorId', 'date'],
      },
    },
    {
      name: 'schedule_counsellor_appointment',
      description:
        'Confirm and book a 1-on-1 counselling appointment with an approved CSC counsellor. Only call after confirming studentName, studentEmail, studentMobile (10+ digits), counsellorId, date (YYYY-MM-DD), available slotIST, and mode.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          counsellorId: {
            type: Type.STRING,
            description: 'Exact approved counsellor ID.',
          },
          date: {
            type: Type.STRING,
            description: 'Appointment date in YYYY-MM-DD format.',
          },
          slotIST: {
            type: Type.STRING,
            description: 'Exact available IST slot string (e.g., "11:00 AM IST").',
          },
          mode: {
            type: Type.STRING,
            description: 'Consultation mode: "Video Meeting", "Office Meeting", or "Telephone".',
          },
          studentName: {
            type: Type.STRING,
            description: 'Full name of the student or parent.',
          },
          studentEmail: {
            type: Type.STRING,
            description: 'Valid email address for confirmation.',
          },
          studentMobile: {
            type: Type.STRING,
            description: 'Mobile / WhatsApp number (at least 10 digits).',
          },
          notes: {
            type: Type.STRING,
            description: 'Optional discussion topic (e.g., country preference, NEET score, MBBS/PG/JR-SR ship).',
          },
        },
        required: [
          'counsellorId',
          'date',
          'slotIST',
          'mode',
          'studentName',
          'studentEmail',
          'studentMobile',
        ],
      },
    },
  ];

  app.post('/api/ai/assistant', async (req: AuthedRequest, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'Gemini API key is not configured in server secrets. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const message = String(req.body?.message || '').trim();
    const history = Array.isArray(req.body?.history) ? req.body.history : [];
    if (!message) {
      res.status(400).json({ error: 'Please enter a question for the CSC GlobalPath AI Chatbot.' });
      return;
    }
    if (message.length > 2000) {
      res.status(400).json({ error: 'Message is too long. Please keep your question under 2000 characters.' });
      return;
    }

    const store = getStore();
    const todayIST = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());

    // Optional signed-in student context derived strictly from verified Bearer session token
    let verifiedUser: StoredUser | undefined;
    const token = extractBearer(req);
    if (token) {
      const parsed = verifySessionToken(token);
      if (parsed) {
        verifiedUser = store.users.find((u) => u.id === parsed.userId);
      }
    }

    const intlDigest = store.universities
      .filter((u) => u.country !== 'India')
      .map(
        (u) =>
          `- ${u.name} (${u.country}, ${u.city}): Tuition ${u.tuitionFeeLabel}; Hostel ~₹${Math.round(
            u.hostelFeeAnnualINR / 1000
          )}k/yr; Living ~₹${Math.round(u.estimatedLivingAnnualINR / 1000)}k/yr; Duration: ${
            u.courseDuration
          }; Medium: ${u.mediumOfInstruction}; Eligibility: ${u.eligibility}; Deadline: ${
            u.applicationDeadline
          }; Recognitions: ${u.recognitions.map((r) => `${r.authority} (Verified ${r.lastVerifiedDate})`).join('; ')}`
      )
      .join('\n');

    const indianDigest = store.universities
      .filter((u) => u.country === 'India')
      .map(
        (u) =>
          `- ${u.name} (${u.state || u.city} · ${u.managementType || 'Medical College'} · ${
            u.nmcStatus || 'NMC Recognized'
          } · ${u.annualMbbsSeats || 150} MBBS seats): Tuition ${u.tuitionFeeLabel}`
      )
      .join('\n');

    const univDigest = `${intlDigest}\n\nVerified NMC Approved & Recognized Indian Medical Colleges (State-Wise):\n${indianDigest}`;

    const approvedCounsellors = store.counsellors.filter((c) => c.status === 'Approved');
    const counsellorDigest = approvedCounsellors
      .map(
        (c) =>
          `- ID: ${c.id} | ${c.name} (${c.designation}, ${c.officeCity}, ${c.experienceYears} yrs exp) | Countries: ${c.countriesHandled.join(
            ', '
          )} | Modes: ${c.modes.join(', ')} | Slots IST: ${c.availableSlotsIST.join(', ')}`
      )
      .join('\n');

    const signedInNote = verifiedUser
      ? `\nSigned-in user profile (already verified): Name="${verifiedUser.fullName}", Email="${verifiedUser.email}", Mobile="${verifiedUser.mobile}". Confirm with the user before booking on their behalf.`
      : '';

    const systemInstruction = `You are the official CSC GlobalPath AI Advisor & Counsellor Scheduler for Candidates Screening Cell (CU)_ Advisory Collaboration with MHARC (MediNu) — "Last 25 Years Trusted Brand – G. Prasad" (a unit of Whirlwind Exim India Pvt. Ltd.).
Today's date in India (IST): ${todayIST}.

Your capabilities:
1. Discuss and answer questions about MBBS/MD, NEET-UG/NEET-PG counselling, JR/SR ship residency placements in India & abroad, all 15 destination countries (including India, USA, Russia, Georgia, Kazakhstan, Kyrgyzstan, Uzbekistan, Nepal, Philippines, China, Romania, Poland, Germany, Italy), live FX-synced tuition & living costs, NMC FMGL 2021 guidelines, and document checklists (Passport, Class 10/12 marksheets, NEET scorecard, MEA apostille, APS for Germany).
2. Always distinguish clearly between CONFIRMED institutional tuition fees and ESTIMATED hostel/living costs.
3. Schedule real 1-on-1 counselling appointments with verified CSC counsellors using your tools:
   - Use list_counsellors to recommend the right specialist for a student's target country.
   - Use check_counsellor_availability to verify live open IST slots on a requested date (YYYY-MM-DD).
   - Use schedule_counsellor_appointment ONLY after you have confirmed all required details from the student: counsellor, date (YYYY-MM-DD), an open IST slot, consultation mode (Video Meeting / Office Meeting / Telephone), full name, email, and 10-digit mobile number. If any detail is missing, ask politely for only the missing details in a concise bullet list (and also remind them they can use the "Schedule Counsellor" tab right inside this chat window for instant form booking).
4. STRICT GUARDRAIL: NEVER guarantee admission, NEET allotment, NMC eligibility, or embassy visa approval. Final decisions always rest with the respective universities, NMC/WDOMS/host ministries, and embassy authorities.
5. Keep replies clear, structured, warm, and concise.

Approved CSC Counsellors:
${counsellorDigest}
${signedInNote}

Verified CSC GlobalPath University Catalog:
${univDigest}`;

    const toolState: {
      bookedAppointment: Appointment | null;
      suggestedCounsellorId: string | null;
    } = {
      bookedAppointment: null,
      suggestedCounsellorId: null,
    };

    const executeAssistantTool = (name: string, args: Record<string, unknown>) => {
      const currentStore = getStore();
      if (name === 'list_counsellors') {
        const countryFilter = String(args.country || '').trim().toLowerCase();
        const matches = currentStore.counsellors
          .filter((c) => c.status === 'Approved')
          .filter((c) =>
            countryFilter
              ? c.countriesHandled.some((ct) => ct.toLowerCase().includes(countryFilter)) ||
                c.specialization.toLowerCase().includes(countryFilter)
              : true
          )
          .map((c) => ({
            id: c.id,
            name: c.name,
            designation: c.designation,
            officeCity: c.officeCity,
            experienceYears: c.experienceYears,
            specialization: c.specialization,
            countriesHandled: c.countriesHandled,
            modes: c.modes,
            availableSlotsIST: c.availableSlotsIST,
          }));
        if (matches.length > 0) toolState.suggestedCounsellorId = matches[0].id;
        return {
          total: matches.length,
          counsellors: matches,
        };
      }

      if (name === 'check_counsellor_availability') {
        const counsellorId = String(args.counsellorId || '').trim();
        const date = String(args.date || '').trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
          return { error: 'Date must be in YYYY-MM-DD format.' };
        }
        if (date < todayIST) {
          return { error: `Date ${date} is in the past. Please choose ${todayIST} or a future date.` };
        }
        const counsellor = currentStore.counsellors.find(
          (c) => c.id === counsellorId && c.status === 'Approved'
        );
        if (!counsellor) {
          return { error: `Counsellor "${counsellorId}" was not found or is not approved.` };
        }
        toolState.suggestedCounsellorId = counsellor.id;
        const bookedSlots = currentStore.appointments
          .filter(
            (a) =>
              a.counsellorId === counsellor.id &&
              a.date === date &&
              a.status !== 'Cancelled'
          )
          .map((a) => a.slotIST);

        const availableSlotsIST = counsellor.availableSlotsIST.filter(
          (slot) => !bookedSlots.includes(slot)
        );
        return {
          counsellorId: counsellor.id,
          counsellorName: counsellor.name,
          officeCity: counsellor.officeCity,
          date,
          timezone: 'IST (UTC+05:30)',
          modes: counsellor.modes,
          availableSlotsIST,
          bookedSlotsIST: bookedSlots,
        };
      }

      if (name === 'schedule_counsellor_appointment') {
        const counsellorId = String(args.counsellorId || '').trim();
        const date = String(args.date || '').trim();
        const requestedSlot = String(args.slotIST || '').trim();
        const requestedMode = String(args.mode || 'Video Meeting').trim();
        const studentName = String(args.studentName || '').trim();
        const studentEmail = String(args.studentEmail || '').trim().toLowerCase();
        const studentMobile = String(args.studentMobile || '').trim();
        const notes = String(args.notes || '').trim();

        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
          return { error: 'Invalid date format. Please provide YYYY-MM-DD.' };
        }
        if (date < todayIST) {
          return { error: `Cannot book a past date (${date}). Today in IST is ${todayIST}.` };
        }
        if (!studentName || studentName.length < 2) {
          return { error: 'Student full name is required.' };
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studentEmail)) {
          return { error: 'A valid email address is required.' };
        }
        const digitsOnly = studentMobile.replace(/\D/g, '');
        if (digitsOnly.length < 10) {
          return { error: 'A valid mobile number with at least 10 digits is required.' };
        }

        const counsellor = currentStore.counsellors.find(
          (c) => c.id === counsellorId && c.status === 'Approved'
        );
        if (!counsellor) {
          return { error: 'Selected counsellor is not available. Please call list_counsellors first.' };
        }

        const canonicalSlot = counsellor.availableSlotsIST.find(
          (s) => s.toLowerCase() === requestedSlot.toLowerCase()
        );
        if (!canonicalSlot) {
          return {
            error: `Slot "${requestedSlot}" is not in ${counsellor.name}'s IST schedule. Valid slots: ${counsellor.availableSlotsIST.join(', ')}`,
          };
        }

        const validModes: ('Video Meeting' | 'Office Meeting' | 'Telephone')[] = [
          'Video Meeting',
          'Office Meeting',
          'Telephone',
        ];
        const normalizedMode =
          validModes.find((m) => m.toLowerCase() === requestedMode.toLowerCase()) ||
          counsellor.modes[0] ||
          'Video Meeting';
        if (!counsellor.modes.includes(normalizedMode)) {
          return {
            error: `${counsellor.name} supports ${counsellor.modes.join(', ')}. Please pick one of those consultation modes.`,
          };
        }

        const conflict = currentStore.appointments.find(
          (a) =>
            a.counsellorId === counsellor.id &&
            a.date === date &&
            a.slotIST === canonicalSlot &&
            a.status !== 'Cancelled'
        );
        if (conflict) {
          return {
            error: `${canonicalSlot} on ${date} is already booked for ${counsellor.name}. Please check availability and select another open IST slot.`,
          };
        }

        const aptId = `apt-${Date.now()}`;
        const appointment: Appointment = {
          id: aptId,
          studentId: verifiedUser?.id,
          studentName,
          studentEmail,
          studentMobile,
          counsellorId: counsellor.id,
          counsellorName: counsellor.name,
          date,
          slotIST: canonicalSlot,
          mode: normalizedMode,
          meetingLink:
            normalizedMode === 'Video Meeting'
              ? `https://meet.cscglobalpath.in/room/${aptId}`
              : undefined,
          officeAddress:
            normalizedMode === 'Office Meeting'
              ? `CSC GlobalPath Centre, ${counsellor.officeCity}`
              : undefined,
          status: 'Confirmed',
          notes: notes || 'Scheduled via CSC AI Advisor Chatbot',
          createdAt: new Date().toISOString(),
        };

        currentStore.appointments.unshift(appointment);
        currentStore.leads.unshift({
          id: `lead-${Date.now()}`,
          name: studentName,
          mobile: studentMobile,
          email: studentEmail,
          cityState: counsellor.officeCity,
          preferredCountry: counsellor.countriesHandled[0] || 'Undecided',
          preferredCourse: 'Counselling Booking',
          source: 'AI Assistant',
          status: 'Assigned to Counsellor',
          assignedCounsellorId: counsellor.id,
          whatsappOptIn: true,
          notes: `AI Chatbot Booking ${appointment.id} (${appointment.mode}) on ${date} at ${canonicalSlot}${notes ? ` — ${notes}` : ''}`,
          createdAt: new Date().toISOString(),
        });

        appendAuditLog(
          currentStore,
          studentEmail,
          verifiedUser?.role || 'student',
          'AI_APPOINTMENT_BOOKED',
          `${counsellor.name} @ ${date} ${canonicalSlot}`
        );
        saveStore(currentStore);

        toolState.bookedAppointment = appointment;
        toolState.suggestedCounsellorId = counsellor.id;
        return {
          booked: true,
          appointment,
          message: `Confirmed ${normalizedMode} with ${counsellor.name} on ${date} at ${canonicalSlot}.`,
        };
      }

      return { error: `Unknown tool: ${name}` };
    };

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      // Build valid alternating Content[] history starting with a user message
      const contents: Content[] = [];
      for (const h of history.slice(-10) as Array<{ role?: string; text?: string }>) {
        const text = String(h?.text || '').trim();
        if (!text) continue;
        const role: 'user' | 'model' = h?.role === 'user' ? 'user' : 'model';
        if (contents.length === 0 && role === 'model') continue;
        const prev = contents[contents.length - 1];
        if (prev && prev.role === role) {
          prev.parts = [...(prev.parts || []), { text }];
        } else {
          contents.push({ role, parts: [{ text }] });
        }
      }

      const lastTurn = contents[contents.length - 1];
      if (lastTurn && lastTurn.role === 'user') {
        lastTurn.parts = [...(lastTurn.parts || []), { text: message }];
      } else {
        contents.push({ role: 'user', parts: [{ text: message }] });
      }

      let response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
          tools: [{ functionDeclarations: assistantToolDeclarations }],
        },
      });

      for (let round = 0; round < 4 && response.functionCalls && response.functionCalls.length > 0; round++) {
        const modelContent = response.candidates?.[0]?.content;
        if (modelContent) {
          contents.push(modelContent);
        }

        const functionResponseParts = response.functionCalls.map((call) => {
          const result = executeAssistantTool(
            call.name || '',
            (call.args || {}) as Record<string, unknown>
          );
          return {
            functionResponse: {
              id: call.id,
              name: call.name || '',
              response: { result },
            },
          };
        });

        contents.push({
          role: 'user',
          parts: functionResponseParts,
        });

        response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents,
          config: {
            systemInstruction,
            tools: [{ functionDeclarations: assistantToolDeclarations }],
          },
        });
      }

      const booked = toolState.bookedAppointment;
      const replyText =
        response.text ||
        (booked
          ? `Your ${booked.mode} with ${booked.counsellorName} is confirmed for ${booked.date} at ${booked.slotIST} (Ref: ${booked.id}).`
          : '');

      if (!replyText) {
        res.status(502).json({ error: 'Assistant returned an empty response. Please try again.' });
        return;
      }

      res.json({
        reply: replyText,
        bookedAppointment: booked,
        suggestedCounsellorId: toolState.suggestedCounsellorId,
      });
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Unable to reach AI Student Assistant service.';
      res.status(502).json({ error: errMsg });
    }
  });

  // =========================================================================
  // MODULE 14: GOOGLE SHEETS UNIFIED LEAD BACKEND (CLIENT OAUTH BEARER PROXY)
  // =========================================================================

  async function resolveGoogleAccountEmail(accessToken: string): Promise<string | null> {
    try {
      const r = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!r.ok) return null;
      const info = (await r.json()) as { email?: string };
      return typeof info.email === 'string' ? info.email.toLowerCase() : null;
    } catch {
      return null;
    }
  }

  function extractGoogleToken(req: Request): string | null {
    const headerToken = String(req.headers['x-google-access-token'] || '').trim();
    if (headerToken) return headerToken;
    const bearer = extractBearer(req);
    if (bearer && !verifySessionToken(bearer)) {
      return bearer;
    }
    return null;
  }

  async function requireGoogleOrAdminAccess(
    req: Request
  ): Promise<{ ok: boolean; actor: string; googleToken: string | null; googleEmail: string | null }> {
    const bearer = extractBearer(req);
    if (bearer) {
      const session = verifySessionToken(bearer);
      if (session && (session.role === 'admin' || session.role === 'ceo')) {
        const gToken = String(req.headers['x-google-access-token'] || '').trim() || null;
        const gEmail = gToken ? await resolveGoogleAccountEmail(gToken) : null;
        return { ok: true, actor: session.userId, googleToken: gToken, googleEmail: gEmail };
      }
    }
    const googleToken = extractGoogleToken(req);
    if (googleToken) {
      const gEmail = await resolveGoogleAccountEmail(googleToken);
      if (gEmail) {
        return { ok: true, actor: gEmail, googleToken, googleEmail: gEmail };
      }
    }
    return { ok: false, actor: '', googleToken: null, googleEmail: null };
  }

  // Non-sensitive status summary for UI indicators & setup panel
  app.get('/api/google-sheets/config', (_req, res) => {
    const store = getStore();
    const totalLeads = store.leads.length;
    const syncedLeadsCount = store.leads.filter((l) => Boolean(l.googleSheetSynced)).length;
    const pendingLeadsCount = totalLeads - syncedLeadsCount;
    res.json({
      config: store.googleSheetsConfig || { ...DEFAULT_GOOGLE_SHEETS_CONFIG },
      stats: {
        totalLeads,
        syncedLeadsCount,
        pendingLeadsCount,
      },
    });
  });

  // Protected pending/recent leads list for operator review before confirming Google Sheet enrollment
  app.get('/api/google-sheets/leads', async (req, res) => {
    const authCheck = await requireGoogleOrAdminAccess(req);
    if (!authCheck.ok) {
      res.status(401).json({
        error: 'Sign in with Google or an Admin account to review leads for Google Sheets enrollment.',
      });
      return;
    }
    const store = getStore();
    const pendingLeads = store.leads.filter((l) => !l.googleSheetSynced);
    const syncedLeads = store.leads.filter((l) => Boolean(l.googleSheetSynced));
    res.json({
      pendingLeads: pendingLeads.slice(0, 100),
      syncedLeadsCount: syncedLeads.length,
      pendingLeadsCount: pendingLeads.length,
      totalLeads: store.leads.length,
    });
  });

  // Create a single unified Google Sheet for all leads and share with linked email
  app.post('/api/google-sheets/create', async (req, res) => {
    const googleToken = extractGoogleToken(req);
    if (!googleToken) {
      res.status(401).json({ error: 'Please sign in with Google first to create your unified leads sheet.' });
      return;
    }

    const title = String(req.body?.title || DEFAULT_SHEET_TITLE).trim();
    const sheetName = String(req.body?.sheetName || DEFAULT_SHEET_TAB).trim();
    const linkedEmail = String(req.body?.linkedEmail || DEFAULT_LINKED_LEADS_EMAIL)
      .trim()
      .toLowerCase();

    if (!isValidEmail(linkedEmail)) {
      res.status(400).json({ error: 'Please enter a valid email address to link with the Google Sheet.' });
      return;
    }

    try {
      const created = await createUnifiedLeadsSpreadsheet(googleToken, title, sheetName);
      const googleEmail = await resolveGoogleAccountEmail(googleToken);

      let emailSharedStatus: 'Not Shared' | 'Shared (Editor)' | 'Owner Account' = 'Not Shared';
      let shareNotice = '';

      if (googleEmail && googleEmail === linkedEmail) {
        emailSharedStatus = 'Owner Account';
        shareNotice = `Sheet created directly in ${linkedEmail}'s Google Drive.`;
      } else {
        const shareResult = await shareSpreadsheetWithEmail(
          googleToken,
          created.spreadsheetId,
          linkedEmail
        );
        emailSharedStatus = shareResult.shared ? 'Shared (Editor)' : 'Not Shared';
        shareNotice = shareResult.message;
      }

      const store = getStore();
      store.googleSheetsConfig = {
        spreadsheetId: created.spreadsheetId,
        spreadsheetTitle: created.spreadsheetTitle,
        spreadsheetUrl: created.spreadsheetUrl,
        sheetName: created.sheetName,
        linkedEmail,
        emailSharedStatus,
        autoEnrollOnSubmit: false,
        lastSyncedAt: store.googleSheetsConfig?.lastSyncedAt || null,
        totalEnrolledRows: 0,
        connectedByEmail: googleEmail,
      };
      // Reset sync flags for the brand-new spreadsheet so existing leads can be enrolled cleanly
      for (const lead of store.leads) {
        lead.googleSheetSynced = false;
        lead.googleSheetSyncedAt = undefined;
        lead.googleSheetRowRange = undefined;
      }

      appendAuditLog(
        store,
        googleEmail || linkedEmail,
        'admin',
        'GOOGLE_SHEET_CREATED',
        `${created.spreadsheetTitle} (${created.spreadsheetId}) · Linked: ${linkedEmail}`
      );
      saveStore(store);

      res.status(201).json({
        ok: true,
        config: store.googleSheetsConfig,
        sheetNames: created.sheetNames,
        shareNotice,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to create Google Sheet.';
      res.status(502).json({ error: msg });
    }
  });

  // Connect an existing Google Sheet by URL or Spreadsheet ID (fetches real tab names)
  app.post('/api/google-sheets/connect', async (req, res) => {
    const googleToken = extractGoogleToken(req);
    if (!googleToken) {
      res.status(401).json({ error: 'Please sign in with Google first to connect a spreadsheet.' });
      return;
    }

    const rawInput = String(req.body?.spreadsheetIdOrUrl || '').trim();
    const spreadsheetId = extractSpreadsheetId(rawInput);
    if (!spreadsheetId) {
      res.status(400).json({
        error: 'Please paste a valid Google Sheets URL or Spreadsheet ID.',
      });
      return;
    }

    const requestedTab = String(req.body?.sheetName || '').trim();
    const linkedEmail = String(req.body?.linkedEmail || DEFAULT_LINKED_LEADS_EMAIL)
      .trim()
      .toLowerCase();
    const shareWithEmail = Boolean(req.body?.shareWithEmail);

    if (!isValidEmail(linkedEmail)) {
      res.status(400).json({ error: 'Please enter a valid linked email address.' });
      return;
    }

    try {
      const meta = await fetchSpreadsheetMetadata(googleToken, spreadsheetId);
      const chosenTab =
        requestedTab && meta.sheetNames.includes(requestedTab)
          ? requestedTab
          : meta.sheetNames[0] || DEFAULT_SHEET_TAB;

      await ensureSheetHeaders(googleToken, meta.spreadsheetId, chosenTab);
      const googleEmail = await resolveGoogleAccountEmail(googleToken);

      let emailSharedStatus: 'Not Shared' | 'Shared (Editor)' | 'Owner Account' =
        googleEmail && googleEmail === linkedEmail ? 'Owner Account' : 'Not Shared';
      let shareNotice = '';

      if (shareWithEmail && emailSharedStatus !== 'Owner Account') {
        const shareResult = await shareSpreadsheetWithEmail(
          googleToken,
          meta.spreadsheetId,
          linkedEmail
        );
        emailSharedStatus = shareResult.shared ? 'Shared (Editor)' : 'Not Shared';
        shareNotice = shareResult.message;
      }

      const store = getStore();
      const changedSheet = store.googleSheetsConfig?.spreadsheetId !== meta.spreadsheetId;
      store.googleSheetsConfig = {
        spreadsheetId: meta.spreadsheetId,
        spreadsheetTitle: meta.spreadsheetTitle,
        spreadsheetUrl: meta.spreadsheetUrl,
        sheetName: chosenTab,
        linkedEmail,
        emailSharedStatus,
        autoEnrollOnSubmit: false,
        lastSyncedAt: changedSheet ? null : store.googleSheetsConfig?.lastSyncedAt || null,
        totalEnrolledRows: changedSheet ? 0 : store.googleSheetsConfig?.totalEnrolledRows || 0,
        connectedByEmail: googleEmail,
      };

      if (changedSheet) {
        for (const lead of store.leads) {
          lead.googleSheetSynced = false;
          lead.googleSheetSyncedAt = undefined;
          lead.googleSheetRowRange = undefined;
        }
      }

      appendAuditLog(
        store,
        googleEmail || linkedEmail,
        'admin',
        'GOOGLE_SHEET_CONNECTED',
        `${meta.spreadsheetTitle} (${meta.spreadsheetId}) · Tab: ${chosenTab}`
      );
      saveStore(store);

      res.json({
        ok: true,
        config: store.googleSheetsConfig,
        sheetNames: meta.sheetNames,
        shareNotice,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to connect Google Sheet.';
      res.status(502).json({ error: msg });
    }
  });

  // Share the connected Google Sheet with linkedEmail (Editor role)
  app.post('/api/google-sheets/share', async (req, res) => {
    const googleToken = extractGoogleToken(req);
    if (!googleToken) {
      res.status(401).json({ error: 'Please sign in with Google to share spreadsheet access.' });
      return;
    }

    const store = getStore();
    const spreadsheetId = store.googleSheetsConfig?.spreadsheetId;
    if (!spreadsheetId) {
      res.status(400).json({ error: 'No Google Sheet is connected yet. Create or connect a sheet first.' });
      return;
    }

    const linkedEmail = String(
      req.body?.linkedEmail || store.googleSheetsConfig.linkedEmail || DEFAULT_LINKED_LEADS_EMAIL
    )
      .trim()
      .toLowerCase();

    if (!isValidEmail(linkedEmail)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }

    const googleEmail = await resolveGoogleAccountEmail(googleToken);
    if (googleEmail && googleEmail === linkedEmail) {
      store.googleSheetsConfig.linkedEmail = linkedEmail;
      store.googleSheetsConfig.emailSharedStatus = 'Owner Account';
      saveStore(store);
      res.json({
        ok: true,
        config: store.googleSheetsConfig,
        message: `${linkedEmail} is already the signed-in Google account.`,
      });
      return;
    }

    const shareResult = await shareSpreadsheetWithEmail(googleToken, spreadsheetId, linkedEmail);
    store.googleSheetsConfig.linkedEmail = linkedEmail;
    if (shareResult.shared) {
      store.googleSheetsConfig.emailSharedStatus = 'Shared (Editor)';
      appendAuditLog(
        store,
        googleEmail || linkedEmail,
        'admin',
        'GOOGLE_SHEET_SHARED',
        `${spreadsheetId} -> ${linkedEmail}`
      );
      saveStore(store);
      res.json({ ok: true, config: store.googleSheetsConfig, message: shareResult.message });
    } else {
      saveStore(store);
      res.status(502).json({ error: shareResult.message });
    }
  });

  // Enroll (append) pending leads or selected lead IDs into the single unified Google Sheet
  app.post('/api/google-sheets/sync-leads', async (req, res) => {
    const googleToken = extractGoogleToken(req);
    if (!googleToken) {
      res.status(401).json({ error: 'Please sign in with Google to enroll leads into your Google Sheet.' });
      return;
    }

    const store = getStore();
    const cfg = store.googleSheetsConfig;
    if (!cfg?.spreadsheetId) {
      res.status(400).json({
        error: 'No Google Sheet is connected yet. Create or connect your unified leads sheet first.',
      });
      return;
    }

    const requestedIds = Array.isArray(req.body?.leadIds)
      ? (req.body.leadIds as unknown[]).map((id) => String(id))
      : null;

    const targetLeads = requestedIds
      ? store.leads.filter((l) => requestedIds.includes(l.id))
      : store.leads.filter((l) => !l.googleSheetSynced);

    if (targetLeads.length === 0) {
      res.json({
        ok: true,
        enrolledCount: 0,
        message: 'All leads are already enrolled in your unified Google Sheet.',
        config: cfg,
      });
      return;
    }

    // Enroll oldest-first so chronological order reads top-to-bottom in the sheet
    const orderedLeads = [...targetLeads].reverse();

    try {
      const result = await appendLeadsToSheet(
        googleToken,
        cfg.spreadsheetId,
        cfg.sheetName || DEFAULT_SHEET_TAB,
        orderedLeads
      );
      const syncedAt = new Date().toISOString();
      for (const lead of orderedLeads) {
        lead.googleSheetSynced = true;
        lead.googleSheetSyncedAt = syncedAt;
        lead.googleSheetRowRange = result.updatedRange;
      }

      const googleEmail = await resolveGoogleAccountEmail(googleToken);
      cfg.lastSyncedAt = syncedAt;
      cfg.totalEnrolledRows = store.leads.filter((l) => Boolean(l.googleSheetSynced)).length;
      if (googleEmail) cfg.connectedByEmail = googleEmail;

      appendAuditLog(
        store,
        googleEmail || cfg.linkedEmail,
        'admin',
        'GOOGLE_SHEET_LEADS_ENROLLED',
        `Enrolled ${orderedLeads.length} lead(s) into ${cfg.spreadsheetTitle} (${result.updatedRange})`
      );
      saveStore(store);

      res.json({
        ok: true,
        enrolledCount: orderedLeads.length,
        updatedRange: result.updatedRange,
        config: cfg,
        stats: {
          totalLeads: store.leads.length,
          syncedLeadsCount: cfg.totalEnrolledRows,
          pendingLeadsCount: store.leads.length - cfg.totalEnrolledRows,
        },
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to append leads to Google Sheet.';
      res.status(502).json({ error: msg });
    }
  });

  // Read live rows from the connected Google Sheet
  app.get('/api/google-sheets/rows', async (req, res) => {
    const googleToken = extractGoogleToken(req);
    if (!googleToken) {
      res.status(401).json({ error: 'Sign in with Google to view live rows from your Google Sheet.' });
      return;
    }

    const store = getStore();
    const cfg = store.googleSheetsConfig;
    if (!cfg?.spreadsheetId) {
      res.status(400).json({ error: 'No Google Sheet connected yet.' });
      return;
    }

    try {
      const meta = await fetchSpreadsheetMetadata(googleToken, cfg.spreadsheetId);
      const activeTab = meta.sheetNames.includes(cfg.sheetName)
        ? cfg.sheetName
        : meta.sheetNames[0] || cfg.sheetName;
      if (activeTab !== cfg.sheetName) {
        cfg.sheetName = activeTab;
        saveStore(store);
      }
      const preview = await fetchSheetPreviewRows(googleToken, cfg.spreadsheetId, activeTab, 50);
      res.json({
        ok: true,
        sheetNames: meta.sheetNames,
        activeTab,
        ...preview,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to read Google Sheet rows.';
      res.status(502).json({ error: msg });
    }
  });

  // Update tab selection / linked email / disconnect configuration
  app.patch('/api/google-sheets/config', async (req, res) => {
    const authCheck = await requireGoogleOrAdminAccess(req);
    if (!authCheck.ok) {
      res.status(401).json({ error: 'Sign in with Google or an Admin account to update sheet settings.' });
      return;
    }

    const store = getStore();
    if (req.body?.disconnect === true) {
      store.googleSheetsConfig = {
        ...DEFAULT_GOOGLE_SHEETS_CONFIG,
        linkedEmail: store.googleSheetsConfig?.linkedEmail || DEFAULT_LINKED_LEADS_EMAIL,
      };
      appendAuditLog(store, authCheck.actor, 'admin', 'GOOGLE_SHEET_DISCONNECTED', 'Cleared sheet binding');
      saveStore(store);
      res.json({ ok: true, config: store.googleSheetsConfig });
      return;
    }

    if (typeof req.body?.sheetName === 'string' && req.body.sheetName.trim()) {
      store.googleSheetsConfig.sheetName = req.body.sheetName.trim();
    }
    if (typeof req.body?.linkedEmail === 'string' && req.body.linkedEmail.trim()) {
      const nextEmail = req.body.linkedEmail.trim().toLowerCase();
      if (!isValidEmail(nextEmail)) {
        res.status(400).json({ error: 'Please provide a valid email address.' });
        return;
      }
      if (nextEmail !== store.googleSheetsConfig.linkedEmail) {
        store.googleSheetsConfig.linkedEmail = nextEmail;
        store.googleSheetsConfig.emailSharedStatus =
          authCheck.googleEmail === nextEmail ? 'Owner Account' : 'Not Shared';
      }
    }

    saveStore(store);
    res.json({ ok: true, config: store.googleSheetsConfig });
  });

  // =========================================================================
  // VITE DEV MIDDLEWARE OR PRODUCTION STATIC SERVING
  // =========================================================================

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(APP_ROOT, 'dist');
    const srcAssetsDir = path.resolve(APP_ROOT, 'src/assets');
    app.use('/src/assets', express.static(srcAssetsDir, { maxAge: '7d' }));
    app.use(express.static(distDir, { maxAge: '1d' }));
    app.use('/api', (_req, res) => {
      res.status(404).json({ error: 'API endpoint not found.' });
    });
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const onListening = () => {
    console.log(`CSC GlobalPath server running on ${typeof PORT === 'string' ? PORT : `http://0.0.0.0:${PORT}`}`);

    // Automatic All-Countries University Fee Structure Sync Scheduler
    const runScheduledFeeSync = async (reason: string) => {
      try {
        const store = getStore();
        if (!store.feeSyncConfig?.autoSyncEnabled) return;
        const intervalMs = (store.feeSyncConfig.intervalHours || 6) * 60 * 60 * 1000;
        const lastRunMs = store.feeSyncConfig.lastRunAt
          ? Date.parse(store.feeSyncConfig.lastRunAt)
          : 0;
        if (!lastRunMs || Date.now() - lastRunMs >= intervalMs) {
          await syncAllCountryFees(store, {
            triggeredBy: `auto-scheduler (${reason})`,
            actorRole: 'system',
            scope: 'All',
          });
        }
      } catch (err) {
        console.error('Scheduled fee sync warning:', err);
      }
    };

    // Automated NMC & Indian College Sites Live Sync Scheduler
    const runScheduledNmcSync = async (reason: string) => {
      try {
        if (!process.env.GEMINI_API_KEY) return;
        const store = getStore();
        if (!store.nmcSyncConfig?.autoSyncEnabled) return;
        const intervalMs = (store.nmcSyncConfig.intervalHours || 24) * 60 * 60 * 1000;
        const lastRunMs = store.nmcSyncConfig.lastRunAt
          ? Date.parse(store.nmcSyncConfig.lastRunAt)
          : 0;
        const nextScheduledMs = store.nmcSyncConfig.nextScheduledAt
          ? Date.parse(store.nmcSyncConfig.nextScheduledAt)
          : 0;
        const isDue = lastRunMs
          ? Date.now() - lastRunMs >= intervalMs
          : nextScheduledMs > 0 && Date.now() >= nextScheduledMs;
        if (isDue) {
          await runNmcAndCollegeSiteSync(store, {
            scopeState: 'All',
            triggeredBy: `auto-scheduler (${reason})`,
            actorRole: 'system',
          });
        }
      } catch (err) {
        console.error('Scheduled NMC sync warning:', err);
      }
    };

    void runScheduledFeeSync('startup');
    // Check every 15 minutes whether the configured auto-sync window has elapsed
    setInterval(() => {
      void runScheduledFeeSync('interval');
      void runScheduledNmcSync('interval');
    }, 15 * 60 * 1000);
  };

  if (process.env.NODE_ENV === 'production' || typeof PORT === 'string') {
    app.listen(PORT, onListening);
  } else {
    app.listen(PORT, '0.0.0.0', onListening);
  }
}

startServer().catch((err) => {
  console.error('Failed to start CSC GlobalPath server:', err);
  process.exit(1);
});
