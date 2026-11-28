import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Heart,
  LogOut,
  PlusCircle,
  Settings,
  ShieldCheck,
  Terminal,
  UserCheck,
} from 'lucide-react';
import AdvancedFiltersBar from '../components/AdvancedFiltersBar';
import ChatWindow from '../components/ChatWindow';
import MatchSidebar from '../components/MatchSidebar';
import QuickAccountSwitcher from '../components/QuickAccountSwitcher';
import SwipeDeck from '../components/SwipeDeck';
import AdminPage from './AdminPage';
import JobPostPage from './JobPostPage';
import ProfileSettingsPage from './ProfileSettingsPage';
import BrandMark from '../components/ui/BrandMark';
import ThemeToggle from '../components/ui/ThemeToggle';
import Toast from '../components/ui/Toast';
import Tooltip from '../components/ui/Tooltip';
import { useAuth } from '../context/AuthContext';
import { useDashboardData } from '../hooks/useDashboardData';

function parseSettingsPath(pathname) {
  if (!pathname.startsWith('/settings')) return null;
  const parts = pathname.split('/').filter(Boolean);
  return parts[1] || '';
}

function parseAdminPath(pathname) {
  if (!pathname.startsWith('/admin')) return null;
  const parts = pathname.split('/').filter(Boolean);
  return parts[1] || 'overview';
}

export default function DashboardPage() {
  const { user, role, roleDisplay, logout } = useAuth();
  const isAdmin = (role || '').toLowerCase() === 'admin';

  const [previewRole, setPreviewRole] = useState(() =>
    role === 'recruiter' ? 'recruiter' : 'candidate'
  );
  const [activePersonaId, setActivePersonaId] = useState(() => {
    if (role === 'recruiter') return user?.job_id || 'job_101';
    if (role === 'candidate') return user?.candidate_id || 'cand_1';
    return 'cand_1';
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);
  const [settingsSection, setSettingsSection] = useState(() =>
    parseSettingsPath(window.location.pathname)
  );
  const [isJobPostPage, setIsJobPostPage] = useState(
    () => window.location.pathname === '/jobs/new'
  );
  const [adminSection, setAdminSection] = useState(() =>
    parseAdminPath(window.location.pathname)
  );
  const [activeChatMatch, setActiveChatMatch] = useState(null);
  const [toast, setToast] = useState(null);

  const effectiveRole = isAdmin ? previewRole : role === 'recruiter' ? 'recruiter' : 'candidate';
  const isSettingsPage = settingsSection !== null;
  const isAdminPage = adminSection !== null;

  useEffect(() => {
    const onPopState = () => {
      setSettingsSection(parseSettingsPath(window.location.pathname));
      setIsJobPostPage(window.location.pathname === '/jobs/new');
      setAdminSection(parseAdminPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateToSettings = useCallback(
    (section) => {
      const defaultSection = effectiveRole === 'candidate' ? 'profile' : 'job-info';
      const target = section || defaultSection;
      const targetPath = `/settings/${target}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
      setIsJobPostPage(false);
      setAdminSection(null);
      setSettingsSection(target);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [effectiveRole]
  );

  const navigateToJobPost = useCallback(() => {
    if (window.location.pathname !== '/jobs/new') {
      window.history.pushState({}, '', '/jobs/new');
    }
    setSettingsSection(null);
    setAdminSection(null);
    setIsJobPostPage(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToAdmin = useCallback((section = 'overview') => {
    const target = section || 'overview';
    const targetPath = `/admin/${target}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setSettingsSection(null);
    setIsJobPostPage(false);
    setAdminSection(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToDashboard = useCallback(() => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setSettingsSection(null);
    setIsJobPostPage(false);
    setAdminSection(null);
  }, []);

  const showToast = useCallback((title, message, type = 'info') => {
    setToast({ title, message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const {
    personas,
    cards,
    matchedTagIds,
    isLoadingFeed,
    feedError,
    isActing,
    isSimulating,
    matches,
    savedItems,
    historyItems,
    closingSoonCount,
    canUndo,
    filters,
    setFilters,
    resetFilters,
    matchCelebration,
    setMatchCelebration,
    loadDashboardData,
    handleCardSwipe,
    handleUndoLast,
    handleRestoreInteraction,
    handleUpdateInteractionAction,
    handleSimulateMatch,
    handleConnectMatch,
    handleResetFeed,
  } = useDashboardData({ effectiveRole, activePersonaId, showToast });

  const handleAdminPreviewChange = (nextRole) => {
    setPreviewRole(nextRole);
    if (nextRole === 'candidate') {
      setActivePersonaId(personas.candidates?.[0]?.id || 'cand_1');
    } else {
      setActivePersonaId(personas.jobs?.[0]?.id || 'job_101');
    }
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (
        isDrawerOpen ||
        matchCelebration ||
        isSwitcherOpen ||
        isSettingsPage ||
        isJobPostPage ||
        isAdminPage ||
        activeChatMatch
      ) {
        return;
      }
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') {
        return;
      }
      if ((e.key === 'z' || e.key === 'Z') && canUndo) {
        handleUndoLast();
        return;
      }
      const topCard = cards[0];
      if (!topCard) return;
      if (e.key === 'ArrowLeft') handleCardSwipe('skip', topCard);
      else if (e.key === 'ArrowUp') handleCardSwipe('save', topCard);
      else if (e.key === 'ArrowRight') handleCardSwipe('express_interest', topCard);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    cards,
    canUndo,
    handleCardSwipe,
    handleUndoLast,
    isDrawerOpen,
    matchCelebration,
    isSwitcherOpen,
    isSettingsPage,
    isJobPostPage,
    isAdminPage,
    activeChatMatch,
  ]);

  const personaOptions = useMemo(() => {
    return effectiveRole === 'candidate' ? personas.candidates || [] : personas.jobs || [];
  }, [effectiveRole, personas]);

  if (isAdminPage) {
    return (
      <>
        <AdminPage
          activeSection={adminSection}
          onNavigateSection={navigateToAdmin}
          onBack={navigateToDashboard}
          onDataChanged={loadDashboardData}
          onNotify={showToast}
        />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  if (isJobPostPage) {
    return (
      <>
        <JobPostPage
          user={user}
          onBack={navigateToDashboard}
          onCreated={(result) => {
            if (result?.data?.job_id) {
              if (isAdmin) {
                setPreviewRole('recruiter');
              }
              setActivePersonaId(result.data.job_id);
            }
            loadDashboardData();
            navigateToDashboard();
            showToast(
              'เผยแพร่ประกาศงานสำเร็จ',
              result?.message || 'สร้างประกาศงานใหม่และคำนวณผู้สมัครที่ตรงกันแล้ว',
              'success'
            );
          }}
          onNotify={showToast}
        />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  if (isSettingsPage) {
    return (
      <>
        <ProfileSettingsPage
          effectiveRole={effectiveRole}
          activePersonaId={activePersonaId}
          setActivePersonaId={setActivePersonaId}
          isAdmin={isAdmin}
          personaOptions={personaOptions}
          user={user}
          activeSection={settingsSection}
          onNavigateSection={navigateToSettings}
          onBack={navigateToDashboard}
          onSaved={(result) => {
            loadDashboardData();
            showToast(
              'บันทึกสำเร็จ',
              result?.message || 'อัปเดตข้อมูลและคำนวณคะแนนใหม่แล้ว',
              'success'
            );
          }}
          onNotify={showToast}
        />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B0B0C] text-[#111111] dark:text-neutral-100 flex flex-col overflow-x-clip">
      {/* Top Bar */}
      <header className="fixed top-0 inset-x-0 z-30 h-14 bg-white/85 dark:bg-[#141416]/85 backdrop-blur-md border-b border-neutral-200/80 dark:border-neutral-800/80 animate-toolbar-in">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-3">
          {/* Left: Brand + Role */}
          <div className="flex items-center gap-3 min-w-0">
            <BrandMark size="sm" />
            <span className="hidden sm:inline-block h-4 w-px bg-neutral-200 dark:bg-neutral-800" />
            <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full border border-neutral-200/80 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-900/70 font-mono-num text-[11px] font-medium text-neutral-700 dark:text-neutral-300">
              {roleDisplay}
            </span>
          </div>

          {/* Center: Admin View Toggle */}
          {isAdmin && (
            <div className="hidden md:flex items-center border border-neutral-200/80 dark:border-neutral-800 rounded-xl p-1 bg-neutral-100/70 dark:bg-neutral-900/70 gap-0.5">
              <Tooltip label="สลับเป็นมุมมองผู้หางาน" side="bottom">
                <button
                  type="button"
                  onClick={() => handleAdminPreviewChange('candidate')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    effectiveRole === 'candidate'
                      ? 'bg-white dark:bg-[#141416] text-[#111111] dark:text-white shadow-xs border border-neutral-200/80 dark:border-neutral-700'
                      : 'text-neutral-500 dark:text-neutral-400 hover:text-[#111111] dark:hover:text-white'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>ผู้หางาน</span>
                </button>
              </Tooltip>
              <Tooltip label="สลับเป็นมุมมองบริษัท" side="bottom">
                <button
                  type="button"
                  onClick={() => handleAdminPreviewChange('recruiter')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    effectiveRole === 'recruiter'
                      ? 'bg-white dark:bg-[#141416] text-[#111111] dark:text-white shadow-xs border border-neutral-200/80 dark:border-neutral-700'
                      : 'text-neutral-500 dark:text-neutral-400 hover:text-[#111111] dark:hover:text-white'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>บริษัท</span>
                </button>
              </Tooltip>
            </div>
          )}

          {/* Right: Modern App Feature Toolbar */}
          <div className="flex items-center gap-1 p-1 rounded-xl border border-neutral-200/80 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-900/70">
            {/* Workspace & Role Features */}
            {effectiveRole === 'recruiter' && (
              <Tooltip label="ประกาศงานใหม่" side="bottom" align="center">
                <button
                  type="button"
                  onClick={navigateToJobPost}
                  aria-label="ประกาศงานใหม่"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-neutral-700 dark:text-neutral-200 hover:text-[#111111] dark:hover:text-white hover:bg-white dark:hover:bg-neutral-800 hover:shadow-xs transition-all cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                </button>
              </Tooltip>
            )}

            {isAdmin && (
              <Tooltip label="จัดการระบบ (Admin)" side="bottom" align="center">
                <button
                  type="button"
                  onClick={() => navigateToAdmin('overview')}
                  aria-label="จัดการระบบ (Admin)"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-emerald-700 dark:text-emerald-400 hover:bg-white dark:hover:bg-neutral-800 hover:shadow-xs transition-all cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                </button>
              </Tooltip>
            )}

            <Tooltip label={`รายการจับคู่ (${matches.length})`} side="bottom" align="center" className="lg:hidden">
              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                aria-label={`รายการจับคู่ (${matches.length})`}
                className="relative w-8 h-8 rounded-lg flex items-center justify-center text-neutral-700 dark:text-neutral-200 hover:bg-white dark:hover:bg-neutral-800 hover:shadow-xs transition-all cursor-pointer"
              >
                <Heart className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                {matches.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-emerald-600 text-white font-mono-num text-[9px] font-semibold flex items-center justify-center">
                    {matches.length}
                  </span>
                )}
              </button>
            </Tooltip>

            <div className="relative">
              <Tooltip label="สลับบัญชีทดสอบ (Demo)" side="bottom" align="center">
                <button
                  type="button"
                  onClick={() => setIsSwitcherOpen((prev) => !prev)}
                  aria-label="สลับบัญชีทดสอบ (Demo)"
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                    isSwitcherOpen
                      ? 'bg-white dark:bg-neutral-800 text-[#111111] dark:text-white shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-300 hover:text-[#111111] dark:hover:text-white hover:bg-white dark:hover:bg-neutral-800 hover:shadow-xs'
                  }`}
                >
                  <Terminal className="w-4 h-4" />
                </button>
              </Tooltip>

              {isSwitcherOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsSwitcherOpen(false)}
                  />
                  <div className="absolute right-0 mt-2.5 z-50">
                    <QuickAccountSwitcher
                      variant="compact"
                      onSwitched={() => setIsSwitcherOpen(false)}
                    />
                  </div>
                </>
              )}
            </div>

            <span className="h-4 w-px bg-neutral-200 dark:bg-neutral-800 mx-0.5" aria-hidden="true" />

            {/* System & Account Utilities */}
            <ThemeToggle align="end" />

            <Tooltip label="ตั้งค่าและบัญชีผู้ใช้" side="bottom" align="end">
              <button
                type="button"
                onClick={() => navigateToSettings(effectiveRole === 'candidate' ? 'profile' : 'notifications')}
                aria-label="ตั้งค่าและบัญชีผู้ใช้"
                className="group w-8 h-8 rounded-lg flex items-center justify-center text-neutral-600 dark:text-neutral-300 hover:text-[#111111] dark:hover:text-white hover:bg-white dark:hover:bg-neutral-800 hover:shadow-xs active:scale-95 transition-all cursor-pointer"
              >
                <Settings className="w-4 h-4 transition-transform duration-300 group-hover:rotate-45" />
              </button>
            </Tooltip>

            <Tooltip label="ออกจากระบบ" side="bottom" align="end">
              <button
                type="button"
                onClick={logout}
                aria-label="ออกจากระบบ"
                className="group w-8 h-8 rounded-lg flex items-center justify-center text-neutral-600 dark:text-neutral-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 active:scale-95 transition-all cursor-pointer"
              >
                <LogOut className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </Tooltip>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex max-w-[1440px] w-full mx-auto pt-14">
        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8 flex flex-col">
          {/* Context Strip */}
          <div className="max-w-[480px] w-full mx-auto mb-5 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-200 dark:border-neutral-800">
            <div>
              <p className="font-mono-num text-[10px] uppercase tracking-widest text-neutral-400">
                {effectiveRole === 'candidate' ? 'Candidate Discover' : 'Recruiter Discover'}
              </p>
              <h1 className="text-base font-semibold text-[#111111] dark:text-white flex items-center gap-2 mt-0.5">
                {effectiveRole === 'candidate' ? (
                  <>
                    <Briefcase className="w-4 h-4 text-neutral-700 dark:text-neutral-300" />
                    <span>ตำแหน่งงานที่แนะนำสำหรับคุณ</span>
                  </>
                ) : (
                  <>
                    <UserCheck className="w-4 h-4 text-neutral-700 dark:text-neutral-300" />
                    <span>ผู้สมัครที่ตรงกับตำแหน่งงาน</span>
                  </>
                )}
              </h1>
            </div>

            {isAdmin && personaOptions.length > 0 && (
              <select
                value={activePersonaId}
                onChange={(e) => setActivePersonaId(e.target.value)}
                className="px-2.5 py-1.5 text-xs border border-neutral-200 dark:border-neutral-800 rounded-md bg-white dark:bg-[#141416] text-[#111111] dark:text-neutral-100 focus:outline-none focus:border-[#111111] dark:focus:border-neutral-400"
              >
                {personaOptions.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name || p.title}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex-1 flex flex-col justify-center">
            <AdvancedFiltersBar
              filters={filters}
              onChange={setFilters}
              onReset={resetFilters}
              effectiveRole={effectiveRole}
            />

            <SwipeDeck
              cards={cards}
              matchedTagIds={matchedTagIds}
              isLoading={isLoadingFeed}
              error={feedError}
              isActing={isActing}
              canUndo={canUndo}
              onSwipe={handleCardSwipe}
              onUndo={handleUndoLast}
              onReset={handleResetFeed}
              onRetry={loadDashboardData}
            />

            <p className="text-center text-[11px] text-neutral-400 font-mono-num mt-5">
              คีย์ลัด: ← ข้าม · ↑ บันทึก · → สนใจ · Z ย้อนกลับ
            </p>
          </div>
        </main>

        <MatchSidebar
          effectiveRole={effectiveRole}
          matches={matches}
          savedItems={savedItems}
          historyItems={historyItems}
          closingSoonCount={closingSoonCount}
          isSimulating={isSimulating}
          onSimulateMatch={handleSimulateMatch}
          onConnectMatch={handleConnectMatch}
          onOpenChat={(match) => setActiveChatMatch(match)}
          onRestoreItem={handleRestoreInteraction}
          onUpdateAction={handleUpdateInteractionAction}
          isDrawerOpen={isDrawerOpen}
          onCloseDrawer={() => setIsDrawerOpen(false)}
        />
      </div>

      {/* Match Celebration Modal */}
      {matchCelebration && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setMatchCelebration(null)}
        >
          <div
            className="bg-white dark:bg-[#141416] border border-neutral-200 dark:border-neutral-800 rounded-lg max-w-sm w-full p-6 text-center shadow-lg animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-11 h-11 rounded-md border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4 animate-float-gentle">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="font-mono-num text-[11px] uppercase tracking-widest text-emerald-700 dark:text-emerald-400 font-medium">
              Mutual Match
            </p>
            <h3 className="text-lg font-semibold text-[#111111] dark:text-white mt-1">
              {matchCelebration.title}
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 mb-5">
              {matchCelebration.subtitle}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMatchCelebration(null)}
                className="flex-1 py-2 px-3 rounded-md border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-900 text-xs font-medium text-neutral-700 dark:text-neutral-200 cursor-pointer"
              >
                ปัดการ์ดต่อ
              </button>
              <button
                type="button"
                onClick={() => {
                  setMatchCelebration(null);
                  setIsDrawerOpen(true);
                }}
                className="flex-1 py-2 px-3 rounded-md bg-[#111111] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#111111] text-xs font-medium cursor-pointer"
              >
                ดูรายการจับคู่
              </button>
            </div>
          </div>
        </div>
      )}

      <ChatWindow
        isOpen={Boolean(activeChatMatch)}
        onClose={() => setActiveChatMatch(null)}
        match={activeChatMatch}
        effectiveRole={effectiveRole}
        currentUser={user}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />

      {/* Floating Matches Button (Bottom-Right) */}
      <div className="fixed bottom-6 right-6 z-40">
        <Tooltip label="แสดงรายการจับคู่ (Matches)" side="top" align="end">
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            aria-label="แสดงรายการจับคู่ (Matches)"
            className="group relative w-12 h-12 rounded-full bg-[#111111] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#111111] shadow-lg hover:-translate-y-0.5 hover:scale-105 active:scale-95 transition-all duration-200 flex items-center justify-center cursor-pointer border border-neutral-800 dark:border-neutral-200"
          >
            <Heart className="w-5 h-5 text-emerald-400 dark:text-emerald-600 transition-transform duration-200 group-hover:scale-110" />
            {matches.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-emerald-600 text-white font-mono-num text-[11px] font-semibold flex items-center justify-center border-2 border-[#FAFAFA] dark:border-[#0B0B0C]">
                <span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-40" aria-hidden="true" />
                <span className="relative">{matches.length}</span>
              </span>
            )}
          </button>
        </Tooltip>
      </div>
    </div>
  );
}
