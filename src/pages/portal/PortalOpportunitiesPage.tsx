import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Lock, SunMedium, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { useNexora } from '../../context/NexoraContext';
import { resolveTierForAmount } from '../../services/storageService';
import type { Opportunity } from '../../types/nexora';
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

  const isActive = currentShareholder?.status === 'active';

  const visibleOpps = useMemo(() => {
    return db.opportunities.filter((o) => {
      if (o.visibility === 'hidden') return false;
      if (filter === 'all') return true;
      return o.category === filter;
    });
  }, [db.opportunities, filter]);

  const openBooking = (opp: Opportunity) => {
    const initial = opp.minAmount ?? (opp.category === 'basic' ? 90 : 250);
    setBookingOpp(opp);
    setAmount(String(initial));
  };

  if (!currentShareholder) return null;

  const balance = currentShareholder.wallet.balance;
  const totalAmount = Math.max(0, Number(amount) || 0);
  const previewTier = bookingOpp ? resolveTierForAmount(bookingOpp, totalAmount) : null;
  const previewProfit = previewTier ? Math.round(((totalAmount * previewTier.returnPercent) / 100) * 100) / 100 : 0;
  const previewTotal = Math.round((totalAmount + previewProfit) * 100) / 100;
  const previewInstallment =
    bookingOpp && previewTier
      ? bookingOpp.payoutMode === 'monthly_installments'
        ? Math.round((previewTotal / previewTier.durationMonths) * 100) / 100
        : previewTotal
      : 0;

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingOpp) return;
    const res = submitBookingRequest({ opportunityId: bookingOpp.id, amount: totalAmount });
    if (!res.ok) return toast.error(res.message);
    setBookingOpp(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F1F38]">الباقة الأساسية وفرص التوريد</h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            رصيد محفظتك المتاح للمساهمة: <strong className="text-[#0F1F38] tabular-nums">{formatUSDT(balance)}</strong>
          </p>
        </div>
        <PillTabs
          layoutKey="portal-opps-filter"
          activeId={filter}
          onChange={setFilter}
          items={[
            { id: 'all', label: 'الكل' },
            { id: 'basic', label: 'الباقة الأساسية' },
            { id: 'exceptional', label: 'فرص التوريد' },
          ]}
        />
      </div>

      <div className="space-y-4">
        {visibleOpps.map((opp) => {
          const isBasic = opp.category === 'basic';
          const seatsLeft = opp.hasCap && opp.maxSubscribers ? opp.maxSubscribers - opp.currentSubscribers : null;
          const isFull = seatsLeft !== null && seatsLeft <= 0;

          return (
            <div
              key={opp.id}
              className={cn(
                isBasic ? 'nx-card text-[#111827]' : 'nx-card-dark text-white',
                'p-5 sm:p-6 space-y-5'
              )}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={isBasic ? 'success' : 'gold'} icon={isBasic ? SunMedium : TrendingUp}>
                      {isBasic ? 'توزيع شهري (أصل + فائدة)' : `فرصة توريد • ${opp.country ?? ''}`}
                    </Badge>
                    <span className={cn('text-[11px]', isBasic ? 'text-[#6B7280]' : 'text-white/65')}>
                      {opp.sector}
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold pt-1">{opp.title}</h2>
                  <p className={cn('text-xs sm:text-sm leading-7', isBasic ? 'text-[#6B7280]' : 'text-white/75')}>
                    {opp.fullDescription}
                  </p>
                </div>

                <div className="sm:text-left shrink-0">
                  <div className={cn('text-[11px]', isBasic ? 'text-[#6B7280]' : 'text-white/60')}>العائد</div>
                  <div className={cn('text-2xl sm:text-3xl font-black tabular-nums', isBasic ? 'text-[#0F8A65]' : 'text-[#E8C984]')} dir="ltr">
                    {isBasic ? '14%–30%' : `${opp.expectedReturnPercent}%`}
                  </div>
                  <div className={cn('text-[11px]', isBasic ? 'text-[#6B7280]' : 'text-white/65')}>
                    {isBasic ? '5–6 أشهر' : `${opp.durationMonths === 2 ? 'شهران' : `${opp.durationMonths} أشهر`} • دفعة واحدة`}
                  </div>
                </div>
              </div>

              {/* شرائح الباقة الأساسية */}
              {isBasic && opp.tiers && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  {opp.tiers.map((tier) => (
                    <div key={tier.minAmount} className="rounded-xl bg-[#F7F8FA] border border-[#E6E9EF] p-3 text-center">
                      <div className="text-[11px] text-[#6B7280] tabular-nums" dir="ltr">
                        {tier.maxAmount === null
                          ? `$${tier.minAmount}+`
                          : tier.minAmount === tier.maxAmount
                          ? `$${tier.minAmount}`
                          : `$${tier.minAmount}–$${tier.maxAmount}`}
                      </div>
                      <div className="text-lg font-black text-[#0F1F38] tabular-nums">{tier.returnPercent}%</div>
                      <div className="text-[10px] text-[#0F8A65] font-semibold">{tier.durationMonths} أشهر</div>
                    </div>
                  ))}
                </div>
              )}

              <ul className="flex flex-wrap gap-x-5 gap-y-1.5">
                {opp.highlights.map((h, i) => (
                  <li key={i} className={cn('flex items-center gap-1.5 text-xs', isBasic ? 'text-[#4B5563]' : 'text-white/80')}>
                    <CheckCircle2 className={cn('w-3.5 h-3.5 shrink-0', isBasic ? 'text-[#0F8A65]' : 'text-[#E8C984]')} strokeWidth={1.75} />
                    {h}
                  </li>
                ))}
              </ul>

              <div className={cn('pt-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3', isBasic ? 'border-[#E6E9EF]' : 'border-white/12')}>
                <div className={cn('flex flex-wrap gap-x-4 gap-y-1 text-xs', isBasic ? 'text-[#6B7280]' : 'text-white/70')}>
                  <span>الحد الأدنى: <strong dir="ltr">${opp.minAmount}</strong></span>
                  <span>الاستحقاق القادم: {formatDateAr(opp.nextPayoutDate)}</span>
                  <span>{opp.hasCap ? `المتبقي: ${Math.max(0, seatsLeft ?? 0)} مقاعد` : 'السعة: مفتوحة'}</span>
                </div>

                <Button
                  size="md"
                  variant={isBasic ? 'accent' : 'gold'}
                  icon={!isActive ? Lock : undefined}
                  disabled={!isActive || isFull || opp.visibility === 'completed'}
                  onClick={() => openBooking(opp)}
                >
                  {!isActive ? 'الحجز مقفل حتى تفعيل الحساب' : isFull ? 'مكتملة السعة' : 'تقديم طلب حجز'}
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* نافذة الحجز المبسطة — خصم مباشر من المحفظة الموحّدة بدون اختيار مصدر دفع */}
      <ModalOrSheet
        open={Boolean(bookingOpp)}
        onClose={() => setBookingOpp(null)}
        title="تقديم طلب حجز"
        subtitle={bookingOpp?.title}
        maxWidth="lg"
      >
        {bookingOpp && previewTier && (
          <form onSubmit={handleConfirmBooking} className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E6E9EF] flex items-center justify-between text-xs">
              <span className="text-[#6B7280]">رصيد محفظتك المتاح</span>
              <span className="font-bold text-[#0F1F38] tabular-nums text-sm">{formatUSDT(balance)}</span>
            </div>

            <FieldLabel
              label="مبلغ المساهمة (USDT)"
              required
              hint={`الحد الأدنى ${formatUSDT(bookingOpp.minAmount ?? 90)}`}
            >
              <input
                type="number"
                required
                min={bookingOpp.minAmount ?? 90}
                max={bookingOpp.maxAmount ?? undefined}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={`${inputClass} tabular-nums font-bold`}
              />
            </FieldLabel>

            {/* معاينة الشريحة المحسوبة تلقائياً */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3.5 rounded-2xl bg-[#E7F5F0]/55 border border-[#BFE7D8] text-center">
              <div>
                <div className="text-[10px] text-[#0C7455]">النسبة</div>
                <div className="text-sm font-black text-[#0F8A65] tabular-nums mt-0.5">{previewTier.returnPercent}%</div>
              </div>
              <div>
                <div className="text-[10px] text-[#0C7455]">المدة</div>
                <div className="text-sm font-bold text-[#0F1F38] mt-0.5">{previewTier.durationMonths} أشهر</div>
              </div>
              <div>
                <div className="text-[10px] text-[#0C7455]">إجمالي المسترد</div>
                <div className="text-sm font-black text-[#0F1F38] tabular-nums mt-0.5" dir="ltr">${previewTotal}</div>
              </div>
              <div>
                <div className="text-[10px] text-[#0C7455]">
                  {bookingOpp.payoutMode === 'monthly_installments' ? 'القسط الشهري' : 'دفعة واحدة'}
                </div>
                <div className="text-sm font-black text-[#0F8A65] tabular-nums mt-0.5" dir="ltr">${previewInstallment}</div>
              </div>
            </div>

            {totalAmount > balance && (
              <div className="p-3 rounded-xl bg-[#FEF3F2] border border-[#FECACA] text-xs text-[#B42318]">
                الرصيد المتاح في محفظتك لا يكفي لهذا المبلغ.
              </div>
            )}

            <div className="p-3.5 rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] flex items-start gap-2.5 text-xs text-[#92400E] leading-6">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
              <div>
                فور الإرسال يُخصم المبلغ من محفظتك لمراجعة الإدارة ولا يمكن إلغاؤه ذاتياً. إذا رُفض الطلب يعود كامل المبلغ تلقائياً إلى محفظتك.
              </div>
            </div>

            <Button type="submit" variant="accent" fullWidth size="lg" disabled={totalAmount > balance}>
              تأكيد إرسال طلب الحجز
            </Button>
          </form>
        )}
      </ModalOrSheet>
    </div>
  );
};
