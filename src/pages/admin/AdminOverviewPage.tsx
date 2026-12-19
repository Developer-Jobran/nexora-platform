import React from 'react';
import {
  Bar,
  BarChart,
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
  BellRing,
  CheckCircle2,
  ClipboardCheck,
  Coins,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { useNexora } from '../../context/NexoraContext';
import { daysUntil, formatDateAr, formatUSDT } from '../../utils/format';
import { AnimatedNumber, Badge, Button } from '../../components/ui/Primitives';

export const AdminOverviewPage: React.FC = () => {
  const { db, setRoute, hasPermission } = useNexora();

  const totalDeposits = db.depositRequests
    .filter((d) => d.status === 'approved')
    .reduce((acc, d) => acc + d.amount, 0);

  const totalProfitsDistributed = db.subscriptions.reduce(
    (acc, s) => acc + s.actualPaidOut,
    0
  );

  const activeInvestorIds = new Set(
    db.subscriptions.filter((s) => s.status === 'active').map((s) => s.shareholderId)
  );
  const activeCount = db.shareholders.filter((s) => activeInvestorIds.has(s.id)).length;
  const idleCount = db.shareholders.length - activeCount;

  const pendingDeposits = db.depositRequests.filter((d) => d.status === 'pending').length;
  const pendingWithdrawals = db.withdrawalRequests.filter((w) => w.status === 'pending').length;
  const pendingBookings = db.subscriptions.filter((s) => s.status === 'pending_review').length;
  const pendingKyc = db.shareholders.filter((s) => s.status === 'pending_review').length;

  // تذكيرات مواعيد توزيع الأرباح (المتأخرة أو خلال 14 يوماً)
  const payoutReminders = db.opportunities
    .filter((o) => o.visibility !== 'hidden')
    .map((o) => ({ opp: o, days: daysUntil(o.nextPayoutDate) }))
    .filter((item) => item.days !== null && item.days <= 30)
    .sort((a, b) => (a.days ?? 999) - (b.days ?? 999));

  const flowChartData = [
    { month: 'أغسطس', deposits: 14200, profits: 2150 },
    { month: 'سبتمبر', deposits: 18500, profits: 2800 },
    { month: 'أكتوبر', deposits: 22400, profits: 3420 },
    { month: 'نوفمبر', deposits: 19800, profits: 3890 },
    { month: 'ديسمبر', deposits: totalDeposits, profits: totalProfitsDistributed },
  ];

  const pieData = db.opportunities.map((o, idx) => ({
    name: o.title.split(' ').slice(0, 3).join(' '),
    value: Math.max(
      1,
      db.subscriptions.filter((s) => s.opportunityId === o.id && s.status === 'active').length
    ),
    color: ['#0F1F38', '#0F8A65', '#C69C4E', '#64748B'][idx % 4],
  }));

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#0F1F38]">النظرة العامة للإدارة</h1>
        <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
          ملخص مباشر للتدفقات المالية، الطلبات المعلقة، وتذكيرات مواعيد توزيع الأرباح.
        </p>
      </div>

      {/* بطاقات المؤشرات الرئيسية — تصميم هادئ بدون تكديس أيقونات ملونة */}
      <div className="nx-card grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-[#E6E9EF]">
        <div className="p-5 space-y-1.5">
          <div className="text-xs font-medium text-[#6B7280]">إجمالي الإيداعات المعتمدة</div>
          <div className="text-2xl font-black text-[#0F1F38]">
            <AnimatedNumber value={totalDeposits} suffix="USDT" />
          </div>
          <div className="text-[11px] text-[#0F8A65] font-medium">معتمدة ومضافة للرصيد</div>
        </div>

        <div className="p-5 space-y-1.5">
          <div className="text-xs font-medium text-[#6B7280]">الدفعات والأرباح المصروفة</div>
          <div className="text-2xl font-black text-[#0F8A65]">
            <AnimatedNumber value={totalProfitsDistributed} suffix="USDT" />
          </div>
          <div className="text-[11px] text-[#6B7280]">مضافة يدوياً إلى المحافظ الموحّدة</div>
        </div>

        <div className="p-5 space-y-1.5">
          <div className="text-xs font-medium text-[#6B7280]">المساهمون (نشط / خامل)</div>
          <div className="text-2xl font-black text-[#0F1F38] tabular-nums">
            {activeCount} <span className="text-sm font-medium text-[#6B7280]">/ {idleCount} خامل</span>
          </div>
          <div className="text-[11px] text-[#6B7280]">الإجمالي: {db.shareholders.length} مساهم مسجل</div>
        </div>

        <div className="p-5 space-y-1.5">
          <div className="text-xs font-medium text-[#6B7280]">الطلبات المعلقة للمراجعة</div>
          <div className="text-2xl font-black text-[#92400E] tabular-nums">
            {pendingDeposits + pendingWithdrawals + pendingBookings + pendingKyc}
          </div>
          <div className="text-[11px] text-[#6B7280] flex flex-wrap gap-x-2">
            <span>إيداع {pendingDeposits}</span>
            <span>سحب {pendingWithdrawals}</span>
            <span>حجز {pendingBookings}</span>
            <span>توثيق {pendingKyc}</span>
          </div>
        </div>
      </div>

      {/* قسم تذكيرات مواعيد توزيع الأرباح */}
      <section className="nx-card p-5 space-y-4 border-[#E8D5A8] bg-[#FFFDF8]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#F9F3E6] text-[#9C7632] flex items-center justify-center">
              <BellRing className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0F1F38]">تذكيرات مواعيد توزيع الأرباح</h2>
              <p className="text-xs text-[#6B7280]">
                لا يوجد صرف تلقائي؛ كل عملية توزيع تتم يدوياً بعد مراجعتك داخل صفحة مشتركي الباقة.
              </p>
            </div>
          </div>
        </div>

        {payoutReminders.length === 0 ? (
          <div className="p-4 rounded-xl bg-white border border-[#E6E9EF] text-xs text-[#6B7280] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#0F8A65]" strokeWidth={1.75} />
            لا توجد مواعيد توزيع أرباح مستحقة خلال الـ 30 يوماً القادمة.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {payoutReminders.map(({ opp, days }) => {
              const subsCount = db.subscriptions.filter(
                (s) => s.opportunityId === opp.id && s.status === 'active'
              ).length;
              const isOverdue = (days ?? 0) <= 0;
              return (
                <div
                  key={opp.id}
                  className="p-4 rounded-2xl bg-white border border-[#E6E9EF] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-[#0F1F38] truncate">{opp.title}</span>
                      <Badge tone={isOverdue ? 'danger' : 'gold'}>
                        {isOverdue ? 'حان موعد التوزيع' : `بعد ${days} يوم`}
                      </Badge>
                    </div>
                    <div className="text-xs text-[#6B7280]">
                      الموعد: {formatDateAr(opp.nextPayoutDate)} • المشتركون النشطون: {subsCount}
                    </div>
                  </div>
                  {hasPermission('opportunities', 'view') && (
                    <Button
                      size="sm"
                      variant={isOverdue ? 'primary' : 'secondary'}
                      icon={ArrowLeft}
                      onClick={() => setRoute('admin_opportunity_subscribers', opp.id)}
                    >
                      توزيع الأرباح
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* الرسوم البيانية */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 nx-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0F1F38]">تدفق الإيداعات وتوزيع الأرباح</h2>
              <p className="text-xs text-[#6B7280]">مقارنة شهرية بالـ USDT</p>
            </div>
            <TrendingUp className="w-4 h-4 text-[#0F8A65]" strokeWidth={1.75} />
          </div>
          <div className="h-[260px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={flowChartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E9EF" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v: number) => formatUSDT(v)}
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #E6E9EF',
                    fontSize: 12,
                    fontFamily: 'Thmanyah Sans',
                  }}
                />
                <Bar dataKey="deposits" name="الإيداعات" fill="#0F1F38" radius={[8, 8, 0, 0]} maxBarSize={30} />
                <Bar dataKey="profits" name="الأرباح الموزعة" fill="#0F8A65" radius={[8, 8, 0, 0]} maxBarSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 nx-card p-5 space-y-4">
          <div>
            <h2 className="text-base font-bold text-[#0F1F38]">توزيع المشتركين حسب الباقات</h2>
            <p className="text-xs text-[#6B7280]">المساهمات النشطة حالياً</p>
          </div>
          <div className="h-[200px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={78} paddingAngle={3}>
                  {pieData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5">
            {pieData.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-[#4B5563] truncate">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="truncate">{item.name}</span>
                </span>
                <span className="font-bold text-[#0F1F38] tabular-nums">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* اختصارات سريعة للطلبات المعلقة */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'طلبات التوثيق', count: pendingKyc, route: 'admin_shareholders' as const, ok: hasPermission('shareholders', 'view') },
          { label: 'إيداعات معلقة', count: pendingDeposits, route: 'admin_treasury' as const, ok: hasPermission('treasury', 'view') },
          { label: 'سحوبات معلقة', count: pendingWithdrawals, route: 'admin_treasury' as const, ok: hasPermission('treasury', 'view') },
          { label: 'حجوزات معلقة', count: pendingBookings, route: 'admin_bookings' as const, ok: hasPermission('bookings', 'view') },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            disabled={!item.ok}
            onClick={() => setRoute(item.route)}
            className="nx-card p-4 text-right hover:border-[#0F1F38] disabled:opacity-50 transition-colors flex items-center justify-between gap-2"
          >
            <div>
              <div className="text-xs text-[#6B7280]">{item.label}</div>
              <div className="text-lg font-bold text-[#0F1F38] tabular-nums mt-0.5">{item.count}</div>
            </div>
            <ArrowLeft className="w-4 h-4 text-[#6B7280]" strokeWidth={1.75} />
          </button>
        ))}
      </div>
    </div>
  );
};
