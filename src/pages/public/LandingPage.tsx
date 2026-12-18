import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'motion/react';
import {
  ArrowLeft,
  Briefcase,
  ChevronDown,
  Coins,
  Compass,
  LayoutDashboard,
  Lock,
  MessageCircle,
  Minus,
  MoreHorizontal,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCircle2,
  Wallet,
  Wifi,
} from 'lucide-react';
import { toast } from 'sonner';
import { useNexora } from '../../context/NexoraContext';
import { cn } from '../../utils/format';
import { Button, NexoraLogo } from '../../components/ui/Primitives';
import { RealIphoneMockup } from '../../components/ui/RealIphoneMockup';

// ============================================
// أيقونات هندسية مخصصة بأسلوب wbinvest.sa وبألوان نيكسورا
// ============================================
const IconShieldDuotone: React.FC = () => (
  <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <path
      d="M24 5L9 11V22.5C9 32.1 15.4 40.9 24 43.5C32.6 40.9 39 32.1 39 22.5V11L24 5Z"
      fill="#0F8A65"
      fillOpacity="0.18"
      stroke="#0F8A65"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <path
      d="M17.5 24.5L22 29L31 19.5"
      stroke="#0F8A65"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const IconLayersDuotone: React.FC = () => (
  <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <path
      d="M24 8L40 16L24 24L8 16L24 8Z"
      fill="#0F8A65"
      fillOpacity="0.22"
      stroke="#0F8A65"
      strokeWidth="2.3"
      strokeLinejoin="round"
    />
    <path
      d="M8 24L24 32L40 24"
      stroke="#0F8A65"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8 32L24 40L40 32"
      stroke="#0F1F38"
      strokeOpacity="0.7"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const IconVaultDuotone: React.FC = () => (
  <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <rect
      x="7"
      y="10"
      width="34"
      height="28"
      rx="6"
      fill="#0F8A65"
      fillOpacity="0.18"
      stroke="#0F8A65"
      strokeWidth="2.3"
    />
    <circle cx="24" cy="24" r="6.5" stroke="#0F8A65" strokeWidth="2.3" fill="#FFFFFF" />
    <path d="M24 20.5V24L26.5 26" stroke="#0F1F38" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="13" cy="17" r="1.5" fill="#0F8A65" />
    <circle cx="13" cy="31" r="1.5" fill="#0F8A65" />
  </svg>
);

// عدّاد أرقام متحرك سلس عند الدخول لمجال الرؤية
const AnimatedStatCounter: React.FC<{
  rawValue: string;
  label: string;
  toneClass?: string;
}> = ({ rawValue, label, toneClass = 'text-[#0F1F38]' }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const hasPlus = rawValue.includes('+');
  const numeric = parseInt(rawValue.replace(/[^\d]/g, ''), 10) || 0;
  const isYear = numeric >= 1900 && numeric <= 2100 && !hasPlus;
  const [displayVal, setDisplayVal] = useState(isYear ? numeric - 15 : 0);

  useEffect(() => {
    if (!inView || numeric === 0) return;
    const start = isYear ? numeric - 15 : 0;
    const duration = 1400;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setDisplayVal(Math.round(start + (numeric - start) * eased));
      if (progress < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, numeric, isYear]);

  const formatted = isYear ? String(displayVal) : new Intl.NumberFormat('en-US').format(displayVal);

  return (
    <div ref={ref} className="py-7 sm:py-9 px-4 sm:px-6 text-center">
      <div className={cn('text-3xl sm:text-[40px] font-black tabular-nums leading-none', toneClass)} dir="ltr">
        {hasPlus ? `+${formatted}` : formatted}
      </div>
      <p className="text-xs sm:text-sm text-[#6B7280] mt-2.5 leading-6">{label}</p>
    </div>
  );
};

const PARTNER_LOGOS: { id: string; label: string; svg: React.ReactNode }[] = [
  {
    id: 'eu',
    label: 'European Union',
    svg: (
      <div className="flex items-center gap-2.5">
        <svg width="28" height="20" viewBox="0 0 28 20" fill="none" aria-hidden="true">
          <rect x="0.75" y="0.75" width="26.5" height="18.5" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const cx = 14 + Math.cos(rad) * 5.8;
            const cy = 10 + Math.sin(rad) * 5.8;
            return <circle key={deg} cx={cx} cy={cy} r="1.05" fill="currentColor" />;
          })}
        </svg>
        <span className="text-[12px] font-bold tracking-wide uppercase">European Union</span>
      </div>
    ),
  },
  {
    id: 'apple-pay',
    label: 'Apple Pay',
    svg: (
      <div className="flex items-center gap-1.5" dir="ltr">
        <svg width="18" height="22" viewBox="0 0 24 28" fill="currentColor" aria-hidden="true">
          <path d="M19.6 14.9c0-3 2.5-4.5 2.6-4.6-1.4-2.1-3.6-2.3-4.4-2.4-1.9-.2-3.6 1.1-4.6 1.1-.9 0-2.4-1.1-4-1-2 0-3.9 1.2-4.9 3-2.1 3.6-.5 9 1.5 11.9 1 1.4 2.2 3 3.7 3 1.5-.1 2.1-1 3.9-1 1.8 0 2.3 1 3.9.9 1.6 0 2.6-1.4 3.6-2.9 1.1-1.7 1.6-3.3 1.6-3.4-.1 0-2.9-1.1-2.9-4.6zM16.6 5.9c.8-1 1.4-2.4 1.2-3.9-1.2.1-2.7.8-3.5 1.8-.8.9-1.4 2.3-1.2 3.7 1.3.1 2.7-.7 3.5-1.6z" />
        </svg>
        <span className="text-[17px] font-semibold tracking-tight">Pay</span>
      </div>
    ),
  },
  {
    id: 'samsung',
    label: 'Samsung',
    svg: (
      <span className="text-[17px] font-black tracking-[0.22em] uppercase" dir="ltr">
        SAMSUNG
      </span>
    ),
  },
  {
    id: 'visa',
    label: 'Visa',
    svg: (
      <span className="text-[20px] font-black italic tracking-[0.06em]" dir="ltr">
        VISA
      </span>
    ),
  },
  {
    id: 'mastercard',
    label: 'Mastercard',
    svg: (
      <div className="flex items-center gap-2" dir="ltr">
        <svg width="32" height="20" viewBox="0 0 32 20" fill="none" aria-hidden="true">
          <circle cx="11.5" cy="10" r="8" fill="currentColor" fillOpacity="0.65" />
          <circle cx="20.5" cy="10" r="8" stroke="currentColor" strokeWidth="1.8" fill="currentColor" fillOpacity="0.22" />
        </svg>
        <span className="text-[13px] font-bold tracking-tight">Mastercard</span>
      </div>
    ),
  },
  {
    id: 'bloomberg',
    label: 'Bloomberg',
    svg: (
      <span className="text-[17px] font-extrabold tracking-tight" dir="ltr">
        Bloomberg
      </span>
    ),
  },
  {
    id: 'swift',
    label: 'SWIFT',
    svg: (
      <div className="flex items-center gap-1.5" dir="ltr">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" />
          <path d="M2.5 12h19M12 2.5a15 15 0 0 1 0 19M12 2.5a15 15 0 0 0 0 19" />
        </svg>
        <span className="text-[15px] font-extrabold tracking-[0.14em]">SWIFT</span>
      </div>
    ),
  },
];

const HOW_STEPS = [
  { num: '01', title: 'أنشئ حسابك في دقائق', desc: 'تسجيل سريع بالاسم والبريد دون الحاجة لرفع الهوية في الخطوة الأولى.' },
  { num: '02', title: 'أكمل التوثيق والعقد العام', desc: 'ارفع إثبات الهوية ووقّع الاتفاقية الإطارية الموحّدة لمرة واحدة فقط.' },
  { num: '03', title: 'عبّئ رصيد محفظتك', desc: 'أضف رصيد المساهمات بمرونة عبر طرق الإيداع المعتمدة داخل حسابك.' },
  { num: '04', title: 'اختر الباقة المناسبة', desc: 'استعرض تفاصيل الذهب والأصول الرقمية والأعمال وقدّم طلب حجز بثبات.' },
  { num: '05', title: 'تابع أرباحك وتوزيعاتك', desc: 'راقب تقدم دوراتك واستلم إشعارات الأرباح واسحبها بوضوح.' },
];

const FAQS = [
  {
    q: 'ما هو أقل مبلغ يمكن البدء به في نيكسورا؟',
    a: 'تبدأ الباقات الأساسية من 100 دولار فقط، مع خيارات مرنة تناسب المساهم المبتدئ والمتمرس. تظهر النسب الدقيقة والسعة التفصيلية داخل الحساب بعد تسجيل الدخول.',
  },
  {
    q: 'كيف تُثبَّت شروط المساهمة وتُحمى حقوق المساهم؟',
    a: 'يوقّع المساهم عقداً عاماً واحداً عند التوثيق، وعند قبول كل طلب حجز تُحفظ نسخة ثابتة من شروطه (المبلغ، العائد، المدة، وموعد الاستحقاق) لا تتأثر بأي تعديل مستقبلي على الباقات.',
  },
  {
    q: 'ما الفرق بين رصيد الإيداعات ورصيد الأرباح؟',
    a: 'رصيد الإيداعات مخصص للمساهمة وحجز الباقات فقط، بينما رصيد الأرباح هو العوائد المعتمدة من الإدارة وهو متاح للسحب أو لإعادة المساهمة في فرص جديدة.',
  },
  {
    q: 'هل تتوزع الأرباح تلقائياً أم بعد اعتماد؟',
    a: 'تخضع كل دورة توزيع أرباح لمراجعة واعتماد إداري ومالي دقيق قبل إضافتها مباشرة إلى رصيد الأرباح وإشعار المساهم عبر البريد الوارد.',
  },
];

export const LandingPage: React.FC = () => {
  const { db, setRoute } = useNexora();
  const landing = db.settings.landing;
  const visibleOpps = db.opportunities.filter((o) => o.visibility === 'visible');

  const [openFaq, setOpenFaq] = useState<number | null>(1);
  const [simAmount, setSimAmount] = useState(1000);

  // نموذج التواصل المؤسسي البسيط
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactNote, setContactNote] = useState('');

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim()) {
      toast.error('يرجى إدخال الاسم والبريد الإلكتروني.');
      return;
    }
    toast.success('تم استلام رسالتك بنجاح — سيتواصل معك فريق علاقات المساهمين.');
    setContactName('');
    setContactEmail('');
    setContactPhone('');
    setContactNote('');
  };

  const goldAlloc = Math.round(simAmount * 0.4);
  const cryptoAlloc = Math.round(simAmount * 0.35);
  const bizAlloc = simAmount - goldAlloc - cryptoAlloc;

  const teaserReturnHint = (pct: number) => {
    if (pct >= 22) return 'عوائد متوقعة مرتفعة';
    if (pct >= 17) return 'عوائد متوقعة مجزية';
    return 'عوائد متوقعة مستقرة';
  };

  return (
    <div className="overflow-x-clip">
      {/* ============================================
          1. قسم الهيرو — كحلي مؤسسي + موك أب iPhone عربي ببطاقتين عائمتين
          ============================================ */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#091426] via-[#0F1F38] to-[#162B4D] text-white pt-28 pb-16 sm:pt-32 sm:pb-24">
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_20%_25%,rgba(15,138,101,0.16),transparent_42%),radial-gradient(circle_at_80%_75%,rgba(198,156,78,0.12),transparent_40%)]" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* العمود الأيمن: النص وزر الدعوة للعمل */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 text-center lg:text-right space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/8 border border-white/15 text-xs font-medium text-white/90">
              <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]" />
              <span>معتمدة في الشرق الأوسط منذ 2015</span>
            </div>

            <h1 className="text-[32px] sm:text-[44px] lg:text-[50px] font-black leading-[1.28] tracking-tight">
              بوابتك للاستثمار في الذهب والأصول الرقمية
            </h1>

            <p className="text-sm sm:text-base text-white/72 leading-8 max-w-xl mx-auto lg:mx-0">
              منصة استثمارية منظّمة تتيح لك المساهمة في محافظ الذهب والأصول الرقمية والأعمال المنتقاة ابتداءً من 100 دولار، بعقد إطاري موحّد وإشراف مالي شفاف.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 pt-1">
              <Button
                size="lg"
                variant="accent"
                className="rounded-2xl h-13 px-8 text-[15px] font-bold shadow-[0_12px_30px_-8px_rgba(15,138,101,0.55)]"
                icon={ArrowLeft}
                onClick={() => setRoute('auth')}
              >
                ابدأ استثمارك
              </Button>
              <button
                type="button"
                onClick={() => setRoute('public_opportunities')}
                className="h-13 px-6 rounded-2xl border border-white/18 bg-white/5 hover:bg-white/10 text-sm font-semibold text-white transition-colors"
              >
                استعرض الباقات
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 pt-2 text-xs text-white/60">
              <span>تبدأ من $100</span>
              <span className="text-white/25">•</span>
              <span>عقد عام موحّد</span>
              <span className="text-white/25">•</span>
              <span>فصل الإيداعات عن الأرباح</span>
            </div>
          </motion.div>

          {/* العمود الأيسر: موك أب iPhone عربي لنيكسورا مع بطاقتين عائمتين (أسلوب WB + Vennre) */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 flex justify-center"
          >
            <div className="relative w-full max-w-[330px] sm:max-w-[350px] pt-2">
              {/* بطاقة عائمة علوية يميناً */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="hidden sm:flex flex-col items-center gap-2 p-3.5 rounded-2xl bg-white text-[#0F1F38] shadow-[0_18px_40px_-10px_rgba(0,0,0,0.28)] absolute -right-24 lg:-right-28 top-24 z-20 w-[108px]"
              >
                <div className="w-10 h-10 rounded-full bg-[#EDF5F2] flex items-center justify-center text-[#0F8A65]">
                  <Coins className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div className="text-[11px] font-bold text-center leading-tight">محافظ الذهب</div>
              </motion.div>

              {/* بطاقة عائمة سفلية يساراً */}
              <motion.div
                animate={{ y: [0, 6, 0] }}
                transition={{ duration: 5.6, repeat: Infinity, ease: 'easeInOut' }}
                className="hidden sm:flex flex-col items-center gap-2 p-3.5 rounded-2xl bg-white text-[#0F1F38] shadow-[0_18px_40px_-10px_rgba(0,0,0,0.28)] absolute -left-24 lg:-left-28 bottom-20 z-20 w-[112px]"
              >
                <div className="w-10 h-10 rounded-full bg-[#EDF5F2] flex items-center justify-center text-[#0F8A65]">
                  <TrendingUp className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div className="text-[11px] font-bold text-center leading-tight">الأصول الرقمية</div>
              </motion.div>

              {/* إطار iPhone الحقيقي المرفق من المستخدم */}
              <RealIphoneMockup>
                <div className="h-full w-full flex flex-col bg-white text-[#0F1F38]" dir="rtl">
                  {/* رأس التطبيق الكحلي المستوحى مباشرة من الصورة المرفقة */}
                  <div className="bg-gradient-to-br from-[#0B1B3A] via-[#0F244D] to-[#13326B] text-white px-4 pt-3.5 pb-11">
                    {/* شريط الحالة حول Dynamic Island مع هوامش آمنة من الانحناء */}
                    <div className="flex items-center justify-between text-[9px] font-semibold text-white/90 px-4 mb-4" dir="ltr">
                      <span>9:41</span>
                      <div className="flex items-center gap-1">
                        <Wifi className="w-2.5 h-2.5" strokeWidth={2.2} />
                        <div className="w-4 h-2 rounded-[2px] border border-white/80 p-[1px]">
                          <div className="w-full h-full bg-white rounded-[1px]" />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div className="leading-snug">
                        <div className="text-[15px] font-bold">مرحباً بك، محمد</div>
                        <div className="text-[10px] text-white/70 mt-0.5">تابع محفظتك وأحدث الفرص</div>
                      </div>
                      <UserCircle2 className="w-7 h-7 text-white/90 shrink-0" strokeWidth={1.6} />
                    </div>
                  </div>

                  {/* البطاقة المتداخلة فوق الحد الفاصل */}
                  <div className="px-3 -mt-7">
                    <div className="rounded-2xl bg-gradient-to-l from-[#EEF3F9] to-white border border-[#E6E9EF] shadow-md p-3 space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#0F1F38]">
                        <span>المحفظة الاستثمارية</span>
                        <ArrowLeft className="w-3.5 h-3.5 text-[#0F8A65]" strokeWidth={2} />
                      </div>
                      <p className="text-[9.5px] text-[#4B5563] leading-4">
                        ابدأ استثمارك من $100 وتابع توزيعاتك وأرباحك بوضوح من مكان واحد.
                      </p>
                    </div>
                  </div>

                  {/* قسم استكشف الفرص */}
                  <div className="px-3 pt-4 pb-3 flex-1 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-bold text-[#0F1F38]">استكشف الفرص</span>
                      <span className="text-[9.5px] font-semibold text-[#0F8A65]">عرض الكل ←</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl border border-[#E6E9EF] overflow-hidden bg-white">
                        <div className="h-16 bg-gradient-to-br from-[#0F1F38] to-[#C69C4E] p-2 flex flex-col justify-between">
                          <span className="self-start px-1.5 py-0.5 rounded bg-white/90 text-[#0F1F38] text-[7.5px] font-bold">
                            متاح الآن
                          </span>
                          <span className="text-[8.5px] text-white/90 font-semibold">الذهب</span>
                        </div>
                        <div className="p-2 space-y-1">
                          <div className="text-[9.5px] font-bold text-[#0F1F38] leading-tight">باقة الذهب المستقرة</div>
                          <div className="text-[8px] text-[#6B7280]">تبدأ من $100</div>
                          <div className="inline-block px-1.5 py-0.5 rounded border border-[#BFE7D8] bg-[#E7F5F0] text-[#0C7455] text-[7px] font-semibold">
                            أساسية
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl border border-[#E6E9EF] overflow-hidden bg-white">
                        <div className="h-16 bg-gradient-to-br from-[#0F1F38] to-[#0F8A65] p-2 flex flex-col justify-between">
                          <span className="self-start px-1.5 py-0.5 rounded bg-white/90 text-[#0F1F38] text-[7.5px] font-bold">
                            محدودة
                          </span>
                          <span className="text-[8.5px] text-white/90 font-semibold">أصول رقمية</span>
                        </div>
                        <div className="p-2 space-y-1">
                          <div className="text-[9.5px] font-bold text-[#0F1F38] leading-tight">الأصول المتوازنة</div>
                          <div className="text-[8px] text-[#6B7280]">تبدأ من $250</div>
                          <div className="inline-block px-1.5 py-0.5 rounded border border-[#E8D5A8] bg-[#F9F3E6] text-[#8F6B28] text-[7px] font-semibold">
                            نمو
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* ملخص توزيعات قادمة مصغّر + شريط تنقل سفلي واقعي */}
                    <div className="pt-2 border-t border-[#E6E9EF] space-y-2">
                      <div className="flex items-center justify-between text-[9px] px-0.5">
                        <span className="font-bold text-[#0F1F38]">التوزيعات القادمة</span>
                        <span className="text-[#0F8A65] font-semibold">مجدولة</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[#F7F8FA] border border-[#E6E9EF] flex items-center justify-between">
                        <div>
                          <div className="text-[9px] font-bold text-[#0F1F38]">باقة الذهب المستقرة</div>
                          <div className="text-[8px] text-[#6B7280] mt-0.5">عائد دوري متوقع</div>
                        </div>
                        <span className="w-2 h-2 rounded-full bg-[#C69C4E]" />
                      </div>
                      <div className="p-2.5 rounded-xl bg-[#F7F8FA] border border-[#E6E9EF] flex items-center justify-between">
                        <div>
                          <div className="text-[9px] font-bold text-[#0F1F38]">الأصول الرقمية المتوازنة</div>
                          <div className="text-[8px] text-[#6B7280] mt-0.5">قيد المتابعة</div>
                        </div>
                        <span className="w-2 h-2 rounded-full bg-[#0F8A65]" />
                      </div>
                    </div>

                    {/* جزيرة تنقل سفلية مطابقة تماماً لأيقونات التطبيق الحقيقية (iOS 26 Liquid Glass) */}
                    <div className="mt-auto pt-2 px-0.5 pb-1">
                      <div className="rounded-full bg-[#F4F6F9]/95 border border-[#E6E9EF] shadow-[0_6px_18px_-4px_rgba(15,31,56,0.12),inset_0_1px_0_rgba(255,255,255,1)] p-1 grid grid-cols-5 gap-0.5 text-[7px]">
                        <div className="rounded-full bg-white shadow-xs py-1 flex flex-col items-center justify-center gap-0.5 text-[#0F8A65] font-bold">
                          <LayoutDashboard className="w-3 h-3" strokeWidth={2} />
                          <span>الرئيسية</span>
                        </div>
                        <div className="py-1 flex flex-col items-center justify-center gap-0.5 text-[#4B5563] font-medium">
                          <Wallet className="w-3 h-3" strokeWidth={1.7} />
                          <span>المحفظة</span>
                        </div>
                        <div className="py-1 flex flex-col items-center justify-center gap-0.5 text-[#4B5563] font-medium">
                          <Compass className="w-3 h-3" strokeWidth={1.7} />
                          <span>الفرص</span>
                        </div>
                        <div className="py-1 flex flex-col items-center justify-center gap-0.5 text-[#4B5563] font-medium">
                          <Briefcase className="w-3 h-3" strokeWidth={1.7} />
                          <span>مساهماتي</span>
                        </div>
                        <div className="py-1 flex flex-col items-center justify-center gap-0.5 text-[#4B5563] font-medium">
                          <MoreHorizontal className="w-3 h-3" strokeWidth={1.7} />
                          <span>المزيد</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </RealIphoneMockup>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ============================================
          2. شريط عدّادات الثقة المتحركة (أبيض نقي)
          ============================================ */}
      {landing.showStats && (
        <section className="bg-white border-b border-[#E6E9EF]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-[#E6E9EF]">
            <AnimatedStatCounter
              rawValue={landing.statShareholdersValue}
              label={landing.statShareholdersLabel}
              toneClass="text-[#0F1F38]"
            />
            <AnimatedStatCounter
              rawValue={landing.statProjectsValue}
              label={landing.statProjectsLabel}
              toneClass="text-[#0F8A65]"
            />
            <AnimatedStatCounter
              rawValue={landing.statFoundedValue}
              label={landing.statFoundedLabel}
              toneClass="text-[#C69C4E]"
            />
          </div>
        </section>
      )}

      {/* ============================================
          2.5. شريط الشعارات المتحرك (نموذج بصري أحادي اللون قابل للاستبدال)
          ============================================ */}
      <section className="bg-[#F7F8FA] border-b border-[#E6E9EF] py-9 sm:py-11 overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center space-y-1.5 mb-7">
          <div className="text-xs font-bold text-[#0F1F38]/75">شركاء النجاح والتقنية</div>
          <p className="text-[11px] text-[#9CA3AF]">
            شعارات نموذجية أحادية اللون — قابلة للاستبدال بشعارات الشركاء المعتمدين لاحقاً
          </p>
        </div>

        <div className="nx-marquee-wrapper nx-marquee-mask w-full overflow-hidden" dir="ltr">
          <div className="nx-marquee-track items-center gap-12 sm:gap-16 text-[#6B7280]/75">
            {[...PARTNER_LOGOS, ...PARTNER_LOGOS].map((logo, idx) => (
              <div
                key={`${logo.id}-${idx}`}
                className="shrink-0 flex items-center justify-center px-2 transition-colors duration-200 hover:text-[#0F1F38] select-none"
                title={logo.label}
              >
                {logo.svg}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================
          3. لماذا نيكسورا؟ (3 بطاقات نعناعية فاتحة بأسلوب wbinvest)
          ============================================ */}
      <section id="features" className="bg-white py-16 sm:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="text-center space-y-2 max-w-xl mx-auto">
            <div className="text-xs font-bold text-[#0F8A65]">لماذا نحن</div>
            <h2 className="text-2xl sm:text-4xl font-bold text-[#0F1F38]">لماذا تستثمر مع نيكسورا؟</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                icon: <IconShieldDuotone />,
                title: 'عقد إطاري موحّد وشروط مثبتة',
                desc: 'توقيع إلكتروني واحد عند التوثيق، وتُحفظ نسخة ثابتة من شروط كل مساهمة وقت قبولها دون أي تغيير لاحق.',
              },
              {
                icon: <IconLayersDuotone />,
                title: 'تنويع في الذهب والرقمي والأعمال',
                desc: 'هيكل متوازن يجمع استقرار الذهب والمعادن مع فرص النمو في الأصول الرقمية والأنشطة التجارية المنتقاة.',
              },
              {
                icon: <IconVaultDuotone />,
                title: 'فصل كامل بين الإيداعات والأرباح',
                desc: 'محفظة شفافة تفصل رصيد المساهمة عن رصيد الأرباح القابل للسحب مع سجل قيود واضح لكل عملية.',
              },
            ].map((item, idx) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className="rounded-[24px] bg-[#EDF5F2]/80 px-7 py-10 text-center flex flex-col items-center space-y-4"
              >
                <div className="mb-1">{item.icon}</div>
                <h3 className="text-lg font-bold text-[#0F1F38] leading-snug">{item.title}</h3>
                <p className="text-xs sm:text-sm text-[#4B5563] leading-7 max-w-xs">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================
          4. كيف تبدأ معنا (خلفية كحلية داكنة + خطوات 01–05 + موك أب التوثيق)
          ============================================ */}
      {landing.showSteps && (
        <section className="bg-gradient-to-b from-[#091426] to-[#132544] text-white py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-12 items-center">
            {/* الخطوات المرقمة يميناً */}
            <div className="lg:col-span-7 space-y-8 order-2 lg:order-1">
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#34D399]">رحلة المساهم</div>
                <h2 className="text-2xl sm:text-4xl font-bold leading-snug">كيف تبدأ مع نيكسورا</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-7">
                {HOW_STEPS.map((st, idx) => (
                  <motion.div
                    key={st.num}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: idx * 0.05 }}
                    className="space-y-1.5"
                  >
                    <div className="text-3xl font-black text-white/25 tabular-nums leading-none">{st.num}</div>
                    <h3 className="text-base font-bold text-white pt-1">{st.title}</h3>
                    <p className="text-xs sm:text-[13px] text-white/65 leading-6">{st.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* موك أب iPhone الحقيقي لشاشة التوثيق (بدون أي بيانات شخصية مكتوبة) */}
            <div className="lg:col-span-5 flex justify-center order-1 lg:order-2">
              <RealIphoneMockup className="max-w-[300px]">
                <div className="h-full w-full flex flex-col bg-white text-[#0F1F38] px-4 pt-3.5 pb-4" dir="rtl">
                  <div className="flex items-center justify-between text-[9px] font-semibold text-[#0F1F38] px-4 mb-4" dir="ltr">
                    <span>9:41</span>
                    <div className="flex items-center gap-1">
                      <Wifi className="w-2.5 h-2.5" strokeWidth={2.2} />
                      <div className="w-4 h-2 rounded-[2px] border border-[#0F1F38]/70 p-[1px]">
                        <div className="w-full h-full bg-[#0F1F38] rounded-[1px]" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-0.5 mb-3">
                    <div className="text-[13px] font-bold text-[#0F1F38]">مرحباً محمد</div>
                    <div className="text-[10px] text-[#6B7280]">استكمل توثيق حسابك في خطوات بسيطة</div>
                  </div>

                  {/* شريط خطوات متدرج */}
                  <div className="grid grid-cols-3 gap-1.5 mb-4">
                    <div className="h-1.5 rounded-full bg-[#0F8A65]" />
                    <div className="h-1.5 rounded-full bg-[#E6E9EF]" />
                    <div className="h-1.5 rounded-full bg-[#E6E9EF]" />
                  </div>

                  <div className="flex items-center gap-2 text-[11px] font-bold text-[#0F1F38] mb-3">
                    <span className="w-4.5 h-4.5 rounded-full bg-[#0F8A65] text-white text-[9px] flex items-center justify-center">1</span>
                    البيانات الشخصية
                  </div>

                  {/* حقول فارغة أنيقة بدون أي بيانات شخصية مكتوبة */}
                  <div className="space-y-2.5 text-[10px] flex-1">
                    {[
                      { label: 'المدينة', placeholder: 'اختر المدينة', select: true },
                      { label: 'المؤهل العلمي', placeholder: 'اختر المؤهل', select: true },
                      { label: 'إثبات الهوية', placeholder: 'بطاقة شخصية أو جواز سفر', select: true },
                      { label: 'التوقيع الإلكتروني', placeholder: 'توقيع باليد أو كتابة الاسم', select: false },
                    ].map((f) => (
                      <div key={f.label} className="space-y-1">
                        <div className="text-[#4B5563] font-medium">{f.label}</div>
                        <div className="h-8.5 px-3 rounded-xl bg-[#F7F8FA] border border-[#E6E9EF] flex items-center justify-between text-[#9CA3AF]">
                          <span>{f.placeholder}</span>
                          {f.select && <ChevronDown className="w-3 h-3 text-[#9CA3AF]" strokeWidth={2} />}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 h-9 rounded-xl bg-[#0F8A65] text-white text-[11px] font-bold flex items-center justify-center">
                    المتابعة للتوثيق
                  </div>
                </div>
              </RealIphoneMockup>
            </div>
          </div>
        </section>
      )}

      {/* ============================================
          5. الباقات والفرص (تبدأ من $100) — خلفية بيضاء
          ============================================ */}
      {landing.showOpportunities && (
        <section className="bg-white py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-[#C69C4E]">باقات وفرص مختارة</div>
                <h2 className="text-2xl sm:text-4xl font-bold text-[#0F1F38]">ابدأ من 100 دولار</h2>
                <p className="text-xs sm:text-sm text-[#6B7280] max-w-xl leading-7">
                  نعرض لمحة مختصرة للزوار مع الحد الأدنى وإشارة خفيفة لطبيعة الأرباح المتوقعة. للتعرف على البقية والنسب الدقيقة، سجّل الدخول.
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => setRoute('public_opportunities')}>
                عرض جميع الباقات
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visibleOpps.slice(0, 4).map((opp) => {
                const isExc = opp.category === 'exceptional';
                const minStart = opp.amountMode === 'fixed' ? opp.fixedAmount ?? 100 : opp.minAmount ?? 100;
                return (
                  <div
                    key={opp.id}
                    className={cn(
                      'rounded-[22px] p-6 flex flex-col justify-between gap-5 transition-all',
                      isExc
                        ? 'bg-[#0F1F38] text-white border border-[#C69C4E]/30'
                        : 'bg-[#F7F8FA] text-[#0F1F38] border border-[#E6E9EF]'
                    )}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 text-[11px] font-bold',
                            isExc ? 'text-[#E8C984]' : 'text-[#0F8A65]'
                          )}
                        >
                          {isExc && <Sparkles className="w-3.5 h-3.5" strokeWidth={1.75} />}
                          {isExc ? 'فرصة استثنائية' : 'باقة أساسية'}
                        </span>
                        <span className={cn('text-[11px]', isExc ? 'text-white/60' : 'text-[#6B7280]')}>
                          {opp.sector}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold">{opp.title}</h3>
                      <p className={cn('text-xs sm:text-sm leading-7', isExc ? 'text-white/75' : 'text-[#6B7280]')}>
                        {opp.shortTeaser}
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div
                        className={cn(
                          'grid grid-cols-2 gap-3 pt-4 border-t',
                          isExc ? 'border-white/12' : 'border-[#E6E9EF]'
                        )}
                      >
                        <div>
                          <div className={cn('text-[11px]', isExc ? 'text-white/60' : 'text-[#6B7280]')}>أقل مبلغ</div>
                          <div className="text-base font-black tabular-nums mt-0.5" dir="ltr">
                            تبدأ من ${new Intl.NumberFormat('en-US').format(minStart)}
                          </div>
                        </div>
                        <div className="text-left">
                          <div className={cn('text-[11px]', isExc ? 'text-white/60' : 'text-[#6B7280]')}>الأرباح المتوقعة</div>
                          <div className={cn('text-xs sm:text-sm font-bold mt-1', isExc ? 'text-[#E8C984]' : 'text-[#0F8A65]')}>
                            {teaserReturnHint(opp.expectedReturnPercent)}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setRoute('auth')}
                        className={cn(
                          'w-full h-11 rounded-xl px-4 flex items-center justify-between text-xs font-bold transition-colors',
                          isExc
                            ? 'bg-white/10 hover:bg-white/18 text-white'
                            : 'bg-white hover:bg-[#0F1F38] hover:text-white text-[#0F1F38] border border-[#E6E9EF]'
                        )}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5" strokeWidth={1.75} />
                          للتعرف على البقية والتفاصيل، سجّل الدخول
                        </span>
                        <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ============================================
          6. محاكي توزيع تفاعلي هادئ (مستوحى من Vennre)
          ============================================ */}
      <section className="bg-[#F7F8FA] border-y border-[#E6E9EF] py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center space-y-2">
            <div className="text-xs font-bold text-[#0F8A65]">استراتيجية التوزيع</div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1F38]">كيف يتوزع رأس مالك بشكل استرشادي؟</h2>
          </div>

          <div className="rounded-[24px] bg-white border border-[#E6E9EF] p-6 sm:p-8 space-y-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-semibold text-[#4B5563]">لو استثمرت مبلغاً تقديرياً قدره:</span>
              <span className="text-2xl sm:text-3xl font-black text-[#0F1F38] tabular-nums" dir="ltr">
                ${new Intl.NumberFormat('en-US').format(simAmount)}
              </span>
            </div>

            <input
              type="range"
              min={100}
              max={10000}
              step={100}
              value={simAmount}
              onChange={(e) => setSimAmount(Number(e.target.value))}
              className="w-full accent-[#0F8A65] cursor-pointer"
              aria-label="مبلغ المحاكاة"
            />

            <div className="flex h-3 rounded-full overflow-hidden gap-0.5">
              <div className="bg-[#C69C4E] w-[40%]" />
              <div className="bg-[#0F8A65] w-[35%]" />
              <div className="bg-[#0F1F38] w-[25%]" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-[#6B7280]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C69C4E]" />
                  الذهب والمعادن (40%)
                </div>
                <div className="text-lg font-bold text-[#0F1F38] tabular-nums" dir="ltr">
                  ${new Intl.NumberFormat('en-US').format(goldAlloc)}
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-[#6B7280]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0F8A65]" />
                  الأصول الرقمية (35%)
                </div>
                <div className="text-lg font-bold text-[#0F1F38] tabular-nums" dir="ltr">
                  ${new Intl.NumberFormat('en-US').format(cryptoAlloc)}
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-[#6B7280]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0F1F38]" />
                  الأعمال التجارية (25%)
                </div>
                <div className="text-lg font-bold text-[#0F1F38] tabular-nums" dir="ltr">
                  ${new Intl.NumberFormat('en-US').format(bizAlloc)}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E6E9EF] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#6B7280]">
              <span>نموذج توزيع استرشادي فقط؛ النسب الدقيقة والشروط المعتمدة تظهر بعد تسجيل الدخول.</span>
              <button
                type="button"
                onClick={() => setRoute('auth')}
                className="font-bold text-[#0F8A65] hover:text-[#0F1F38] inline-flex items-center gap-1 shrink-0"
              >
                ابدأ الآن
                <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================
          7. الحوكمة والشفافية (بطاقة نعناعية متمركزة بأسلوب wbinvest)
          ============================================ */}
      <section className="bg-white py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <div className="space-y-2">
            <div className="text-xs font-bold text-[#0F8A65]">الحوكمة والشفافية</div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1F38]">بيئة استثمارية واضحة ومنظمة</h2>
          </div>

          <div className="rounded-[26px] bg-[#EDF5F2]/85 p-8 sm:p-12 space-y-5 flex flex-col items-center">
            <p className="text-sm sm:text-base text-[#1F2937] leading-8 max-w-xl font-medium">
              تعتمد نيكسورا اتفاقية إطارية موحّدة تُوقَّع مرة واحدة عند التوثيق، وتفصل مالياً بين رصيد الإيداعات ورصيد الأرباح، مع تثبيت شروط كل مساهمة لحظة قبولها وتدقيق يدوي لكل عملية توزيع.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-6">
              <NexoraLogo />
              <div className="h-6 w-px bg-[#CBD5E1] hidden sm:block" />
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F8A65]">
                <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
                خبرة ممتدة منذ عام 2015
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================
          8. الأسئلة الشائعة (+ / - زمردية)
          ============================================ */}
      <section id="faq" className="bg-white border-t border-[#E6E9EF] py-16 sm:py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center space-y-2">
            <div className="text-xs font-bold text-[#0F8A65]">الأسئلة الشائعة</div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1F38]">إجابات سريعة على أكثر ما يُسأل</h2>
          </div>

          <div className="divide-y divide-[#E6E9EF] border-y border-[#E6E9EF]">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-right text-sm sm:text-base font-bold text-[#0F1F38]"
                  >
                    <span>{item.q}</span>
                    <span className="w-7 h-7 rounded-full bg-[#EDF5F2] text-[#0F8A65] flex items-center justify-center shrink-0">
                      {isOpen ? <Minus className="w-4 h-4" strokeWidth={2} /> : <Plus className="w-4 h-4" strokeWidth={2} />}
                    </span>
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <p className="pb-5 text-xs sm:text-sm text-[#6B7280] leading-7">{item.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================
          9. قسم التواصل المؤسسي البسيط
          ============================================ */}
      {landing.showContact && (
        <section id="contact" className="bg-[#F7F8FA] border-t border-[#E6E9EF] py-16 sm:py-20">
          <div className="max-w-xl mx-auto px-4 sm:px-6 space-y-6">
            <div className="text-center space-y-2">
              <div className="text-xs font-bold text-[#0F8A65]">تواصل معنا</div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1F38]">فريق علاقات المساهمين في خدمتك</h2>
              <p className="text-xs sm:text-sm text-[#6B7280]">
                أرسل استفسارك وسنتواصل معك، أو راسلنا مباشرة عبر واتساب أو تيليجرام.
              </p>
            </div>

            <form onSubmit={handleContactSubmit} className="rounded-[24px] bg-white border border-[#E6E9EF] p-6 sm:p-7 space-y-3.5 shadow-xs">
              <input
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="الاسم الكامل"
                className="w-full h-11 px-4 rounded-xl bg-[#F7F8FA] border border-[#E6E9EF] text-sm focus:outline-none focus:bg-white focus:border-[#0F1F38]"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <input
                  required
                  type="email"
                  dir="ltr"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full h-11 px-4 rounded-xl bg-[#F7F8FA] border border-[#E6E9EF] text-sm text-left focus:outline-none focus:bg-white focus:border-[#0F1F38]"
                />
                <input
                  dir="ltr"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="رقم الجوال (اختياري)"
                  className="w-full h-11 px-4 rounded-xl bg-[#F7F8FA] border border-[#E6E9EF] text-sm text-left focus:outline-none focus:bg-white focus:border-[#0F1F38]"
                />
              </div>
              <textarea
                rows={3}
                value={contactNote}
                onChange={(e) => setContactNote(e.target.value)}
                placeholder="تفاصيل استفسارك..."
                className="w-full px-4 py-3 rounded-xl bg-[#F7F8FA] border border-[#E6E9EF] text-sm resize-none focus:outline-none focus:bg-white focus:border-[#0F1F38]"
              />
              <Button type="submit" variant="accent" fullWidth size="lg">
                إرسال الرسالة
              </Button>
            </form>

            <div className="flex items-center justify-center gap-3">
              <a
                href={landing.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-white border border-[#E6E9EF] hover:border-[#0F8A65] text-xs font-semibold text-[#0F1F38] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#0F8A65]" strokeWidth={1.75} />
                واتساب مباشر
              </a>
              <a
                href={landing.telegramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-white border border-[#E6E9EF] hover:border-[#0F1F38] text-xs font-semibold text-[#0F1F38] transition-colors"
              >
                <Send className="w-4 h-4 text-[#0F1F38]" strokeWidth={1.75} />
                تيليجرام
              </a>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
