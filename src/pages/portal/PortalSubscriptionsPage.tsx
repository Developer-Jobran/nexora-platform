import React, { useMemo, useState } from 'react';
import { ArrowLeft, Briefcase, CheckCircle2, Clock, Lock, XCircle } from 'lucide-react';
import { useNexora } from '../../context/NexoraContext';
import type { Subscription } from '../../types/nexora';
import { formatDateAr, formatUSDT } from '../../utils/format';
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
  const [selectedSub, setSelectedSub] = useState<Subscription | null>(null);

  const myAllSubs = useMemo(() => {
    if (!currentShareholder) return [];
    return db.subscriptions.filter((s) => s.shareholderId === currentShareholder.id);
  }, [db.subscriptions, currentShareholder]);

  const activeSubs = useMemo(() => myAllSubs.filter((s) => s.status === 'active'), [myAllSubs]);
  const filteredSubs = useMemo(
    () => myAllSubs.filter((s) => (filter === 'all' ? true : s.status === filter)),
    [myAllSubs, filter]
  );

  const totalInvested = activeSubs.reduce((acc, s) => acc + s.amount, 0);
  const totalPaidOut = myAllSubs.reduce((acc, s) => acc + s.actualPaidOut, 0);
  const totalExpectedReturn = activeSubs.reduce((acc, s) => acc + s.termsSnapshot.totalReturnAmount, 0);

  if (!currentShareholder) return null;

  const statusMeta = (status: string) => {
    if (status === 'active') return { label: 'نشطة', tone: 'success' as const, icon: CheckCircle2 };
    if (status === 'completed') return { label: 'مكتملة', tone: 'navy' as const, icon: CheckCircle2 };
    if (status === 'pending_review') return { label: 'قيد المراجعة', tone: 'warning' as const, icon: Clock };
    return { label: 'مرفوضة', tone: 'danger' as const, icon: XCircle };
  };

  const buildSchedule = (sub: Subscription) => {
    const start = new Date(sub.startDate);
    return Array.from({ length: sub.termsSnapshot.totalInstallments }, (_, i) => {
      const due = new Date(start);
      due.setMonth(due.getMonth() + (sub.termsSnapshot.payoutMode === 'monthly_installments' ? i + 1 : sub.termsSnapshot.durationMonths));
      return {
        index: i + 1,
        dueDate: due.toISOString(),
        amount: sub.termsSnapshot.installmentAmount,
        paid: i < sub.paidInstallments,
      };
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F1F38]">مساهماتي وجداول الدفعات</h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            متابعة شاملة لأصل المبلغ والعوائد والأقساط الشهرية أو دفعة التوريد الكلية.
          </p>
        </div>
        <PillTabs
          layoutKey="portal-subs-filter"
          activeId={filter}
          onChange={setFilter}
          items={[
            { id: 'all', label: 'الكل', count: myAllSubs.length },
            { id: 'active', label: 'النشطة', count: activeSubs.length },
            { id: 'completed', label: 'المكتملة' },
            { id: 'pending_review', label: 'قيد المراجعة' },
          ]}
        />
      </div>

      <div className="nx-card grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-[#E6E9EF]">
        <div className="p-5 space-y-1">
          <div className="text-xs text-[#6B7280]">إجمالي المساهمات النشطة</div>
          <div className="text-2xl font-black text-[#0F1F38]">
            <AnimatedNumber value={totalInvested} suffix="USDT" />
          </div>
        </div>
        <div className="p-5 space-y-1">
          <div className="text-xs text-[#6B7280]">الإجمالي المستحق (أصل + فائدة)</div>
          <div className="text-2xl font-black text-[#C69C4E]">
            <AnimatedNumber value={totalExpectedReturn} suffix="USDT" />
          </div>
        </div>
        <div className="p-5 space-y-1">
          <div className="text-xs text-[#6B7280]">المُضاف للمحفظة فعلياً</div>
          <div className="text-2xl font-black text-[#0F8A65]">
            <AnimatedNumber value={totalPaidOut} suffix="USDT" />
          </div>
        </div>
      </div>

      {filteredSubs.length === 0 ? (
        <EmptyState icon={Briefcase} title="لا توجد مساهمات في هذا التصنيف" description="ستظهر هنا جميع مساهماتك وجداول استردادها." />
      ) : (
        <div className="space-y-3.5">
          {filteredSubs.map((sub) => {
            const meta = statusMeta(sub.status);
            const pct =
              sub.termsSnapshot.totalReturnAmount > 0
                ? Math.min(100, Math.round((sub.actualPaidOut / sub.termsSnapshot.totalReturnAmount) * 100))
                : 0;
            return (
              <div
                key={sub.id}
                onClick={() => setSelectedSub(sub)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedSub(sub)}
                className="nx-card p-5 space-y-4 hover:border-[#0F1F38]/40 transition-colors cursor-pointer"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold text-[#0F1F38]">{sub.termsSnapshot.opportunityTitle}</h2>
                      <Badge tone={sub.termsSnapshot.payoutMode === 'monthly_installments' ? 'navy' : 'gold'}>
                        {sub.termsSnapshot.payoutMode === 'monthly_installments' ? 'شهري (أصل + فائدة)' : 'دفعة واحدة'}
                      </Badge>
                    </div>
                    <div className="text-xs text-[#6B7280] flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-[#0F8A65]" strokeWidth={1.75} />
                      شروط مثبتة • {sub.termsSnapshot.expectedReturnPercent}% خلال {sub.termsSnapshot.durationMonths} أشهر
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
                    <div className="text-sm font-bold tabular-nums mt-0.5">{formatUSDT(sub.amount)}</div>
                  </div>
                  <div>
                    <div className="text-[#6B7280]">الإجمالي المستحق</div>
                    <div className="text-sm font-bold tabular-nums mt-0.5">{formatUSDT(sub.termsSnapshot.totalReturnAmount)}</div>
                  </div>
                  <div>
                    <div className="text-[#6B7280]">المُسترد فعلياً</div>
                    <div className="text-sm font-bold text-[#0F8A65] tabular-nums mt-0.5">{formatUSDT(sub.actualPaidOut)}</div>
                  </div>
                  <div>
                    <div className="text-[#6B7280]">الدفعات المصروفة</div>
                    <div className="text-sm font-bold tabular-nums mt-0.5">
                      {sub.paidInstallments} / {sub.termsSnapshot.totalInstallments}
                    </div>
                  </div>
                </div>

                {(sub.status === 'active' || sub.status === 'completed') && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] text-[#6B7280]">
                      <span>تقدم استرداد أصل المبلغ والعائد</span>
                      <span className="font-bold text-[#0F8A65] tabular-nums">{pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#EEF2F7] overflow-hidden">
                      <div className="h-full rounded-full bg-[#0F8A65] transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )}

                {sub.status === 'rejected' && sub.rejectionReason && (
                  <div className="text-xs text-[#B42318] bg-[#FEF3F2] px-3.5 py-2.5 rounded-xl">
                    سبب الرفض: {sub.rejectionReason} — أُعيد المبلغ تلقائياً إلى محفظتك.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* نافذة جدول الدفعات والأقساط */}
      <ModalOrSheet
        open={Boolean(selectedSub)}
        onClose={() => setSelectedSub(null)}
        title={selectedSub?.termsSnapshot.opportunityTitle ?? ''}
        subtitle={selectedSub ? `جدول الدفعات المثبّت • العائد ${selectedSub.termsSnapshot.expectedReturnPercent}%` : ''}
        maxWidth="xl"
      >
        {selectedSub && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-[#F7F8FA] border border-[#E6E9EF] text-xs text-center">
              <div>
                <div className="text-[#6B7280]">الأصل</div>
                <div className="font-bold text-sm mt-0.5 tabular-nums">{formatUSDT(selectedSub.amount)}</div>
              </div>
              <div>
                <div className="text-[#6B7280]">الفائدة</div>
                <div className="font-bold text-sm text-[#0F8A65] mt-0.5 tabular-nums">{formatUSDT(selectedSub.termsSnapshot.expectedProfitOnly)}</div>
              </div>
              <div>
                <div className="text-[#6B7280]">المجموع</div>
                <div className="font-black text-sm text-[#0F1F38] mt-0.5 tabular-nums">{formatUSDT(selectedSub.termsSnapshot.totalReturnAmount)}</div>
              </div>
            </div>

            <div className="divide-y divide-[#E6E9EF] rounded-2xl border border-[#E6E9EF] overflow-hidden">
              {buildSchedule(selectedSub).map((row) => (
                <div key={row.index} className="px-4 py-3 bg-white flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-[#0F1F38]">
                      {selectedSub.termsSnapshot.payoutMode === 'monthly_installments'
                        ? `القسط الشهري رقم ${row.index}`
                        : 'الدفعة الكلية (أصل المبلغ + الفائدة)'}
                    </div>
                    <div className="text-[11px] text-[#6B7280] mt-0.5">موعد التقدير: {formatDateAr(row.dueDate)}</div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-bold tabular-nums">{formatUSDT(row.amount)}</span>
                    <Badge tone={row.paid ? 'success' : 'neutral'} className="text-[10px] py-0.5 px-2">
                      {row.paid ? 'تم الصرف' : 'قادم'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </ModalOrSheet>
    </div>
  );
};
