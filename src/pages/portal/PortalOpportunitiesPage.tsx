import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useNexora } from '../../context/NexoraContext';
import type { Opportunity, PaymentSource } from '../../types/nexora';
import { cn, formatDateAr, formatUSDT } from '../../utils/format';
import {
  Badge,
  Button,
  FieldLabel,
  inputClass,
  ModalOrSheet,
  PillTabs,
} from '../../components/ui/Primitives';

export const PortalOpportunitiesPage: React.FC = () => {
  const { db, currentShareholder, submitBookingRequest } = useNexora();
  const [filter, setFilter] = useState('all');
  const [bookingOpp, setBookingOpp] = useState<Opportunity | null>(null);

  const [amount, setAmount] = useState('');
  const [source, setSource] = useState<PaymentSource>('deposit');
  const [splitDeposit, setSplitDeposit] = useState('');
  const [splitProfit, setSplitProfit] = useState('');

  const isActive = currentShareholder?.status === 'active';

  const visibleOpps = useMemo(() => {
    return db.opportunities.filter((o) => {
      if (o.visibility === 'hidden') return false;
      if (filter === 'all') return true;
      return o.category === filter;
    });
  }, [db.opportunities, filter]);

  const openBooking = (opp: Opportunity) => {
    const initialAmount = opp.amountMode === 'fixed' ? opp.fixedAmount ?? 0 : opp.minAmount ?? 1000;
    setBookingOpp(opp);
    setAmount(String(initialAmount));
    setSource('deposit');
    const depAvail = currentShareholder?.wallet.depositBalance ?? 0;
    const autoDep = Math.min(initialAmount, depAvail);
    setSplitDeposit(String(autoDep));
    setSplitProfit(String(Math.max(0, initialAmount - autoDep)));
  };

  if (!currentShareholder) return null;

  const totalAmount = Math.max(0, Number(amount) || 0);
  const depBalance = currentShareholder.wallet.depositBalance;
  const profBalance = currentShareholder.wallet.profitBalance;

  const computedFromDeposit =
    source === 'deposit'
      ? totalAmount
      : source === 'profit'
      ? 0
      : Math.max(0, Number(splitDeposit) || 0);
  const computedFromProfit =
    source === 'profit'
      ? totalAmount
      : source === 'deposit'
      ? 0
      : Math.max(0, Number(splitProfit) || 0);

  const isSplitMatched = Math.abs(computedFromDeposit + computedFromProfit - totalAmount) < 0.01;
  const hasEnoughBalance =
    computedFromDeposit <= depBalance && computedFromProfit <= profBalance && totalAmount > 0;

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingOpp) return;
    const res = submitBookingRequest({
      opportunityId: bookingOpp.id,
      amount: totalAmount,
      source,
      fromDeposit: computedFromDeposit,
      fromProfit: computedFromProfit,
    });
    if (!res.ok) {
      toast.error(res.message);
      return;
    }
    setBookingOpp(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F1F38]">الباقات الأساسية والفرص الاستثنائية</h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            التفاصيل الكاملة تظهر للمسجلين. المتاح لحجزك حالياً: {formatUSDT(depBalance + profBalance)}
          </p>
        </div>
        <PillTabs
          layoutKey="portal-opps-filter"
          activeId={filter}
          onChange={setFilter}
          items={[
            { id: 'all', label: 'الكل' },
            { id: 'basic', label: 'الأساسية' },
            { id: 'exceptional', label: 'الاستثنائية' },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {visibleOpps.map((opp) => {
          const isExc = opp.category === 'exceptional';
          const seatsLeft = opp.hasCap && opp.maxSubscribers ? opp.maxSubscribers - opp.currentSubscribers : null;
          const isFull = seatsLeft !== null && seatsLeft <= 0;

          return (
            <div
              key={opp.id}
              className={cn(
                isExc ? 'nx-card-dark text-white' : 'nx-card text-[#111827]',
                'p-5 sm:p-6 flex flex-col justify-between gap-5'
              )}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={
                      isExc
                        ? 'inline-flex items-center gap-1.5 rounded-full bg-[#C69C4E]/20 border border-[#C69C4E]/40 px-2.5 py-1 text-[11px] font-semibold text-[#E8C984]'
                        : 'inline-flex items-center gap-1.5 rounded-full bg-[#EEF2F7] border border-[#CBD5E1] px-2.5 py-1 text-[11px] font-semibold text-[#0F1F38]'
                    }
                  >
                    {isExc && <Sparkles className="w-3.5 h-3.5" strokeWidth={1.75} />}
                    {isExc ? 'فرصة استثنائية' : 'باقة أساسية'}
                  </span>
                  <span className={`text-[11px] font-medium ${isExc ? 'text-white/65' : 'text-[#6B7280]'}`}>
                    {opp.sector}
                  </span>
                </div>

                <div>
                  <h2 className="text-lg font-bold">{opp.title}</h2>
                  <p className={`text-xs sm:text-sm mt-1.5 leading-7 ${isExc ? 'text-white/75' : 'text-[#6B7280]'}`}>
                    {opp.fullDescription}
                  </p>
                </div>

                {/* شبكة المؤشرات المستلهمة من التغذية البصرية */}
                <div
                  className={cn(
                    'grid grid-cols-3 gap-2 p-3.5 rounded-2xl',
                    isExc ? 'bg-white/6 border border-white/10' : 'bg-[#F7F8FA] border border-[#E6E9EF]'
                  )}
                >
                  <div>
                    <div className={`text-[10px] ${isExc ? 'text-white/60' : 'text-[#6B7280]'}`}>قيمة المساهمة</div>
                    <div className="text-xs sm:text-sm font-bold tabular-nums mt-0.5">
                      {opp.amountMode === 'fixed'
                        ? formatUSDT(opp.fixedAmount ?? 0, false)
                        : `${formatUSDT(opp.minAmount ?? 0, false)}–${formatUSDT(opp.maxAmount ?? 0, false)}`}
                    </div>
                  </div>
                  <div>
                    <div className={`text-[10px] ${isExc ? 'text-white/60' : 'text-[#6B7280]'}`}>العائد المتوقع</div>
                    <div className={cn('text-xs sm:text-sm font-bold tabular-nums mt-0.5', isExc ? 'text-[#E8C984]' : 'text-[#0F8A65]')}>
                      {opp.expectedReturnPercent}%
                    </div>
                  </div>
                  <div>
                    <div className={`text-[10px] ${isExc ? 'text-white/60' : 'text-[#6B7280]'}`}>المدة</div>
                    <div className="text-xs sm:text-sm font-bold mt-0.5">{opp.durationMonths} أشهر</div>
                  </div>
                </div>

                <ul className="space-y-1.5">
                  {opp.highlights.map((h, i) => (
                    <li
                      key={i}
                      className={`flex items-center gap-2 text-xs ${isExc ? 'text-white/80' : 'text-[#4B5563]'}`}
                    >
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 ${isExc ? 'text-[#E8C984]' : 'text-[#0F8A65]'}`}
                        strokeWidth={1.75}
                      />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>

              <div className={`space-y-3 pt-4 border-t ${isExc ? 'border-white/10' : 'border-[#E6E9EF]'}`}>
                <div className={`flex flex-wrap items-center justify-between gap-2 text-[11px] ${isExc ? 'text-white/70' : 'text-[#6B7280]'}`}>
                  <span>الاستحقاق القادم: {formatDateAr(opp.nextPayoutDate)}</span>
                  <span>
                    {opp.hasCap ? `المتبقي: ${Math.max(0, seatsLeft ?? 0)} من ${opp.maxSubscribers}` : 'السعة: مفتوحة'}
                  </span>
                </div>

                <Button
                  fullWidth
                  size="lg"
                  variant={isExc ? 'gold' : 'primary'}
                  icon={!isActive ? Lock : undefined}
                  disabled={!isActive || isFull || opp.visibility === 'completed'}
                  onClick={() => openBooking(opp)}
                >
                  {!isActive
                    ? 'الحجز مقفل حتى تفعيل الحساب'
                    : isFull || opp.visibility === 'completed'
                    ? 'مكتملة السعة'
                    : 'تقديم طلب حجز'}
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* نافذة / درج طلب الحجز مع اختيار مصدر الدفع */}
      <ModalOrSheet
        open={Boolean(bookingOpp)}
        onClose={() => setBookingOpp(null)}
        title="تقديم طلب حجز مساهمة"
        subtitle={bookingOpp?.title}
        maxWidth="lg"
      >
        {bookingOpp && (
          <form onSubmit={handleConfirmBooking} className="space-y-4">
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-[#F7F8FA] border border-[#E6E9EF]">
                <div className="text-[#6B7280]">رصيد الإيداعات</div>
                <div className="font-bold text-[#0F1F38] tabular-nums mt-0.5">{formatUSDT(depBalance)}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#E7F5F0]/60 border border-[#BFE7D8]">
                <div className="text-[#0C7455]">رصيد الأرباح</div>
                <div className="font-bold text-[#0F8A65] tabular-nums mt-0.5">{formatUSDT(profBalance)}</div>
              </div>
            </div>

            <FieldLabel
              label="مبلغ المساهمة (USDT)"
              required
              hint={
                bookingOpp.amountMode === 'fixed'
                  ? `مبلغ ثابت: ${formatUSDT(bookingOpp.fixedAmount ?? 0)}`
                  : `من ${formatUSDT(bookingOpp.minAmount ?? 0, false)} إلى ${formatUSDT(bookingOpp.maxAmount ?? 0, false)}`
              }
            >
              <input
                type="number"
                required
                readOnly={bookingOpp.amountMode === 'fixed'}
                value={amount}
                onChange={(e) => {
                  const next = Number(e.target.value) || 0;
                  setAmount(e.target.value);
                  if (source === 'split') {
                    const autoDep = Math.min(next, depBalance);
                    setSplitDeposit(String(autoDep));
                    setSplitProfit(String(Math.max(0, next - autoDep)));
                  }
                }}
                className={`${inputClass} tabular-nums font-bold`}
              />
            </FieldLabel>

            <div className="space-y-2">
              <span className="text-xs font-semibold text-[#111827]">مصدر الدفع</span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'deposit' as PaymentSource, label: 'الإيداعات فقط' },
                  { id: 'profit' as PaymentSource, label: 'الأرباح فقط' },
                  { id: 'split' as PaymentSource, label: 'الجمع بينهما' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSource(opt.id);
                      if (opt.id === 'split') {
                        const autoDep = Math.min(totalAmount, depBalance);
                        setSplitDeposit(String(autoDep));
                        setSplitProfit(String(Math.max(0, totalAmount - autoDep)));
                      }
                    }}
                    className={cn(
                      'py-2.5 px-2 rounded-xl text-xs font-semibold border transition-colors',
                      source === opt.id
                        ? 'bg-[#0F1F38] text-white border-[#0F1F38]'
                        : 'bg-[#F7F8FA] text-[#4B5563] border-[#E6E9EF] hover:bg-[#EEF2F7]'
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {source === 'split' && (
              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-[#F7F8FA] border border-[#E6E9EF]">
                <FieldLabel label="من الإيداعات">
                  <input
                    type="number"
                    min="0"
                    value={splitDeposit}
                    onChange={(e) => {
                      const val = Number(e.target.value) || 0;
                      setSplitDeposit(e.target.value);
                      setSplitProfit(String(Math.max(0, totalAmount - val)));
                    }}
                    className={`${inputClass} bg-white tabular-nums`}
                  />
                </FieldLabel>
                <FieldLabel label="من الأرباح">
                  <input
                    type="number"
                    min="0"
                    value={splitProfit}
                    onChange={(e) => {
                      const val = Number(e.target.value) || 0;
                      setSplitProfit(e.target.value);
                      setSplitDeposit(String(Math.max(0, totalAmount - val)));
                    }}
                    className={`${inputClass} bg-white tabular-nums`}
                  />
                </FieldLabel>
              </div>
            )}

            {(!hasEnoughBalance || !isSplitMatched) && (
              <div className="p-3 rounded-xl bg-[#FEF3F2] border border-[#FECACA] text-xs text-[#B42318]">
                {!isSplitMatched
                  ? 'مجموع المبلغين من الإيداعات والأرباح يجب أن يساوي مبلغ الحجز تماماً.'
                  : 'الرصيد المتاح في إحدى الخانتين لا يكفي لتغطية هذا المبلغ.'}
              </div>
            )}

            <div className="p-3.5 rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] flex items-start gap-2.5 text-xs text-[#92400E] leading-6">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
              <div>
                فور إرسال طلب الحجز ينتقل المبلغ إلى <strong>«رصيد معلّق»</strong> ولا يمكن التراجع عنه أو إلغاؤه ذاتياً. قيمة الباقة غير قابلة للاسترجاع بعد القبول. إذا رُفض الطلب يعود كل مبلغ تلقائياً إلى نفس الخانة التي خُصم منها.
              </div>
            </div>

            <div className="flex items-center justify-between text-xs p-3 rounded-xl bg-[#F7F8FA]">
              <span className="text-[#6B7280]">الربح المتوقع (مثبت بالشروط)</span>
              <span className="font-bold text-[#0F8A65] tabular-nums">
                {formatUSDT(Math.round(((totalAmount * bookingOpp.expectedReturnPercent) / 100) * 100) / 100)}
              </span>
            </div>

            <Button
              type="submit"
              variant="accent"
              fullWidth
              size="lg"
              disabled={!hasEnoughBalance || !isSplitMatched}
            >
              تأكيد إرسال طلب الحجز
            </Button>
          </form>
        )}
      </ModalOrSheet>
    </div>
  );
};
