import React from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  Clock,
  FileCheck2,
  Headphones,
  Lock,
  Mail,
  Plus,
  SunMedium,
  TrendingUp,
  UserCircle2,
  Wallet,
} from 'lucide-react';
import { useNexora } from '../../context/NexoraContext';
import { formatDateAr, formatUSDT } from '../../utils/format';
import { AnimatedNumber, Badge, Button } from '../../components/ui/Primitives';

export const PortalOverviewPage: React.FC = () => {
  const { db, currentShareholder, setRoute } = useNexora();
  if (!currentShareholder) return null;

  const isActive = currentShareholder.status === 'active';
  const isSuspended = currentShareholder.status === 'suspended';
  const isPending = currentShareholder.status === 'pending_review';

  const mySubs = db.subscriptions.filter((s) => s.shareholderId === currentShareholder.id);
  const activeSubs = mySubs.filter((s) => s.status === 'active');
  const myMessages = db.messages
    .filter((m) => m.shareholderId === currentShareholder.id || m.shareholderId === 'all')
    .slice(0, 3);
  const latestOpps = db.opportunities.filter((o) => o.visibility === 'visible').slice(0, 3);

  const totalActiveInvested = activeSubs.reduce((acc, s) => acc + s.amount, 0);
  const totalPaidOut = mySubs.reduce((acc, s) => acc + s.actualPaidOut, 0);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* الترحيب العلوي + بطاقة المحفظة الموحّدة المتداخلة (بدون فصل إيداعات/أرباح وبدون معلّق) */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className="rounded-t-[24px] bg-gradient-to-br from-[#0B1B3A] via-[#0F1F38] to-[#153160] text-white px-5 sm:px-7 pt-6 sm:pt-7 pb-16 sm:pb-20">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs text-white/65 font-medium">بوابة المساهم</p>
              <h1 className="text-2xl sm:text-[28px] font-black leading-snug">
                مرحباً بك، {currentShareholder.fullName.split(' ')[0]}
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setRoute('portal_kyc')}
              aria-label="ملف التوثيق"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/18 border border-white/15 flex items-center justify-center text-white shrink-0 transition-colors"
            >
              <UserCircle2 className="w-5 h-5" strokeWidth={1.7} />
            </button>
          </div>
        </div>

        <div className="-mt-12 sm:-mt-14 mx-2 sm:mx-4 nx-card overflow-hidden shadow-[0_16px_40px_-14px_rgba(15,31,56,0.18)]">
          <div className="p-5 sm:p-6 bg-gradient-to-l from-[#F1F5FA] via-white to-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6E9EF]">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#4B5563] font-medium">
                <Wallet className="w-4 h-4 text-[#0F8A65]" strokeWidth={1.75} />
                <span>رصيد المحفظة الموحّدة (متاح للمساهمة أو السحب)</span>
              </div>
              <div className="text-3xl sm:text-4xl font-black text-[#0F1F38] mt-1.5">
                <AnimatedNumber value={currentShareholder.wallet.balance} suffix="USDT" />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="accent"
                icon={Plus}
                disabled={!isActive}
                onClick={() => setRoute('portal_wallet')}
              >
                إيداع / سحب
              </Button>
              <Button
                size="sm"
                variant="secondary"
                icon={Briefcase}
                onClick={() => setRoute('portal_opportunities')}
              >
                استكشف الفرص
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 divide-x divide-x-reverse divide-[#E6E9EF] text-center sm:text-right">
            <div className="p-4 sm:p-5">
              <div className="text-[11px] text-[#6B7280]">المساهمات النشطة</div>
              <div className="text-lg sm:text-xl font-bold text-[#0F1F38] mt-0.5">
                <AnimatedNumber value={totalActiveInvested} suffix="USDT" />
              </div>
            </div>
            <div className="p-4 sm:p-5">
              <div className="text-[11px] text-[#6B7280]">إجمالي ما عاد للمحفظة</div>
              <div className="text-lg sm:text-xl font-bold text-[#0F8A65] mt-0.5">
                <AnimatedNumber value={totalPaidOut} suffix="USDT" />
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* شريط حالة الحساب */}
      {isPending && (
        <div className="p-4 rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-[#92400E] shrink-0 mt-0.5" strokeWidth={1.75} />
            <div>
              <h3 className="text-sm font-bold text-[#92400E]">حسابك قيد المراجعة الإدارية</h3>
              <p className="text-xs text-[#92400E]/85 mt-0.5">
                يمكنك تصفح الباقة وفرص التوريد الآن، بينما تُفتح العمليات المالية بعد تفعيل الحساب.
              </p>
            </div>
          </div>
          <Button size="sm" variant="secondary" icon={FileCheck2} onClick={() => setRoute('portal_kyc')}>
            مراجعة التوثيق
          </Button>
        </div>
      )}

      {isSuspended && (
        <div className="p-4 rounded-2xl bg-[#FEF3F2] border border-[#FECACA] space-y-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#B42318] shrink-0 mt-0.5" strokeWidth={1.75} />
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-[#B42318]">حسابك غير مفعّل (تم سحب التفعيل مؤقتاً)</h3>
              <p className="text-xs text-[#7F1D1D] leading-6">
                <strong>سبب الإيقاف: </strong>
                {currentShareholder.suspensionReason || 'يتطلب مراجعة مستندات التوثيق.'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" icon={FileCheck2} onClick={() => setRoute('portal_kyc')}>
              إعادة رفع مستندات التوثيق
            </Button>
            <Button size="sm" variant="secondary" icon={Headphones} onClick={() => setRoute('portal_support')}>
              فتح تذكرة دعم
            </Button>
          </div>
        </div>
      )}

      {isActive && (
        <div className="flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-[#E7F5F0] border border-[#BFE7D8] text-xs text-[#0C7455]">
          <span className="inline-flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            حسابك مفعّل وموثّق بالعقد العام ({currentShareholder.kyc.contractVersion}) — السحب متاح من المحفظة بحد أدنى {formatUSDT(db.settings.minWithdrawal)}.
          </span>
          <button type="button" onClick={() => setRoute('portal_kyc')} className="font-bold underline shrink-0">
            العقد
          </button>
        </div>
      )}

      {/* الدفعات القادمة */}
      {activeSubs.length > 0 && (
        <section className="nx-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0F1F38]">الدفعات والاستحقاقات القادمة</h2>
              <p className="text-xs text-[#6B7280]">تشمل الأقساط الشهرية أو دفعة التوريد الكلية (أصل + عائد)</p>
            </div>
            <button
              type="button"
              onClick={() => setRoute('portal_subscriptions')}
              className="text-xs font-bold text-[#0F8A65] hover:text-[#0F1F38]"
            >
              التفاصيل
            </button>
          </div>
          <div className="divide-y divide-[#E6E9EF]">
            {activeSubs.map((sub) => (
              <div key={sub.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#0F1F38] truncate">{sub.termsSnapshot.opportunityTitle}</div>
                  <div className="text-[11px] text-[#6B7280] mt-0.5">
                    {sub.termsSnapshot.payoutMode === 'monthly_installments'
                      ? `القسط القادم (${sub.paidInstallments + 1}/${sub.termsSnapshot.totalInstallments})`
                      : 'دفعة واحدة عند إتمام التوريد'}{' '}
                    • {formatDateAr(sub.termsSnapshot.nextPayoutDate)}
                  </div>
                </div>
                <span className="text-xs font-bold text-[#0F8A65] tabular-nums shrink-0" dir="ltr">
                  {formatUSDT(sub.termsSnapshot.installmentAmount)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* آخر رسائل البريد الوارد */}
      <div className="nx-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-[#0F1F38]" strokeWidth={1.75} />
            <h2 className="text-base font-bold text-[#0F1F38]">آخر رسائل البريد الوارد</h2>
          </div>
          <button
            type="button"
            onClick={() => setRoute('portal_inbox')}
            className="text-xs font-bold text-[#0F8A65] inline-flex items-center gap-1"
          >
            الوارد
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </div>
        {myMessages.length === 0 ? (
          <div className="p-4 rounded-xl bg-[#F7F8FA] text-center text-xs text-[#6B7280]">لا توجد رسائل جديدة.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {myMessages.map((msg) => (
              <button
                key={msg.id}
                type="button"
                onClick={() => setRoute('portal_inbox')}
                className="text-right p-3.5 rounded-2xl bg-[#F7F8FA] hover:bg-[#EEF2F7] border border-[#E6E9EF] transition-colors space-y-1"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F1F38] truncate">
                  {!msg.read && <span className="w-2 h-2 rounded-full bg-[#0F8A65] shrink-0" />}
                  <span className="truncate">{msg.title}</span>
                </div>
                <p className="text-[11px] text-[#6B7280] line-clamp-2 leading-5">{msg.body}</p>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* المشاريع المتاحة */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#0F1F38]">أحدث الباقات وفرص التوريد</h2>
          <button
            type="button"
            onClick={() => setRoute('portal_opportunities')}
            className="text-xs font-bold text-[#0F8A65] inline-flex items-center gap-1"
          >
            عرض الكل
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {latestOpps.map((opp) => {
            const isBasic = opp.category === 'basic';
            return (
              <div
                key={opp.id}
                className={isBasic ? 'nx-card p-5 space-y-3' : 'nx-card-dark p-5 text-white space-y-3'}
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={isBasic ? 'success' : 'gold'} icon={isBasic ? SunMedium : TrendingUp}>
                    {isBasic ? 'شهري' : 'دفعة واحدة'}
                  </Badge>
                  <span className={`text-xs font-bold tabular-nums ${isBasic ? 'text-[#0F8A65]' : 'text-[#E8C984]'}`} dir="ltr">
                    {isBasic ? '14%–30%' : `${opp.expectedReturnPercent}%`}
                  </span>
                </div>
                <div className="text-sm font-bold leading-snug">{opp.title}</div>
                <div className="flex items-center justify-between text-[11px] pt-2 border-t border-current/10">
                  <span className={isBasic ? 'text-[#6B7280]' : 'text-white/70'}>تبدأ من ${opp.minAmount}</span>
                  <button
                    type="button"
                    onClick={() => setRoute('portal_opportunities')}
                    className={`font-bold inline-flex items-center gap-1 ${isBasic ? 'text-[#0F1F38]' : 'text-[#E8C984]'}`}
                  >
                    {!isActive && <Lock className="w-3 h-3" strokeWidth={1.75} />}
                    {isActive ? 'حجز الآن' : 'تفاصيل'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
