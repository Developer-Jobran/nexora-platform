import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  Clock,
  Lock,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { useNexora } from '../../context/NexoraContext';
import type { Subscription } from '../../types/nexora';
import { cn, daysUntil, formatDateAr, formatUSDT } from '../../utils/format';
import {
  AnimatedNumber,
  Badge,
  EmptyState,
  ModalOrSheet,
  PillTabs,
} from '../../components/ui/Primitives';

export const PortalSubscriptionsPage: React.FC = () => {
  const { db, currentShareholder } = useNexora();
  const [filter, setFilter] = useState('all');
  const [range, setRange] = useState<'3m' | '6m' | 'all'>('6m');
  const [selectedSub, setSelectedSub] = useState<Subscription | null>(null);

  const myAllSubs = useMemo(() => {
    if (!currentShareholder) return [];
    return db.subscriptions.filter((s) => s.shareholderId === currentShareholder.id);
  }, [db.subscriptions, currentShareholder]);

  const activeSubs = useMemo(
    () => myAllSubs.filter((s) => s.status === 'active'),
    [myAllSubs]
  );

  const filteredSubs = useMemo(
    () => myAllSubs.filter((s) => (filter === 'all' ? true : s.status === filter)),
    [myAllSubs, filter]
  );

  const totalActiveCapital = useMemo(
    () => activeSubs.reduce((acc, s) => acc + s.amount, 0),
    [activeSubs]
  );
  const totalProfitAdded = useMemo(
    () => myAllSubs.reduce((acc, s) => acc + s.actualProfitAdded, 0),
    [myAllSubs]
  );
  const totalExpectedProfit = useMemo(
    () => activeSubs.reduce((acc, s) => acc + s.expectedProfitAmount, 0),
    [activeSubs]
  );

  // بيانات مخطط نمو الأرباح التراكمي (مربوطة بإجمالي أرباح المساهم الفعلية)
  const profitSeries = useMemo(() => {
    const end = Math.max(0, totalProfitAdded);
    const full = [
      { label: 'يوليو', profit: Math.round(end * 0.14) },
      { label: 'أغسطس', profit: Math.round(end * 0.28) },
      { label: 'سبتمبر', profit: Math.round(end * 0.46) },
      { label: 'أكتوبر', profit: Math.round(end * 0.65) },
      { label: 'نوفمبر', profit: Math.round(end * 0.84) },
      { label: 'ديسمبر', profit: end },
    ];
    if (range === '3m') return full.slice(3);
    if (range === '6m') return full;
    return [
      { label: 'مارس', profit: 0 },
      { label: 'مايو', profit: Math.round(end * 0.08) },
      ...full,
    ];
  }, [totalProfitAdded, range]);

  // توزيع رأس المال بين القطاعات (الذهب / العملات الرقمية / الأعمال)
  const sectorDistribution = useMemo(() => {
    const buckets: Record<string, { name: string; value: number; color: string }> = {
      gold: { name: 'الذهب', value: 0, color: '#C69C4E' },
      crypto: { name: 'الأصول الرقمية', value: 0, color: '#0F8A65' },
      business: { name: 'الأعمال التجارية', value: 0, color: '#0F1F38' },
    };
    for (const sub of activeSubs) {
      const title = sub.termsSnapshot.opportunityTitle;
      if (title.includes('الذهب')) buckets.gold.value += sub.amount;
      else if (title.includes('الأعمال')) buckets.business.value += sub.amount;
      else buckets.crypto.value += sub.amount;
    }
    return Object.values(buckets).filter((b) => b.value > 0);
  }, [activeSubs]);

  const computeProgress = (sub: Subscription) => {
    const start = new Date(sub.startDate).getTime();
    const endRaw = sub.endDate ?? sub.termsSnapshot.maturityDate;
    if (!endRaw) return 35;
    const end = new Date(endRaw).getTime();
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 50;
    const now = Date.now();
    return Math.max(6, Math.min(100, Math.round(((now - start) / (end - start)) * 100)));
  };

  if (!currentShareholder) return null;

  const statusMeta = (status: string) => {
    if (status === 'active') return { label: 'نشطة', tone: 'success' as const, icon: CheckCircle2 };
    if (status === 'pending_review') return { label: 'قيد المراجعة', tone: 'warning' as const, icon: Clock };
    if (status === 'rejected') return { label: 'مرفوضة', tone: 'danger' as const, icon: XCircle };
    return { label: 'منتهية', tone: 'neutral' as const, icon: Briefcase };
  };

  const sourceLabel = (src: string, fromDep: number, fromProf: number) => {
    if (src === 'deposit') return `الإيداعات (${formatUSDT(fromDep, false)})`;
    if (src === 'profit') return `الأرباح (${formatUSDT(fromProf, false)})`;
    return `مختلط: إيداعات ${formatUSDT(fromDep, false)} + أرباح ${formatUSDT(fromProf, false)}`;
  };

  const selectedTxHistory = selectedSub
    ? db.transactions.filter(
        (tx) => tx.referenceId === selectedSub.id && tx.shareholderId === currentShareholder.id
      )
    : [];

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F1F38]">مساهماتي وحجوزاتي</h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            متابعة تفاعلية لنمو محفظتك، توزيع القطاعات، وشروط كل مساهمة المثبتة وقت الحجز.
          </p>
        </div>
        <PillTabs
          layoutKey="portal-subs-filter"
          activeId={filter}
          onChange={setFilter}
          items={[
            { id: 'all', label: 'الكل', count: myAllSubs.length },
            { id: 'active', label: 'النشطة', count: activeSubs.length },
            { id: 'pending_review', label: 'قيد المراجعة' },
            { id: 'rejected', label: 'المرفوضة' },
          ]}
        />
      </div>

      {/* ملخص المحفظة الاستثمارية (3 مؤشرات نظيفة بدون مربعات أيقونات مكررة) */}
      <div className="nx-card grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-[#E6E9EF]">
        <div className="p-5 space-y-1">
          <div className="text-xs text-[#6B7280]">رأس المال المستثمر النشط</div>
          <div className="text-2xl font-black text-[#0F1F38]">
            <AnimatedNumber value={totalActiveCapital} suffix="USDT" />
          </div>
          <div className="text-[11px] text-[#6B7280]">{activeSubs.length} مساهمات قائمة</div>
        </div>
        <div className="p-5 space-y-1">
          <div className="text-xs text-[#6B7280]">الأرباح المضافة فعلياً</div>
          <div className="text-2xl font-black text-[#0F8A65]">
            <AnimatedNumber value={totalProfitAdded} suffix="USDT" />
          </div>
          <div className="text-[11px] text-[#0F8A65]">مضافة إلى رصيد الأرباح</div>
        </div>
        <div className="p-5 space-y-1">
          <div className="text-xs text-[#6B7280]">العائد المتوقع للنشط</div>
          <div className="text-2xl font-black text-[#C69C4E]">
            <AnimatedNumber value={totalExpectedProfit} suffix="USDT" />
          </div>
          <div className="text-[11px] text-[#6B7280]">وفق الشروط المثبتة</div>
        </div>
      </div>

      {/* الرسوم البيانية التفاعلية للمساهم */}
      {activeSubs.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 nx-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5 text-sm font-bold text-[#0F1F38]">
                  <TrendingUp className="w-4 h-4 text-[#0F8A65]" strokeWidth={1.75} />
                  نمو الأرباح التراكمي
                </div>
                <p className="text-[11px] text-[#6B7280]">تطور العوائد المضافة لحسابك عبر الزمن</p>
              </div>
              <div className="flex items-center gap-1 p-1 rounded-full bg-[#F2F4F7] text-[11px]">
                {([
                  { id: '3m', label: '3 أشهر' },
                  { id: '6m', label: '6 أشهر' },
                  { id: 'all', label: 'الكل' },
                ] as const).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRange(r.id)}
                    className={cn(
                      'px-2.5 py-1 rounded-full font-semibold transition-colors',
                      range === r.id ? 'bg-[#0F1F38] text-white' : 'text-[#6B7280] hover:text-[#0F1F38]'
                    )}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-[220px] w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={profitSeries} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="nxProfitGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0F8A65" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#0F8A65" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6E9EF" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(v: number) => [formatUSDT(v), 'الأرباح التراكمية']}
                    contentStyle={{
                      borderRadius: 12,
                      border: '1px solid #E6E9EF',
                      fontSize: 12,
                      fontFamily: 'Thmanyah Sans',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="profit"
                    stroke="#0F8A65"
                    strokeWidth={2.2}
                    fill="url(#nxProfitGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-4 nx-card p-5 space-y-4 flex flex-col justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#0F1F38]">توزيع رأس المال حسب القطاع</h2>
              <p className="text-[11px] text-[#6B7280]">تنوع مساهماتك النشطة</p>
            </div>
            <div className="h-[175px] w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sectorDistribution}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={72}
                    paddingAngle={4}
                  >
                    {sectorDistribution.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => formatUSDT(v)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2">
              {sectorDistribution.map((s) => {
                const pct = totalActiveCapital > 0 ? Math.round((s.value / totalActiveCapital) * 100) : 0;
                return (
                  <div key={s.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-[#4B5563]">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                      {s.name}
                    </span>
                    <span className="font-bold text-[#0F1F38] tabular-nums">{pct}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* قائمة المساهمات مع شريط تقدم زمني وفتح التفاصيل */}
      {filteredSubs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="لا توجد مساهمات في هذا التصنيف"
          description="عند تقديم طلب حجز لباقة أو فرصة ستظهر هنا كامل تفاصيلها ومخططات متابعتها."
        />
      ) : (
        <div className="space-y-3.5">
          {filteredSubs.map((sub) => {
            const meta = statusMeta(sub.status);
            const progress = computeProgress(sub);
            const nextDays = daysUntil(sub.termsSnapshot.nextPayoutDate);
            const profitProgress =
              sub.expectedProfitAmount > 0
                ? Math.min(100, Math.round((sub.actualProfitAdded / sub.expectedProfitAmount) * 100))
                : 0;

            return (
              <div
                key={sub.id}
                onClick={() => setSelectedSub(sub)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setSelectedSub(sub);
                }}
                className="nx-card p-5 space-y-4 hover:border-[#0F1F38]/40 transition-colors cursor-pointer"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold text-[#0F1F38]">
                        {sub.termsSnapshot.opportunityTitle}
                      </h2>
                      <Badge tone={sub.termsSnapshot.category === 'exceptional' ? 'gold' : 'navy'}>
                        {sub.termsSnapshot.category === 'exceptional' ? 'استثنائية' : 'أساسية'}
                      </Badge>
                    </div>
                    <div className="text-xs text-[#6B7280] flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-[#0F8A65]" strokeWidth={1.75} />
                      <span>شروط مثبتة • {sourceLabel(sub.paymentSource, sub.fromDeposit, sub.fromProfit)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={meta.tone} icon={meta.icon}>{meta.label}</Badge>
                    <ArrowLeft className="w-4 h-4 text-[#9CA3AF]" strokeWidth={1.75} />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[#E6E9EF] text-xs">
                  <div>
                    <div className="text-[#6B7280]">مبلغ المساهمة</div>
                    <div className="text-sm font-bold text-[#0F1F38] tabular-nums mt-0.5">{formatUSDT(sub.amount)}</div>
                  </div>
                  <div>
                    <div className="text-[#6B7280]">الأرباح المتوقعة</div>
                    <div className="text-sm font-bold text-[#0F1F38] tabular-nums mt-0.5">
                      {formatUSDT(sub.expectedProfitAmount)} ({sub.termsSnapshot.expectedReturnPercent}%)
                    </div>
                  </div>
                  <div>
                    <div className="text-[#6B7280]">الأرباح المضافة</div>
                    <div className="text-sm font-bold text-[#0F8A65] tabular-nums mt-0.5">
                      {formatUSDT(sub.actualProfitAdded)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#6B7280]">الاستحقاق القادم</div>
                    <div className="text-sm font-bold text-[#0F1F38] mt-0.5">
                      {sub.status === 'active' && nextDays !== null
                        ? nextDays <= 0
                          ? 'مستحق الآن'
                          : `بعد ${nextDays} يوم`
                        : formatDateAr(sub.termsSnapshot.nextPayoutDate)}
                    </div>
                  </div>
                </div>

                {/* شريط تقدم زمني وتحقيق العائد */}
                {sub.status === 'active' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] text-[#6B7280]">
                        <span>التقدم الزمني للدورة</span>
                        <span className="tabular-nums font-semibold text-[#0F1F38]">{progress}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#EEF2F7] overflow-hidden">
                        <div className="h-full rounded-full bg-[#0F1F38] transition-all duration-500" style={{ width: `${progress}%` }} />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] text-[#6B7280]">
                        <span>الأرباح المحققة من المتوقع</span>
                        <span className="tabular-nums font-semibold text-[#0F8A65]">{profitProgress}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#E7F5F0] overflow-hidden">
                        <div className="h-full rounded-full bg-[#0F8A65] transition-all duration-500" style={{ width: `${profitProgress}%` }} />
                      </div>
                    </div>
                  </div>
                )}

                {sub.status === 'pending_review' && (
                  <div className="text-xs text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] px-3.5 py-2.5 rounded-xl">
                    هذا الطلب قيد مراجعة الإدارة المالية ولا يمكن إلغاؤه ذاتياً.
                  </div>
                )}

                {sub.status === 'rejected' && sub.rejectionReason && (
                  <div className="text-xs text-[#B42318] bg-[#FEF3F2] border border-[#FECACA] px-3.5 py-2.5 rounded-xl">
                    <strong>سبب الرفض: </strong>
                    {sub.rejectionReason} — أُعيد كل مبلغ تلقائياً إلى نفس الخانة.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* نافذة تفاصيل المساهمة الكاملة */}
      <ModalOrSheet
        open={Boolean(selectedSub)}
        onClose={() => setSelectedSub(null)}
        title={selectedSub?.termsSnapshot.opportunityTitle ?? ''}
        subtitle={selectedSub ? `الشروط المثبتة وقت الحجز • ${selectedSub.termsSnapshot.payoutCycleLabel}` : ''}
        maxWidth="xl"
      >
        {selectedSub && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-[#F7F8FA] border border-[#E6E9EF] text-xs">
              <div>
                <div className="text-[#6B7280]">المبلغ</div>
                <div className="font-bold text-[#0F1F38] text-sm mt-0.5 tabular-nums">{formatUSDT(selectedSub.amount)}</div>
              </div>
              <div>
                <div className="text-[#6B7280]">النسبة المثبتة</div>
                <div className="font-bold text-[#0F8A65] text-sm mt-0.5 tabular-nums">{selectedSub.termsSnapshot.expectedReturnPercent}%</div>
              </div>
              <div>
                <div className="text-[#6B7280]">المدة</div>
                <div className="font-bold text-[#0F1F38] text-sm mt-0.5">{selectedSub.termsSnapshot.durationMonths} أشهر</div>
              </div>
              <div>
                <div className="text-[#6B7280]">تاريخ البدء</div>
                <div className="font-semibold mt-0.5">{formatDateAr(selectedSub.startDate)}</div>
              </div>
              <div>
                <div className="text-[#6B7280]">تاريخ النهاية</div>
                <div className="font-semibold mt-0.5">{formatDateAr(selectedSub.endDate ?? selectedSub.termsSnapshot.maturityDate)}</div>
              </div>
              <div>
                <div className="text-[#6B7280]">الاستحقاق القادم</div>
                <div className="font-semibold mt-0.5">{formatDateAr(selectedSub.termsSnapshot.nextPayoutDate)}</div>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-bold text-[#0F1F38]">مقارنة الأرباح المضافة مقابل المتوقعة</div>
              <div className="p-4 rounded-2xl border border-[#E6E9EF] space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-[#6B7280]">المضاف فعلياً: <strong className="text-[#0F8A65] tabular-nums">{formatUSDT(selectedSub.actualProfitAdded)}</strong></span>
                  <span className="text-[#6B7280]">المتوقع: <strong className="text-[#0F1F38] tabular-nums">{formatUSDT(selectedSub.expectedProfitAmount)}</strong></span>
                </div>
                <div className="h-2.5 rounded-full bg-[#EEF2F7] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0F8A65]"
                    style={{
                      width: `${
                        selectedSub.expectedProfitAmount > 0
                          ? Math.min(100, (selectedSub.actualProfitAdded / selectedSub.expectedProfitAmount) * 100)
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-bold text-[#0F1F38]">سجل الحركات المرتبطة بهذه المساهمة</div>
              {selectedTxHistory.length === 0 ? (
                <div className="p-4 rounded-xl bg-[#F7F8FA] text-xs text-[#6B7280]">
                  لا توجد دفعات أرباح أو قيود إضافية مسجلة بعد.
                </div>
              ) : (
                <div className="divide-y divide-[#E6E9EF] rounded-2xl border border-[#E6E9EF] overflow-hidden">
                  {selectedTxHistory.map((tx) => (
                    <div key={tx.id} className="p-3.5 bg-white flex items-center justify-between text-xs">
                      <div>
                        <div className="font-semibold text-[#0F1F38]">{tx.title}</div>
                        <div className="text-[11px] text-[#6B7280] mt-0.5">{formatDateAr(tx.createdAt)}</div>
                      </div>
                      <span className="font-bold text-[#0F8A65] tabular-nums">{formatUSDT(tx.amount)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </ModalOrSheet>
    </div>
  );
};
