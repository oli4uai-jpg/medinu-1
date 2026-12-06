import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AIAssistantWidget } from './components/AIAssistantWidget';
import { AuthModal } from './components/AuthModal';
import { CounsellorMarketplace } from './components/CounsellorMarketplace';
import { FirebaseCloudPanel } from './components/FirebaseCloudPanel';
import { GoogleSheetsLeadsPanel } from './components/GoogleSheetsLeadsPanel';
import { HeroSection } from './components/HeroSection';
import { HomeSections } from './components/HomeSections';
import { JrSrShipSection } from './components/JrSrShipSection';
import { KnowledgeAndComplianceView } from './components/KnowledgeAndComplianceView';
import { Navbar, type AppSection } from './components/Navbar';
import { NeetSeatPredictor } from './components/NeetSeatPredictor';
import { PortalsWorkspace } from './components/PortalsWorkspace';
import { UniversityCompare } from './components/UniversityCompare';
import { UniversityDirectory } from './components/UniversityDirectory';
import type {
  Counsellor,
  CountryCategory,
  FeeSyncStatusResponse,
  KnowledgeArticle,
  NmcSyncStatusResponse,
  University,
  UserProfile,
  Webinar,
} from './types/csc';

const ALL_COUNTRIES: CountryCategory[] = [
  'India',
  'USA',
  'Russia',
  'Georgia',
  'Kazakhstan',
  'Kyrgyzstan',
  'Uzbekistan',
  'Nepal',
  'Philippines',
  'China',
  'Romania',
  'Poland',
  'Germany',
  'Italy',
  'Other',
];

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('home');
  const [universities, setUniversities] = useState<University[]>([]);
  const [counsellors, setCounsellors] = useState<Counsellor[]>([]);
  const [webinars, setWebinars] = useState<Webinar[]>([]);
  const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
  const [feeSyncStatus, setFeeSyncStatus] = useState<FeeSyncStatusResponse | null>(null);
  const [syncingFees, setSyncingFees] = useState(false);
  const [nmcSyncStatus, setNmcSyncStatus] = useState<NmcSyncStatusResponse | null>(null);
  const [syncingNmc, setSyncingNmc] = useState(false);
  const [nmcSyncError, setNmcSyncError] = useState<string | null>(null);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  // Directory & Comparison state
  const [dirCountry, setDirCountry] = useState<CountryCategory | 'All'>('All');
  const [dirQuery, setDirQuery] = useState('');
  const [compareIds, setCompareIds] = useState<string[]>([
    'uni-kazan-state',
    'uni-tbilisi-state',
    'uni-heidelberg-med',
  ]);
  const [selectedUniversityModal, setSelectedUniversityModal] = useState<University | null>(null);

  // Auth Session state (Bearer token stored strictly in React memory)
  const [token, setToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register-student' | 'register-agent' | 'admin'>('login');

  // Booking & Resources state
  const [openFirstCounsellorBooking, setOpenFirstCounsellorBooking] = useState(false);
  const [resourcesTab, setResourcesTab] = useState<'knowledge' | 'legal' | 'blueprint'>('knowledge');
  const [selectedArticle, setSelectedArticle] = useState<KnowledgeArticle | null>(null);
  const [analyticsConsent, setAnalyticsConsent] = useState({ ga: false, metaPixel: false });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [sheetsModalOpen, setSheetsModalOpen] = useState(false);
  const [firebaseModalOpen, setFirebaseModalOpen] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch('/api/universities').then((r) => r.json()),
      fetch('/api/counsellors').then((r) => r.json()),
      fetch('/api/webinars').then((r) => r.json()),
      fetch('/api/articles').then((r) => r.json()),
      fetch('/api/fees/status').then((r) => r.json()).catch(() => null),
      fetch('/api/nmc-sync/status').then((r) => r.json()).catch(() => null),
    ])
      .then(([uData, cData, wData, aData, fData, nData]) => {
        setUniversities(uData.universities || []);
        setCounsellors(cData.counsellors || []);
        setWebinars(wData.webinars || []);
        setArticles(aData.articles || []);
        if (fData && fData.config) setFeeSyncStatus(fData);
        if (nData && nData.config) setNmcSyncStatus(nData);
      })
      .finally(() => setLoadingCatalog(false));
  }, []);

  const handleSyncFees = async (country: CountryCategory | 'All' = 'All') => {
    setSyncingFees(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch('/api/fees/sync', {
        method: 'POST',
        headers,
        body: JSON.stringify({ country }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.universities)) {
        setUniversities(data.universities);
        if (data.status) setFeeSyncStatus(data.status);
        setSelectedUniversityModal((prev) =>
          prev ? data.universities.find((u: University) => u.id === prev.id) || prev : null
        );
        showToast(
          data.cached
            ? 'University fee structures are already up to date with latest FX rates.'
            : `Synced live fee structures for ${country === 'All' ? 'all 15 countries' : country}.`
        );
      }
    } finally {
      setSyncingFees(false);
    }
  };

  const handleSyncNmc = async (scopeState = 'All') => {
    setSyncingNmc(true);
    setNmcSyncError(null);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch('/api/nmc-sync/run', {
        method: 'POST',
        headers,
        body: JSON.stringify({ state: scopeState }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data?.status) setNmcSyncStatus(data.status);
        const errMsg = data?.error || 'Unable to sync NMC and college portals right now.';
        setNmcSyncError(errMsg);
        showToast(errMsg);
        return;
      }
      if (Array.isArray(data.universities)) {
        setUniversities(data.universities);
        setSelectedUniversityModal((prev) =>
          prev ? data.universities.find((u: University) => u.id === prev.id) || prev : null
        );
      }
      if (data.status) setNmcSyncStatus(data.status);
      if (data.cached) {
        showToast('NMC & college portal sync ran moments ago; showing latest verified updates.');
      } else {
        const feeCount = data.run?.feeUpdatesApplied || 0;
        const newCount = data.run?.newCollegesAdded || 0;
        const statusCount = data.run?.seatOrStatusUpdatesApplied || 0;
        showToast(
          `NMC Live Sync complete (${scopeState === 'All' ? 'All Indian States' : scopeState}): ${feeCount} fee, ${statusCount} seat/status, ${newCount} new college updates.`
        );
      }
    } catch {
      const msg = 'Network error while contacting the NMC live sync service.';
      setNmcSyncError(msg);
      showToast(msg);
    } finally {
      setSyncingNmc(false);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleToggleCompare = (uniId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(uniId)) return prev.filter((id) => id !== uniId);
      if (prev.length >= 5) {
        showToast('You can compare up to 5 universities at a time.');
        return prev;
      }
      return [...prev, uniId];
    });
  };

  const handleToggleShortlist = async (uniId: string) => {
    if (!token || !currentUser || currentUser.role !== 'student') {
      setAuthModalTab('login');
      setAuthModalOpen(true);
      showToast('Sign in as a Student to save universities to your Portal shortlist.');
      return;
    }
    const existing = currentUser.shortlistedUniversityIds || [];
    const next = existing.includes(uniId)
      ? existing.filter((id) => id !== uniId)
      : [...existing, uniId];
    const res = await fetch('/api/student/profile', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ shortlistedUniversityIds: next }),
    });
    const data = await res.json();
    if (res.ok) {
      setCurrentUser(data.user);
      showToast(existing.includes(uniId) ? 'Removed from shortlist.' : 'Saved to Student Portal shortlist.');
    }
  };

  const handleApplyUniversity = async (uni: University) => {
    if (!token || !currentUser) {
      setAuthModalTab('register-student');
      setAuthModalOpen(true);
      showToast(`Register or sign in to apply to ${uni.name}.`);
      return;
    }
    if (currentUser.role === 'student' || currentUser.role === 'agent') {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ universityId: uni.id }),
      });
      if (res.ok) {
        showToast(`Application created for ${uni.name}. Track status in your Portal.`);
        setActiveSection('portals');
      }
    } else {
      setActiveSection('portals');
    }
  };

  const handleNavigate = (section: AppSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookCounselling = () => {
    setOpenFirstCounsellorBooking(true);
    handleNavigate('counsellors');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <Navbar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        compareCount={compareIds.length}
        currentUser={currentUser}
        onOpenAuth={() => {
          setAuthModalTab('login');
          setAuthModalOpen(true);
        }}
        onBookCounselling={handleBookCounselling}
      />

      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 bg-[#0F294A] text-white text-xs font-medium px-4 py-3 rounded-xl shadow-lg max-w-sm">
          {toastMessage}
        </div>
      )}

      <main className="flex-1">
        {loadingCatalog ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6">
            <div className="h-10 w-2/3 bg-slate-200 rounded animate-pulse" />
            <div className="h-64 w-full bg-slate-200 rounded-2xl animate-pulse" />
          </div>
        ) : (
          <>
            {activeSection === 'home' && (
              <>
                <HeroSection
                  countries={ALL_COUNTRIES}
                  onExploreUniversities={(country, query) => {
                    setDirCountry(country || 'All');
                    setDirQuery(query || '');
                    handleNavigate('universities');
                  }}
                  onCompareColleges={() => handleNavigate('compare')}
                  onBookCounselling={handleBookCounselling}
                  onQuickRegister={() => {
                    setAuthModalTab('register-student');
                    setAuthModalOpen(true);
                  }}
                  onOpenNeetPredictor={() => handleNavigate('neet-predictor')}
                />
                <HomeSections
                  countries={ALL_COUNTRIES}
                  universities={universities}
                  webinars={webinars}
                  articles={articles}
                  feeSyncStatus={feeSyncStatus}
                  syncingFees={syncingFees}
                  onSyncFees={handleSyncFees}
                  onSelectCountry={(country) => {
                    setDirCountry(country);
                    setDirQuery('');
                    handleNavigate('universities');
                  }}
                  onInspectUniversity={(uni) => {
                    setSelectedUniversityModal(uni);
                    handleNavigate('universities');
                  }}
                  onToggleCompare={handleToggleCompare}
                  compareIds={compareIds}
                  onOpenKnowledge={(article) => {
                    setResourcesTab('knowledge');
                    if (article) setSelectedArticle(article);
                    handleNavigate('resources');
                  }}
                  onWebinarRegistered={(updated) =>
                    setWebinars((prev) => prev.map((w) => (w.id === updated.id ? updated : w)))
                  }
                  onOpenGoogleSheets={() => setSheetsModalOpen(true)}
                />
              </>
            )}

            {activeSection === 'universities' && (
              <UniversityDirectory
                universities={universities}
                countries={ALL_COUNTRIES}
                initialCountry={dirCountry}
                initialQuery={dirQuery}
                compareIds={compareIds}
                shortlistedIds={currentUser?.shortlistedUniversityIds || []}
                feeSyncStatus={feeSyncStatus}
                syncingFees={syncingFees}
                onSyncFees={handleSyncFees}
                nmcSyncStatus={nmcSyncStatus}
                syncingNmc={syncingNmc}
                nmcSyncError={nmcSyncError}
                onSyncNmc={handleSyncNmc}
                onToggleCompare={handleToggleCompare}
                onToggleShortlist={handleToggleShortlist}
                onApplyUniversity={handleApplyUniversity}
                selectedUniversityModal={selectedUniversityModal}
                onCloseUniversityModal={() => setSelectedUniversityModal(null)}
                onOpenUniversityModal={(u) => setSelectedUniversityModal(u)}
                onGoToCompare={() => handleNavigate('compare')}
              />
            )}

            {activeSection === 'compare' && (
              <UniversityCompare
                allUniversities={universities}
                compareIds={compareIds}
                feeSyncStatus={feeSyncStatus}
                syncingFees={syncingFees}
                onSyncFees={handleSyncFees}
                onToggleCompare={handleToggleCompare}
                onBrowseDirectory={() => handleNavigate('universities')}
                onApplyUniversity={handleApplyUniversity}
              />
            )}

            {activeSection === 'neet-predictor' && (
              <NeetSeatPredictor
                universities={universities}
                currentUser={currentUser}
                compareIds={compareIds}
                onToggleCompare={handleToggleCompare}
                onInspectUniversity={(uni) => {
                  setSelectedUniversityModal(uni);
                  handleNavigate('universities');
                }}
                onBookCounselling={handleBookCounselling}
              />
            )}

            {activeSection === 'counsellors' && (
              <CounsellorMarketplace
                counsellors={counsellors}
                currentUser={currentUser}
                onAppointmentBooked={() => showToast('Appointment confirmed and synced to CSC CRM.')}
                defaultOpenBookingForFirst={openFirstCounsellorBooking}
                onConsumedDefaultBooking={() => setOpenFirstCounsellorBooking(false)}
              />
            )}

            {activeSection === 'jr-sr-ship' && (
              <JrSrShipSection
                currentUser={currentUser}
                onBookCounselling={handleBookCounselling}
              />
            )}

            {activeSection === 'portals' && token && currentUser && (
              <PortalsWorkspace
                token={token}
                currentUser={currentUser}
                universities={universities}
                countries={ALL_COUNTRIES}
                feeSyncStatus={feeSyncStatus}
                syncingFees={syncingFees}
                onSyncFees={handleSyncFees}
                onFeeDataRefreshed={(updatedUnis, updatedStatus) => {
                  setUniversities(updatedUnis);
                  setFeeSyncStatus(updatedStatus);
                }}
                onLogout={() => {
                  setToken(null);
                  setCurrentUser(null);
                  handleNavigate('home');
                }}
                onUserUpdated={(u) => setCurrentUser(u)}
                onSwitchAccount={() => {
                  setAuthModalTab('login');
                  setAuthModalOpen(true);
                }}
              />
            )}

            {activeSection === 'resources' && (
              <KnowledgeAndComplianceView
                articles={articles}
                initialTab={resourcesTab}
                selectedArticle={selectedArticle}
                analyticsConsent={analyticsConsent}
                onUpdateAnalyticsConsent={setAnalyticsConsent}
              />
            )}
          </>
        )}
      </main>

      {/* Clean Corporate Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-4 gap-8 text-xs text-slate-600">
          <div className="space-y-2 md:col-span-2">
            <div className="font-display font-bold text-base text-[#0F294A]">
              CSC GlobalPath — Candidates Screening Cell (CU)
            </div>
            <p className="text-sm sm:text-base font-normal italic text-slate-800 leading-snug">
              Last 25 Years Trusted Brand
              <br />
              G. Prasad · Discover. Compare. Connect. Apply.
            </p>
            <p className="leading-relaxed max-w-lg text-slate-500">
              Advisory Disclaimer: Candidates Screening Cell (CU), a unit of Whirlwind Exim India Pvt. Ltd., provides international education counselling, university discovery, and application coordination. CSC does not guarantee admission or visa issuance; final academic, recognition, and visa decisions rest solely with competent universities, regulatory authorities, and diplomatic missions.
            </p>
          </div>

          <div className="space-y-2">
            <div className="font-display font-semibold text-slate-900">Platform Portals</div>
            <div className="flex flex-col items-start gap-1.5">
              <button
                type="button"
                onClick={() => handleNavigate('universities')}
                className="hover:text-[#0F294A] cursor-pointer"
              >
                University Directory
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('compare')}
                className="hover:text-[#0F294A] cursor-pointer"
              >
                Compare 3–5 Universities
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('neet-predictor')}
                className="hover:text-[#0F294A] cursor-pointer"
              >
                NEET Seat Allotment Predictor
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('counsellors')}
                className="hover:text-[#0F294A] cursor-pointer"
              >
                Counsellor &amp; Agent Marketplace
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('jr-sr-ship')}
                className="hover:text-[#0F294A] cursor-pointer"
              >
                JR/SR ship Residency Desk
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthModalTab('login');
                  setAuthModalOpen(true);
                }}
                className="hover:text-[#0F294A] cursor-pointer"
              >
                Student / Parent / Agent Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthModalTab('admin');
                  setAuthModalOpen(true);
                }}
                className="hover:text-[#0F294A] cursor-pointer"
              >
                Admin CRM &amp; Director Console
              </button>
              <button
                type="button"
                onClick={() => setFirebaseModalOpen(true)}
                className="hover:text-[#0F294A] cursor-pointer"
              >
                Firebase Cloud Database &amp; Search
              </button>
              <button
                type="button"
                onClick={() => setSheetsModalOpen(true)}
                className="hover:text-[#0F294A] cursor-pointer"
              >
                Google Sheets Unified Lead Backend
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-display font-semibold text-slate-900">Compliance &amp; Architecture</div>
            <div className="flex flex-col items-start gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setResourcesTab('knowledge');
                  handleNavigate('resources');
                }}
                className="hover:text-[#0F294A] cursor-pointer"
              >
                Knowledge Centre &amp; Guides
              </button>
              <button
                type="button"
                onClick={() => {
                  setResourcesTab('legal');
                  handleNavigate('resources');
                }}
                className="hover:text-[#0F294A] cursor-pointer"
              >
                Privacy, Terms &amp; Refund Policy
              </button>
              <button
                type="button"
                onClick={() => {
                  setResourcesTab('legal');
                  handleNavigate('resources');
                }}
                className="hover:text-[#0F294A] cursor-pointer"
              >
                Grievance &amp; Partner Agreements
              </button>
              <button
                type="button"
                onClick={() => {
                  setResourcesTab('blueprint');
                  handleNavigate('resources');
                }}
                className="hover:text-[#0F294A] cursor-pointer"
              >
                SRS, DB Schema &amp; Architecture
              </button>
              <div className="pt-2 text-slate-500">
                Grievance Desk: support@medicos.world
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-slate-200 py-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} Candidates Screening Cell (CU) · CSC GlobalPath. All rights reserved.
        </div>
      </footer>

      <AuthModal
        isOpen={authModalOpen}
        initialTab={authModalTab}
        countries={ALL_COUNTRIES}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={(newToken, user) => {
          setToken(newToken);
          setCurrentUser(user);
          setActiveSection('portals');
          showToast(`Signed in as ${user.fullName} (${user.role.toUpperCase()})`);
        }}
      />

      <AIAssistantWidget
        counsellors={counsellors}
        currentUser={currentUser}
        token={token}
        onSuggestCounsellor={handleBookCounselling}
        onAppointmentBooked={(apt) =>
          showToast(`Scheduled ${apt.mode} with ${apt.counsellorName} on ${apt.date} at ${apt.slotIST}`)
        }
      />

      {sheetsModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4 no-print"
        >
          <div className="w-full max-w-4xl max-h-[90vh] bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            <div className="px-5 py-3.5 bg-[#0F294A] text-white flex items-center justify-between gap-3">
              <div className="font-display font-bold text-sm sm:text-base">
                Google Sheets Lead Enrollment Backend
              </div>
              <button
                type="button"
                aria-label="Close Google Sheets panel"
                onClick={() => setSheetsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-200 hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              <GoogleSheetsLeadsPanel
                adminToken={token}
                onSyncCompleted={(count) =>
                  showToast(`Enrolled ${count} lead(s) into your unified Google Sheet.`)
                }
              />
            </div>
          </div>
        </div>
      )}

      {firebaseModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4 no-print"
        >
          <div className="w-full max-w-5xl max-h-[90vh] bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            <div className="px-5 py-3.5 bg-[#0F294A] text-white flex items-center justify-between gap-3">
              <div className="font-display font-bold text-sm sm:text-base">
                Firebase Cloud Database &amp; Search Console
              </div>
              <button
                type="button"
                aria-label="Close Firebase Cloud panel"
                onClick={() => setFirebaseModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-200 hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              <FirebaseCloudPanel
                universities={universities}
                countries={ALL_COUNTRIES}
                adminToken={token}
                onSyncNotice={(msg) => showToast(msg)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
