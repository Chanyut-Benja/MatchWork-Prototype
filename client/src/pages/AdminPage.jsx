import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Heart,
  Loader2,
  PauseCircle,
  PieChart as PieChartIcon,
  PlayCircle,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Tag,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import BrandMark from '../components/ui/BrandMark';
import ThemeToggle from '../components/ui/ThemeToggle';
import { useAuth } from '../context/AuthContext';
import { adminApi, authApi } from '../services/api';

const ADMIN_PAGES = [
  { key: 'overview', title: 'ภาพรวมและสถิติ', subtitle: 'KPIs & Analytics', icon: BarChart3 },
  { key: 'jobs', title: 'จัดการประกาศงาน', subtitle: 'เปิด/ระงับประกาศงาน', icon: Briefcase },
  { key: 'tags', title: 'คลังสกิลแท็ก', subtitle: 'เพิ่มและดูแท็กมาตรฐาน', icon: Tag },
  { key: 'users', title: 'ผู้ใช้งานในระบบ', subtitle: 'รายชื่อผู้สมัครและโปรไฟล์', icon: Users },
  { key: 'logs', title: 'บันทึกกิจกรรม', subtitle: 'Interactions & Matches', icon: Activity },
];

const TAG_BAR_COLORS = ['#10B981', '#059669', '#34D399', '#6EE7B7', '#A7F3D0'];

const ACTION_LABELS = {
  express_interest: {
    label: 'สนใจ (Like)',
    className:
      'border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400',
  },
  skip: {
    label: 'ข้าม (Pass)',
    className:
      'border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400',
  },
  save: {
    label: 'บันทึก (Save)',
    className:
      'border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400',
  },
};

export default function AdminPage({
  activeSection = 'overview',
  onNavigateSection,
  onBack,
  onDataChanged,
  onNotify,
}) {
  const { role } = useAuth();
  const isAdmin = (role || '').toLowerCase() === 'admin';

  const resolvedSection = useMemo(() => {
    const found = ADMIN_PAGES.find((p) => p.key === activeSection);
    return found ? found.key : 'overview';
  }, [activeSection]);

  const [isLoading, setIsLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [tags, setTags] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState('');

  // Filters / search per page
  const [jobSearch, setJobSearch] = useState('');
  const [jobStatusFilter, setJobStatusFilter] = useState('all');
  const [tagSearch, setTagSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [logActionFilter, setLogActionFilter] = useState('all');

  // Add Tag form
  const [newTagName, setNewTagName] = useState('');
  const [newTagCategory, setNewTagCategory] = useState('technical_skill');
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [updatingJobId, setUpdatingJobId] = useState(null);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setIsLoading(true);
    setError('');
    try {
      const [statsRes, jobsRes, tagsRes, logsRes, personasRes] = await Promise.all([
        adminApi.getStats(),
        adminApi.getJobs(),
        adminApi.getTags(),
        adminApi.getLogs(),
        authApi.getPersonas(),
      ]);
      setStats(statsRes?.data || null);
      setJobs(jobsRes?.data || []);
      setTags(tagsRes?.data || []);
      setLogs(logsRes?.data || []);
      setCandidates(personasRes?.data?.candidates || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'ไม่สามารถโหลดข้อมูลระบบแอดมินได้');
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAdminData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadAdminData]);

  const handleToggleJobStatus = async (jobId, currentStatus) => {
    const nextStatus = currentStatus === 'suspended' ? 'active' : 'suspended';
    setUpdatingJobId(jobId);
    try {
      await adminApi.updateJobStatus(jobId, nextStatus);
      await loadAdminData();
      onDataChanged?.();
      onNotify?.(
        'อัปเดตสถานะงานแล้ว',
        `เปลี่ยนสถานะเป็น ${nextStatus === 'active' ? 'เปิดใช้งาน' : 'ระงับชั่วคราว'} เรียบร้อย`,
        'success'
      );
    } catch (err) {
      setError(err?.response?.data?.message || 'ไม่สามารถเปลี่ยนสถานะงานได้');
    } finally {
      setUpdatingJobId(null);
    }
  };

  const handleAddTag = async (e) => {
    e.preventDefault();
    if (!newTagName.trim()) return;
    setIsAddingTag(true);
    setError('');
    try {
      await adminApi.createTag({
        tag_name: newTagName.trim(),
        category: newTagCategory,
      });
      setNewTagName('');
      await loadAdminData();
      onDataChanged?.();
      onNotify?.('เพิ่มแท็กสำเร็จ', 'บันทึกแท็กใหม่เข้าคลังมาตรฐานแล้ว', 'success');
    } catch (err) {
      setError(err?.response?.data?.message || 'ไม่สามารถเพิ่มแท็กได้');
    } finally {
      setIsAddingTag(false);
    }
  };

  const topTagsData = useMemo(() => stats?.topDemandedTags || [], [stats]);

  const interactionPieData = useMemo(() => {
    const b = stats?.interactionBreakdown;
    if (!b) return [];
    return [
      { name: 'Mutual Match', value: b.mutualMatchCount || 0, color: '#10B981' },
      { name: 'Like (Interest)', value: b.likeCount || 0, color: '#3B82F6' },
      { name: 'Pass (Skip)', value: b.passCount || 0, color: '#EF4444' },
      { name: 'Save', value: b.saveCount || 0, color: '#F59E0B' },
    ].filter((item) => item.value > 0);
  }, [stats]);

  const filteredJobs = useMemo(() => {
    const q = jobSearch.trim().toLowerCase();
    return jobs.filter((job) => {
      if (jobStatusFilter !== 'all' && (job.status || 'active') !== jobStatusFilter) return false;
      if (!q) return true;
      return (
        String(job.title || '').toLowerCase().includes(q) ||
        String(job.company_name || '').toLowerCase().includes(q) ||
        String(job.location || '').toLowerCase().includes(q)
      );
    });
  }, [jobs, jobSearch, jobStatusFilter]);

  const filteredTags = useMemo(() => {
    const q = tagSearch.trim().toLowerCase();
    if (!q) return tags;
    return tags.filter(
      (t) =>
        String(t.tag_name || '').toLowerCase().includes(q) ||
        String(t.category || '').toLowerCase().includes(q)
    );
  }, [tags, tagSearch]);

  const filteredCandidates = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return candidates;
    return candidates.filter(
      (c) =>
        String(c.name || c.full_name || '').toLowerCase().includes(q) ||
        String(c.title || '').toLowerCase().includes(q)
    );
  }, [candidates, userSearch]);

  const filteredLogs = useMemo(() => {
    const list =
      logActionFilter === 'all' ? logs : logs.filter((l) => l.action === logActionFilter);
    return [...list].sort(
      (a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
    );
  }, [logs, logActionFilter]);

  const currentPageMeta = ADMIN_PAGES.find((p) => p.key === resolvedSection);

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B0B0C] text-[#111111] dark:text-neutral-100 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 h-14 bg-white dark:bg-[#141416] border-b border-neutral-200 dark:border-neutral-800">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="px-2.5 py-1.5 rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141416] hover:border-[#111111] dark:hover:border-neutral-500 text-xs font-medium text-[#111111] dark:text-neutral-100 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>กลับหน้าหลัก</span>
            </button>
            <span className="hidden sm:inline-block h-4 w-px bg-neutral-200 dark:bg-neutral-800" />
            <div className="hidden sm:flex items-center gap-2">
              <BrandMark size="sm" />
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/50 font-mono-num text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                <ShieldCheck className="w-3 h-3" />
                Admin Console
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={loadAdminData}
                disabled={isLoading}
                className="px-2.5 py-1.5 rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141416] hover:border-[#111111] dark:hover:border-neutral-500 text-xs font-medium text-[#111111] dark:text-neutral-100 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">รีเฟรช</span>
              </button>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {!isAdmin ? (
          <div className="max-w-md mx-auto mt-12 p-8 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141416] text-center space-y-3">
            <ShieldAlert className="w-10 h-10 text-red-500 mx-auto" />
            <h2 className="text-base font-semibold text-[#111111] dark:text-white">
              ไม่มีสิทธิ์เข้าถึง (Admin Only)
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              หน้านี้สงวนไว้สำหรับบัญชีผู้ดูแลระบบเท่านั้น
            </p>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Sidebar Navigation (Multipage) */}
            <aside className="lg:w-64 shrink-0">
              <div className="bg-white dark:bg-[#141416] border border-neutral-200 dark:border-neutral-800 rounded-xl p-2 flex lg:flex-col gap-1 overflow-x-auto">
                {ADMIN_PAGES.map((page) => {
                  const Icon = page.icon;
                  const active = resolvedSection === page.key;
                  return (
                    <button
                      key={page.key}
                      type="button"
                      onClick={() => onNavigateSection?.(page.key)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors cursor-pointer shrink-0 lg:shrink ${
                        active
                          ? 'bg-[#111111] dark:bg-neutral-800 text-white dark:text-white dark:ring-1 dark:ring-neutral-600'
                          : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-900'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{page.title}</p>
                        <p
                          className={`text-[10px] truncate hidden lg:block ${
                            active
                              ? 'text-neutral-300 dark:text-neutral-400'
                              : 'text-neutral-400 dark:text-neutral-500'
                          }`}
                        >
                          {page.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Active Page Content */}
            <main className="flex-1 min-w-0 space-y-5">
              {/* Page Title */}
              <div className="pb-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-3">
                <div>
                  <p className="font-mono-num text-[10px] uppercase tracking-widest text-neutral-400">
                    /admin/{resolvedSection}
                  </p>
                  <h1 className="text-xl font-semibold text-[#111111] dark:text-white mt-0.5">
                    {currentPageMeta?.title}
                  </h1>
                </div>
                {isLoading && <Loader2 className="w-4 h-4 animate-spin text-neutral-400" />}
              </div>

              {error && (
                <div className="p-3 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-300">
                  {error}
                </div>
              )}

              {/* PAGE 1: OVERVIEW */}
              {resolvedSection === 'overview' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
                    <div className="p-4 rounded-xl bg-white dark:bg-[#141416] border border-neutral-200 dark:border-neutral-800">
                      <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 mb-2">
                        <span className="text-xs font-medium">ผู้ใช้งานทั้งหมด</span>
                        <Users className="w-4 h-4" />
                      </div>
                      <div className="text-2xl font-mono-num font-bold text-[#111111] dark:text-white">
                        {stats?.totalUsers ?? '-'}
                      </div>
                      <div className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1">
                        ผู้สมัคร: {stats?.totalCandidates ?? '-'}
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-white dark:bg-[#141416] border border-neutral-200 dark:border-neutral-800">
                      <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 mb-2">
                        <span className="text-xs font-medium">ประกาศงาน</span>
                        <Briefcase className="w-4 h-4" />
                      </div>
                      <div className="text-2xl font-mono-num font-bold text-[#111111] dark:text-white">
                        {stats?.totalJobs ?? '-'}
                      </div>
                      <div className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1">
                        เปิดใช้งาน: {jobs.filter((j) => (j.status || 'active') === 'active').length}
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-white dark:bg-[#141416] border border-neutral-200 dark:border-neutral-800">
                      <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 mb-2">
                        <span className="text-xs font-medium">จับคู่สำเร็จ</span>
                        <Heart className="w-4 h-4" />
                      </div>
                      <div className="text-2xl font-mono-num font-bold text-[#111111] dark:text-white">
                        {stats?.totalMatches ?? '-'}
                      </div>
                      <div className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1">
                        การปัดทั้งหมด: {stats?.totalInteractions ?? '-'}
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-white dark:bg-[#141416] border border-neutral-200 dark:border-neutral-800">
                      <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 mb-2">
                        <span className="text-xs font-medium">สกิลแท็ก</span>
                        <Tag className="w-4 h-4" />
                      </div>
                      <div className="text-2xl font-mono-num font-bold text-[#111111] dark:text-white">
                        {stats?.totalTags ?? '-'}
                      </div>
                      <div className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1">
                        คลังแท็กมาตรฐาน
                      </div>
                    </div>
                  </div>

                  {/* Charts */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="p-5 rounded-xl bg-white dark:bg-[#141416] border border-neutral-200 dark:border-neutral-800">
                      <h3 className="text-xs font-semibold text-[#111111] dark:text-white flex items-center gap-1.5 mb-1">
                        <BarChart3 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span>Top 5 ทักษะที่ตลาดต้องการสูงสุด</span>
                      </h3>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mb-4">
                        จำนวนประกาศงานที่ระบุทักษะนั้น
                      </p>
                      {topTagsData.length === 0 ? (
                        <div className="h-[220px] flex items-center justify-center text-xs text-neutral-400">
                          ยังไม่มีข้อมูล
                        </div>
                      ) : (
                        <div className="h-[220px] w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={topTagsData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                              <XAxis
                                dataKey="tag_name"
                                interval={0}
                                tick={{ fontSize: 10, fill: '#6b7280' }}
                                axisLine={false}
                                tickLine={false}
                              />
                              <YAxis
                                width={26}
                                allowDecimals={false}
                                tick={{ fontSize: 11, fill: '#6b7280' }}
                                axisLine={false}
                                tickLine={false}
                              />
                              <Tooltip
                                formatter={(value, _name, props) => [
                                  `${value} งาน (Avg Weight: ${props?.payload?.avg_weight ?? '-'})`,
                                  'จำนวนประกาศงาน',
                                ]}
                              />
                              <Bar dataKey="job_count" radius={[6, 6, 0, 0]} maxBarSize={32}>
                                {topTagsData.map((entry, idx) => (
                                  <Cell
                                    key={entry.tag_id || entry.tag_name}
                                    fill={TAG_BAR_COLORS[idx % TAG_BAR_COLORS.length]}
                                  />
                                ))}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>

                    <div className="p-5 rounded-xl bg-white dark:bg-[#141416] border border-neutral-200 dark:border-neutral-800">
                      <h3 className="text-xs font-semibold text-[#111111] dark:text-white flex items-center gap-1.5 mb-1">
                        <PieChartIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span>สัดส่วนการโต้ตอบ (Interactions)</span>
                      </h3>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mb-4">
                        Match Rate: {stats?.interactionBreakdown?.matchRate ?? 0}%
                      </p>
                      {interactionPieData.length === 0 ? (
                        <div className="h-[220px] flex items-center justify-center text-xs text-neutral-400">
                          ยังไม่มีข้อมูลการปัด
                        </div>
                      ) : (
                        <div className="h-[220px] w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={interactionPieData}
                                dataKey="value"
                                nameKey="name"
                                innerRadius={50}
                                outerRadius={78}
                                paddingAngle={3}
                              >
                                {interactionPieData.map((entry) => (
                                  <Cell key={entry.name} fill={entry.color} />
                                ))}
                              </Pie>
                              <Tooltip />
                              <Legend wrapperStyle={{ fontSize: '11px' }} />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* PAGE 2: JOB MODERATION */}
              {resolvedSection === 'jobs' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="ค้นหาตำแหน่งงาน บริษัท หรือสถานที่..."
                        value={jobSearch}
                        onChange={(e) => setJobSearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141416] text-xs focus:outline-none focus:border-[#111111] dark:focus:border-neutral-500"
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      {[
                        { key: 'all', label: 'ทั้งหมด' },
                        { key: 'active', label: 'เปิดใช้งาน' },
                        { key: 'suspended', label: 'ระงับแล้ว' },
                      ].map((tab) => (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setJobStatusFilter(tab.key)}
                          className={`px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer ${
                            jobStatusFilter === tab.key
                              ? 'bg-[#111111] dark:bg-white text-white dark:text-[#111111] border-[#111111] dark:border-white'
                              : 'bg-white dark:bg-[#141416] text-neutral-600 dark:text-neutral-300 border-neutral-200 dark:border-neutral-800'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white dark:bg-[#141416] border border-neutral-200 dark:border-neutral-800 rounded-xl divide-y divide-neutral-100 dark:divide-neutral-800/80">
                    {filteredJobs.length === 0 ? (
                      <div className="p-8 text-center text-xs text-neutral-400">
                        ไม่พบประกาศงานที่ตรงกับเงื่อนไข
                      </div>
                    ) : (
                      filteredJobs.map((job) => {
                        const isSuspended = (job.status || 'active') === 'suspended';
                        const isUpdating = updatingJobId === job.job_id;
                        return (
                          <div
                            key={job.job_id}
                            className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="min-w-0 space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="text-sm font-semibold text-[#111111] dark:text-white">
                                  {job.title}
                                </h3>
                                <span
                                  className={`px-2 py-0.5 rounded border font-mono-num text-[10px] font-medium ${
                                    isSuspended
                                      ? 'border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400'
                                      : 'border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                                  }`}
                                >
                                  {isSuspended ? 'Suspended' : 'Active'}
                                </span>
                              </div>
                              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                {job.company_name} · {job.location} · ฿
                                {Number(job.min_salary || 0).toLocaleString()} - ฿
                                {Number(job.max_salary || 0).toLocaleString()}
                              </p>
                            </div>

                            <button
                              type="button"
                              disabled={isUpdating}
                              onClick={() => handleToggleJobStatus(job.job_id, job.status)}
                              className={`px-3 py-1.5 rounded-md border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-60 ${
                                isSuspended
                                  ? 'border-emerald-600 bg-emerald-600 hover:bg-emerald-700 text-white'
                                  : 'border-neutral-200 dark:border-neutral-800 hover:border-red-300 dark:hover:border-red-800 text-neutral-700 dark:text-neutral-200 hover:text-red-600 dark:hover:text-red-400'
                              }`}
                            >
                              {isUpdating ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : isSuspended ? (
                                <PlayCircle className="w-3.5 h-3.5" />
                              ) : (
                                <PauseCircle className="w-3.5 h-3.5" />
                              )}
                              <span>{isSuspended ? 'เปิดใช้งาน' : 'ระงับชั่วคราว'}</span>
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {/* PAGE 3: TAGS */}
              {resolvedSection === 'tags' && (
                <div className="space-y-4">
                  <form
                    onSubmit={handleAddTag}
                    className="p-4 rounded-xl bg-white dark:bg-[#141416] border border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row gap-2.5"
                  >
                    <input
                      type="text"
                      required
                      placeholder="ชื่อสกิลใหม่ เช่น Rust, Golang, Vue.js"
                      value={newTagName}
                      onChange={(e) => setNewTagName(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-xs focus:outline-none focus:border-[#111111]"
                    />
                    <select
                      value={newTagCategory}
                      onChange={(e) => setNewTagCategory(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-xs focus:outline-none"
                    >
                      <option value="technical_skill">Technical Skill</option>
                      <option value="soft_skill">Soft Skill</option>
                      <option value="domain">Domain</option>
                    </select>
                    <button
                      type="submit"
                      disabled={isAddingTag}
                      className="px-4 py-2 rounded-lg bg-[#111111] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#111111] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      {isAddingTag ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Plus className="w-3.5 h-3.5" />
                      )}
                      <span>เพิ่มแท็ก</span>
                    </button>
                  </form>

                  <div className="relative">
                    <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="ค้นหาแท็กในคลัง..."
                      value={tagSearch}
                      onChange={(e) => setTagSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141416] text-xs focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                    {filteredTags.map((t) => (
                      <div
                        key={t.tag_id}
                        className="p-3.5 rounded-xl bg-white dark:bg-[#141416] border border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#111111] dark:text-white truncate">
                            {t.tag_name}
                          </p>
                          <p className="font-mono-num text-[10px] text-neutral-400 mt-0.5">
                            {t.category}
                          </p>
                        </div>
                        <span className="font-mono-num text-[10px] text-neutral-400">
                          #{t.tag_id}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* PAGE 4: USERS */}
              {resolvedSection === 'users' && (
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="ค้นหาชื่อหรือตำแหน่งผู้สมัคร..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141416] text-xs focus:outline-none"
                    />
                  </div>

                  <div className="bg-white dark:bg-[#141416] border border-neutral-200 dark:border-neutral-800 rounded-xl divide-y divide-neutral-100 dark:divide-neutral-800/80">
                    {filteredCandidates.map((cand) => (
                      <div key={cand.id} className="p-4 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#111111] dark:text-white truncate">
                            {cand.name}
                          </p>
                          <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                            {cand.title}
                          </p>
                        </div>
                        <span className="font-mono-num text-[11px] px-2.5 py-1 rounded border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-300 shrink-0">
                          {cand.id}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* PAGE 5: LOGS */}
              {resolvedSection === 'logs' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {[
                      { key: 'all', label: 'ทั้งหมด' },
                      { key: 'express_interest', label: 'สนใจ (Like)' },
                      { key: 'save', label: 'บันทึก (Save)' },
                      { key: 'skip', label: 'ข้าม (Pass)' },
                    ].map((pill) => (
                      <button
                        key={pill.key}
                        type="button"
                        onClick={() => setLogActionFilter(pill.key)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                          logActionFilter === pill.key
                            ? 'bg-[#111111] dark:bg-white text-white dark:text-[#111111] border-[#111111] dark:border-white'
                            : 'bg-white dark:bg-[#141416] text-neutral-600 dark:text-neutral-300 border-neutral-200 dark:border-neutral-800'
                        }`}
                      >
                        {pill.label}
                      </button>
                    ))}
                  </div>

                  <div className="bg-white dark:bg-[#141416] border border-neutral-200 dark:border-neutral-800 rounded-xl divide-y divide-neutral-100 dark:divide-neutral-800/80">
                    {filteredLogs.length === 0 ? (
                      <div className="p-8 text-center text-xs text-neutral-400">
                        ยังไม่มีบันทึกกิจกรรม
                      </div>
                    ) : (
                      filteredLogs.map((log, idx) => {
                        const badge = ACTION_LABELS[log.action] || {
                          label: log.action,
                          className: 'border-neutral-200 text-neutral-600',
                        };
                        return (
                          <div
                            key={log.interaction_id || idx}
                            className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#111111] dark:text-white truncate">
                                {log.candidate_name} → {log.job_title} ({log.company_name})
                              </p>
                              <p className="font-mono-num text-[11px] text-neutral-400 mt-0.5">
                                Role: {log.initiator_role} ·{' '}
                                {log.created_at
                                  ? new Date(log.created_at).toLocaleString('th-TH')
                                  : '-'}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              {log.is_matched && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 font-mono-num text-[10px]">
                                  <CheckCircle2 className="w-3 h-3" />
                                  Matched
                                </span>
                              )}
                              <span
                                className={`px-2 py-0.5 rounded border font-mono-num text-[10px] ${badge.className}`}
                              >
                                {badge.label}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </main>
          </div>
        )}
      </div>
    </div>
  );
}
