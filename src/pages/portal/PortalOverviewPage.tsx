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
  Sparkles,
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
  const latestOpps = db.opportunities.filter((o) => o.visibility === 'visible').slice(0, 2);

  const totalBookable =
    currentShareholder.wallet.depositBalance + currentShareholder.wallet.profitBalance;

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* الترحيب العلوي + بطاقة المحفظة المتداخلة (مستوحى مباشرة من تصميم Vennre المرفق) */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="space-y-0"
      >
        <div className="rounded-t-[24px] bg-gradient-to-br from-[#0B1B3A] via-[#0F1F38] to-[#153160] text-white px-5 sm:px-7 pt-6 sm:pt-7 pb-16 sm:pb-20">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs text-white/65 font-medium">بوابة المساهم — نيكسورا</p>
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

        {/* بطاقة المحفظة المتداخلة فوق الحد السفلي للبانر */}
        <div className="-mt-12 sm:-mt-14 mx-2 sm:mx-4 nx-card overflow-hidden shadow-[0_16px_40px_-14px_rgba(15,31,56,0.18)]">
          <div className="p-4 sm:p-6 bg-gradient-to-l from-[#F1F5FA] via-white to-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6E9EF]">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#4B5563] font-medium">
                <Wallet className="w-4 h-4 text-[#0F8A65]" strokeWidth={1.75} />
                <span>المتاح للمساهمة والحجز</span>
              </div>
              <div className="text-3xl sm:text-4xl font-black text-[#0F1F38] mt-1">
                <AnimatedNumber value={totalBookable} suffix="USDT" />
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
                إضافة رصيد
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

          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-[#E6E9EF]">
            <div className="p-4 sm:p-5 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#6B7280]">رصيد الإيداعات</span>
                <Badge tone="navy" className="text-[10px] py-0.5 px-2">للمساهمة فقط</Badge>
              </div>
              <div className="text-xl sm:text-2xl font-bold text-[#0F1F38]">
                <AnimatedNumber value={currentShareholder.wallet.depositBalance} suffix="USDT" />
              </div>
              <p className="text-[11px] text-[#6B7280]">مخصص لحجز الباقات والفرص ولا يمكن سحبه.</p>
            </div>

            <div className="p-4 sm:p-5 space-y-1 bg-[#FAFCFB]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0C7455]">رصيد الأرباح</span>
                <Badge tone="success" className="text-[10px] py-0.5 px-2">قابل للسحب</Badge>
              </div>
              <div className="text-xl sm:text-2xl font-bold text-[#0F8A65]">
                <AnimatedNumber value={currentShareholder.wallet.profitBalance} suffix="USDT" />
              </div>
              <p className="text-[11px] text-[#6B7280]">متاح للسحب أو إعادة المساهمة.</p>
            </div>

            <div className="p-4 sm:p-5 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#6B7280]">رصيد معلّق</span>
                <Badge tone="warning" className="text-[10px] py-0.5 px-2">قيد المراجعة</Badge>
              </div>
              <div className="text-xl sm:text-2xl font-bold text-[#92400E]">
                <AnimatedNumber value={currentShareholder.wallet.pendingBalance} suffix="USDT" />
              </div>
              <p className="text-[11px] text-[#6B7280]">محتجز لطلبات حجز أو سحب لم يُبتّ فيها بعد.</p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* شريط حالة الحساب */}
      {isPending && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/80 flex items-center justify-center text-[#92400E] shrink-0">
              <Clock className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#92400E]">حسابك قيد المراجعة الإدارية</h3>
              <p className="text-xs text-[#92400E]/85 mt-0.5 leading-6">
                يمكنك تصفح تفاصيل الباقات والفرص الآن، لكن الإيداع والسحب وحجز الفرص مقفلة حتى اعتماد التوثيق وتفعيل الحساب.
              </p>
            </div>
          </div>
          <Button size="sm" variant="secondary" icon={FileCheck2} onClick={() => setRoute('portal_kyc')}>
            مراجعة التوثيق
          </Button>
        </motion.div>
      )}

      {isSuspended && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-2xl bg-[#FEF3F2] border border-[#FECACA] flex flex-col gap-3"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-[#B42318] shrink-0">
              <AlertTriangle className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-[#B42318]">حسابك غير مفعّل (تم سحب التفعيل مؤقتاً)</h3>
              <p className="text-xs text-[#7F1D1D] leading-6">
                <strong>سبب الإيقاف: </strong>
                {currentShareholder.suspensionReason || 'يتطلب مراجعة مستندات التوثيق.'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="primary" icon={FileCheck2} onClick={() => setRoute('portal_kyc')}>
              إعادة رفع مستندات التوثيق
            </Button>
            <Button size="sm" variant="secondary" icon={Headphones} onClick={() => setRoute('portal_support')}>
              فتح تذكرة دعم
            </Button>
          </div>
        </motion.div>
      )}

      {isActive && (
        <div className="flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-[#E7F5F0] border border-[#BFE7D8] text-xs text-[#0C7455]">
          <span className="inline-flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            حسابك مفعّل وموثّق بالعقد العام ({currentShareholder.kyc.contractVersion}) — جميع الخدمات متاحة.
          </span>
          <button
            type="button"
            onClick={() => setRoute('portal_kyc')}
            className="font-bold underline underline-offset-2 shrink-0"
          >
            عرض العقد
          </button>
        </div>
      )}

      {/* المساهمات النشطة + آخر الرسائل */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 nx-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0F1F38]">المساهمات النشطة</h2>
              <p className="text-xs text-[#6B7280]">{activeSubs.length} مساهمات قائمة بشروط مثبتة</p>
            </div>
            <button
              type="button"
              onClick={() => setRoute('portal_subscriptions')}
              className="text-xs font-bold text-[#0F8A65] inline-flex items-center gap-1 hover:text-[#0F1F38]"
            >
              عرض الكل
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>

          {activeSubs.length === 0 ? (
            <div className="p-6 rounded-xl bg-[#F7F8FA] text-center text-xs text-[#6B7280]">
              لا توجد مساهمات نشطة حالياً. يمكنك تصفح الفرص المتاحة للبدء.
            </div>
          ) : (
            <div className="space-y-3">
              {activeSubs.map((sub) => (
                <div
                  key={sub.id}
                  className="p-4 rounded-2xl bg-[#F7F8FA] border border-[#E6E9EF] space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#0F1F38] truncate">
                        {sub.termsSnapshot.opportunityTitle}
                      </div>
                      <div className="text-[11px] text-[#6B7280] mt-0.5">
                        الاستحقاق القادم: {formatDateAr(sub.termsSnapshot.nextPayoutDate)}
                      </div>
                    </div>
                    <Badge tone={sub.termsSnapshot.category === 'exceptional' ? 'gold' : 'navy'}>
                      {sub.termsSnapshot.category === 'exceptional' ? 'استثنائية' : 'أساسية'}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E6E9EF] text-xs">
                    <div>
                      <div className="text-[#6B7280] text-[10px]">المبلغ</div>
                      <div className="font-bold text-[#0F1F38] tabular-nums mt-0.5">
                        {formatUSDT(sub.amount, false)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#6B7280] text-[10px]">العائد المتوقع</div>
                      <div className="font-bold text-[#0F8A65] tabular-nums mt-0.5">
                        {sub.termsSnapshot.expectedReturnPercent}%
                      </div>
                    </div>
                    <div>
                      <div className="text-[#6B7280] text-[10px]">أرباح مضافة</div>
                      <div className="font-bold text-[#0F8A65] tabular-nums mt-0.5">
                        {formatUSDT(sub.actualProfitAdded, false)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 nx-card p-5 space-y-4">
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
            <div className="p-6 rounded-xl bg-[#F7F8FA] text-center text-xs text-[#6B7280]">
              لا توجد رسائل جديدة في بريدك الوارد.
            </div>
          ) : (
            <div className="space-y-2.5">
              {myMessages.map((msg) => (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => setRoute('portal_inbox')}
                  className="w-full text-right p-3.5 rounded-2xl bg-[#F7F8FA] hover:bg-[#EEF2F7] border border-[#E6E9EF] transition-colors space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0F1F38] truncate flex items-center gap-1.5">
                      {!msg.read && <span className="w-2 h-2 rounded-full bg-[#0F8A65] shrink-0" />}
                      {msg.title}
                    </span>
                    <span className="text-[10px] text-[#9CA3AF] shrink-0">{formatDateAr(msg.createdAt)}</span>
                  </div>
                  <p className="text-[11px] text-[#6B7280] line-clamp-2 leading-5">{msg.body}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* التوزيعات القادمة (مستلهمة من الصورة المرجعية) */}
      {activeSubs.length > 0 && (
        <section className="nx-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0F1F38]">التوزيعات القادمة</h2>
              <p className="text-xs text-[#6B7280]">مواعيد الأرباح المجدولة لمساهماتك النشطة</p>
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
                  <div className="text-sm font-bold text-[#0F1F38] truncate">
                    {sub.termsSnapshot.opportunityTitle}
                  </div>
                  <div className="text-[11px] text-[#6B7280] mt-0.5">
                    متوقع بتاريخ {formatDateAr(sub.termsSnapshot.nextPayoutDate)} • {sub.termsSnapshot.payoutCycleLabel}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="w-2 h-2 rounded-full bg-[#C69C4E]" />
                  <span className="text-xs font-bold text-[#0F1F38] tabular-nums" dir="ltr">
                    {formatUSDT(sub.expectedProfitAmount)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* أحدث الفرص المتاحة */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#0F1F38]">أحدث الباقات والفرص المتاحة</h2>
          <button
            type="button"
            onClick={() => setRoute('portal_opportunities')}
            className="text-xs font-bold text-[#0F8A65] inline-flex items-center gap-1"
          >
            استعراض الكل
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {latestOpps.map((opp) => {
            const isExc = opp.category === 'exceptional';
            return (
              <div
                key={opp.id}
                className={isExc ? 'nx-card-dark p-5 text-white space-y-3' : 'nx-card p-5 space-y-3'}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={
                      isExc
                        ? 'inline-flex items-center gap-1 rounded-full bg-[#C69C4E]/20 border border-[#C69C4E]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#E8C984]'
                        : 'inline-flex items-center gap-1 rounded-full bg-[#EEF2F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#0F1F38]'
                    }
                  >
                    {isExc && <Sparkles className="w-3 h-3" strokeWidth={1.75} />}
                    {isExc ? 'فرصة استثنائية' : 'باقة أساسية'}
                  </span>
                  <span className={`text-xs font-bold tabular-nums ${isExc ? 'text-[#E8C984]' : 'text-[#0F8A65]'}`}>
                    عائد متوقع {opp.expectedReturnPercent}%
                  </span>
                </div>
                <div className="text-base font-bold">{opp.title}</div>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-current/10">
                  <span className={isExc ? 'text-white/70' : 'text-[#6B7280]'}>
                    المدة: {opp.durationMonths} أشهر • {opp.payoutCycleLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => setRoute('portal_opportunities')}
                    className={`font-bold inline-flex items-center gap-1 ${isExc ? 'text-[#E8C984]' : 'text-[#0F1F38]'}`}
                  >
                    {!isActive && <Lock className="w-3.5 h-3.5" strokeWidth={1.75} />}
                    {isActive ? 'تفاصيل وحجز' : 'عرض التفاصيل'}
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
