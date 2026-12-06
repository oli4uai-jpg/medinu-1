export type CountryCategory =
  | 'India'
  | 'USA'
  | 'Russia'
  | 'Georgia'
  | 'Kazakhstan'
  | 'Kyrgyzstan'
  | 'Uzbekistan'
  | 'Nepal'
  | 'Philippines'
  | 'China'
  | 'Romania'
  | 'Poland'
  | 'Germany'
  | 'Italy'
  | 'Other';

export type UserRole = 'student' | 'parent' | 'agent' | 'admin' | 'ceo';

export type ApplicationStage =
  | 'New Enquiry'
  | 'Counselling'
  | 'University Shortlist'
  | 'Application Submitted'
  | 'University Review'
  | 'Offer Received'
  | 'Student Decision'
  | 'Admission Confirmation';

export type VisaMilestone =
  | 'Not Started'
  | 'Invitation Letter Issued'
  | 'Apostille & Translation'
  | 'Embassy Visa Filed'
  | 'Visa Stamped & Travel Ready';

export interface RegulatoryRecognition {
  authority: string;
  status: string;
  sourceName: string;
  sourceUrl: string;
  lastVerifiedDate: string;
}

export type SupportedCurrency = 'INR' | 'USD' | 'EUR' | 'RUB' | 'KZT' | 'PHP' | 'CNY';

export interface FeeSyncConfig {
  autoSyncEnabled: boolean;
  intervalHours: 1 | 6 | 12 | 24;
  fxProvider: string;
  lastRunAt: string | null;
  nextScheduledAt: string | null;
}

export interface FeeSyncRun {
  id: string;
  triggeredBy: string;
  scope: CountryCategory | 'All';
  providerUsed: string;
  liveRatesFetched: boolean;
  universitiesUpdated: number;
  countriesCovered: number;
  fxRatesToINR: Record<SupportedCurrency, number>;
  completedAt: string;
}

export interface CountryFeeSummary {
  country: CountryCategory;
  universityCount: number;
  currencies: SupportedCurrency[];
  minTuitionAnnualINR: number;
  maxTuitionAnnualINR: number;
  lastFeeSyncAt: string | null;
}

export interface FeeSyncStatusResponse {
  config: FeeSyncConfig;
  fxRatesToINR: Record<SupportedCurrency, number>;
  latestRun: FeeSyncRun | null;
  history: FeeSyncRun[];
  countrySummary: CountryFeeSummary[];
}

export interface GoogleSheetsLeadConfig {
  spreadsheetId: string | null;
  spreadsheetTitle: string;
  spreadsheetUrl: string | null;
  sheetName: string;
  linkedEmail: string;
  emailSharedStatus: 'Not Shared' | 'Shared (Editor)' | 'Owner Account';
  autoEnrollOnSubmit: boolean;
  lastSyncedAt: string | null;
  totalEnrolledRows: number;
  connectedByEmail: string | null;
}

export interface NmcSyncConfig {
  autoSyncEnabled: boolean;
  intervalHours: 6 | 12 | 24 | 72;
  lastRunAt: string | null;
  nextScheduledAt: string | null;
  totalFeeUpdatesApplied: number;
  totalNewCollegesAdded: number;
}

export interface NmcSourceCitation {
  title: string;
  url: string;
}

export interface NmcPortalCheck {
  label: string;
  url: string;
  reachable: boolean;
  httpStatus?: number;
  checkedAt: string;
}

export interface NmcUpdateItem {
  id: string;
  category: 'fee_update' | 'seat_or_status_update' | 'new_upcoming_college';
  state: string;
  collegeName: string;
  summary: string;
  previousValue?: string;
  updatedValue: string;
  sourceUrl: string;
  appliedToDirectory: boolean;
  detectedAt: string;
}

export interface NmcSyncRun {
  id: string;
  scopeState: string; // 'All' or specific Indian state
  triggeredBy: string;
  status: 'completed' | 'partial';
  feeUpdatesApplied: number;
  seatOrStatusUpdatesApplied: number;
  newCollegesAdded: number;
  upcomingCollegesTracked: number;
  summary: string;
  updates: NmcUpdateItem[];
  portalChecks: NmcPortalCheck[];
  citations: NmcSourceCitation[];
  completedAt: string;
}

export interface NmcSyncStatusResponse {
  config: NmcSyncConfig;
  latestRun: NmcSyncRun | null;
  history: NmcSyncRun[];
  recentUpdates: NmcUpdateItem[];
  statePortals: Record<string, { label: string; url: string }>;
  totalIndianColleges: number;
  totalIndianStates: number;
}

export interface University {
  id: string;
  slug: string;
  name: string;
  country: CountryCategory;
  city: string;
  state?: string;
  managementType?:
    | 'Government / INI'
    | 'State Government'
    | 'Deemed University'
    | 'Private / Trust'
    | 'Public / State Govt'
    | 'Federal / Military Govt'
    | 'Private';
  nmcStatus?: 'NMC Recognized' | 'NMC Approved';
  accreditationBody?: 'LCME (MD)' | 'COCA (DO)';
  annualMbbsSeats?: number;
  affiliatingUniversity?: string;
  establishedYear?: number;
  imageUrl?: string;
  officialWebsite: string;
  officialFeePageUrl?: string;
  officialContactEmail: string;
  officialContactPhone: string;
  coursesOffered: string[];
  nativeCurrency?: SupportedCurrency;
  nativeTuitionAnnual?: number;
  fxRateToINR?: number;
  feeDurationYears?: number;
  lastFeeSyncAt?: string;
  feeSyncSource?: string;
  tuitionFeeAnnualINR: number; // Confirmed institutional tuition in INR equivalent
  tuitionFeeLabel: string; // e.g., "RUB 420,000 / yr (~₹3.95 Lakhs)"
  hostelFeeAnnualINR: number;
  estimatedLivingAnnualINR: number;
  totalEstimatedCourseCostINR: number;
  courseDuration: string;
  mediumOfInstruction: string;
  eligibility: string;
  applicationDeadline: string;
  availableIntakes: string[];
  facilities: string[];
  campusInfo: string;
  clinicalTrainingInfo: string;
  recognitions: RegulatoryRecognition[];
  lastVerifiedDate: string;
  featured?: boolean;
}

export interface CounsellorReview {
  id: string;
  studentName: string;
  city: string;
  admittedUniversity: string;
  rating: number;
  comment: string;
  verifiedDate: string;
}

export interface Counsellor {
  id: string;
  type: 'counsellor' | 'agent';
  name: string;
  designation: string;
  photoUrl?: string;
  qualification: string;
  experienceYears: number;
  languages: string[];
  specialization: string;
  countriesHandled: CountryCategory[];
  modes: ('Video Meeting' | 'Office Meeting' | 'Telephone')[];
  officeCity: string;
  status: 'Approved' | 'Pending';
  agentCode?: string;
  availableSlotsIST: string[];
  reviews: CounsellorReview[];
}

export interface Appointment {
  id: string;
  studentId?: string;
  studentName: string;
  studentEmail: string;
  studentMobile: string;
  counsellorId: string;
  counsellorName: string;
  date: string; // YYYY-MM-DD
  slotIST: string; // e.g., "11:00 AM IST"
  mode: 'Video Meeting' | 'Office Meeting' | 'Telephone';
  meetingLink?: string;
  officeAddress?: string;
  status: 'Confirmed' | 'Rescheduled' | 'Cancelled' | 'Completed';
  notes?: string;
  createdAt: string;
}

export interface StudentDocument {
  id: string;
  name: string;
  category: 'Academic' | 'Identity' | 'NEET' | 'Financial' | 'Medical';
  fileName: string;
  uploadedAt: string;
  verifiedStatus: 'Pending Review' | 'Verified' | 'Re-upload Required';
  verifiedBy?: string;
}

export interface ApplicationNote {
  id: string;
  authorName: string;
  authorRole: string;
  message: string;
  createdAt: string;
}

export interface StudentApplication {
  id: string;
  cscStudentId: string;
  studentName: string;
  studentEmail: string;
  universityId: string;
  universityName: string;
  country: CountryCategory;
  course: string;
  intake: string;
  stage: ApplicationStage;
  visaMilestone: VisaMilestone;
  assignedCounsellorId?: string;
  assignedCounsellorName?: string;
  assignedAgentId?: string;
  pendingRequirements: string[];
  documents: StudentDocument[];
  notes: ApplicationNote[];
  receiptNumber: string;
  feePaidINR: number;
  createdAt: string;
  updatedAt: string;
}

export interface LeadRecord {
  id: string;
  name: string;
  mobile: string;
  email: string;
  cityState: string;
  preferredCountry: CountryCategory | 'Undecided';
  preferredCourse: string;
  source: 'Website Hero' | 'University Directory' | 'WhatsApp Enquiry' | 'Webinar Registration' | 'Agent Portal' | 'AI Assistant' | 'NEET Predictor Registration' | 'JR/SR Residency Desk';
  status: 'New Enquiry' | 'Assigned to Agent' | 'Assigned to Counsellor' | 'Counselling Done' | 'Converted to Application';
  assignedAgentId?: string;
  assignedCounsellorId?: string;
  whatsappOptIn: boolean;
  notes?: string;
  googleSheetSynced?: boolean;
  googleSheetSyncedAt?: string;
  googleSheetRowRange?: string;
  createdAt: string;
}

export interface CommissionRecord {
  id: string;
  agentId: string;
  agentCode: string;
  agentName: string;
  studentCscId: string;
  studentName: string;
  universityName: string;
  commissionAmountINR: number;
  paymentStatus: 'Pending Admission' | 'Approved Payable' | 'Paid';
  statementRef: string;
  updatedAt: string;
}

export interface Webinar {
  id: string;
  title: string;
  speaker: string;
  dateIST: string;
  timeIST: string;
  topic: string;
  seatsRemaining: number;
  registeredEmails: string[];
}

export interface KnowledgeArticle {
  id: string;
  slug: string;
  title: string;
  category: string;
  readTime: string;
  publishedDate: string;
  summary: string;
  content: string[];
}

export interface UserProfile {
  id: string;
  role: UserRole;
  cscStudentId?: string;
  agentCode?: string;
  agentStatus?: 'Approved' | 'Pending' | 'Suspended';
  fullName: string;
  email: string;
  mobile: string;
  emailVerified: boolean;
  mobileVerified: boolean;
  dateOfBirth?: string;
  stateCity?: string;
  neetScore?: string;
  neetYear?: string;
  class10Marks?: string;
  class12Marks?: string;
  academicBackground?: string;
  preferredCountry?: CountryCategory;
  preferredCourse?: string;
  annualBudgetINR?: number;
  preferredIntake?: string;
  parentConsentGranted?: boolean;
  linkedStudentId?: string;
  shortlistedUniversityIds?: string[];
  organization?: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorRole: string;
  action: string;
  target: string;
  timestamp: string;
}

export type NeetCategory = 'General' | 'OBC-NCL' | 'EWS' | 'SC' | 'ST' | 'PwD';

export type NeetCounsellingScope = 'All' | 'India-Govt' | 'India-Deemed';

export interface NeetAllotmentMatch {
  id: string;
  institutionName: string;
  location: string;
  country: CountryCategory;
  pathway: 'India-Govt' | 'India-Deemed';
  quotaLabel: string;
  confirmedTuitionAnnualINR: number;
  estimatedHostelLivingAnnualINR: number;
  closingScoreMin: number;
  closingScoreMax: number;
  closingAirMax: number;
  likelihood: 'High Chance' | 'Borderline / Round 2-3' | 'Stretch / Mop-Up';
  regulatoryNote: string;
  linkedUniversityId?: string;
}

export interface NeetPredictionResponse {
  inputScore: number;
  estimatedAir: number;
  category: NeetCategory;
  domicileState: string;
  qualifiedStatus: string;
  summary: {
    highChanceCount: number;
    borderlineCount: number;
    indiaGovtMatches: number;
    indiaDeemedMatches: number;
    totalIndianMatches: number;
  };
  matches: NeetAllotmentMatch[];
  disclaimer: string;
}

export type NeetPgCounsellingScope =
  | 'All'
  | 'India-PG-Govt'
  | 'India-DNB'
  | 'India-PG-Deemed'
  | 'Overseas-PG';

export interface NeetPgAllotmentMatch {
  id: string;
  institutionName: string;
  specialty: string;
  location: string;
  country: CountryCategory;
  pathway: 'India-PG-Govt' | 'India-DNB' | 'India-PG-Deemed' | 'Overseas-PG';
  quotaLabel: string;
  confirmedTuitionAnnualINR: number;
  estimatedLivingOrStipendNote: string;
  closingScoreMin: number;
  closingScoreMax: number;
  closingRankMax: number;
  likelihood: 'High Chance' | 'Borderline / Round 2-3' | 'Stretch / Mop-Up';
  regulatoryNote: string;
  linkedUniversityId?: string;
}

export interface NeetPgPredictionResponse {
  inputScore: number;
  estimatedRank: number;
  category: NeetCategory;
  domicileState: string;
  specialtyFilter: string;
  qualifiedStatus: string;
  summary: {
    highChanceCount: number;
    borderlineCount: number;
    indiaGovtPgMatches: number;
    dnbMatches: number;
    deemedAndOverseasMatches: number;
  };
  matches: NeetPgAllotmentMatch[];
  disclaimer: string;
}

