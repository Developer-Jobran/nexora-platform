import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'motion/react';
import {
  ArrowLeft,
  Briefcase,
  ChevronDown,
  Compass,
  LayoutDashboard,
  MapPin,
  MessageCircle,
  Minus,
  MoreHorizontal,
  Send,
  ShieldCheck,
  SunMedium,
  TrendingUp,
  UserCircle2,
  Wallet,
  Wifi,
  Plus,
} from 'lucide-react';
import { toast } from 'sonner';
import { useNexora } from '../../context/NexoraContext';
import { SOLAR_BASIC_TIERS } from '../../data/mockData';
import { cn } from '../../utils/format';
import { Button, NexoraLogo } from '../../components/ui/Primitives';
import { RealIphoneMockup } from '../../components/ui/RealIphoneMockup';
import { SolarOperationsMap } from '../../components/ui/SolarOperationsMap';

// أيقونات هندسية مخصصة بأسلوب wbinvest.sa ومكيّفة لقطاع الطاقة الشمسية
const IconSunGrowth: React.FC = () => (
  <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <circle cx="24" cy="24" r="9" fill="#0F8A65" fillOpacity="0.2" stroke="#0F8A65" strokeWidth="2.4" />
    <path
      d="M24 6V10M24 38V42M6 24H10M38 24H42M11.3 11.3L14.1 14.1M33.9 33.9L36.7 36.7M36.7 11.3L33.9 14.1M14.1 33.9L11.3 36.7"
      stroke="#0F8A65"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  </svg>
);

const IconPanelDuotone: React.FC = () => (
  <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <path
      d="M11 12H37L42 30H6L11 12Z"
      fill="#0F8A65"
      fillOpacity="0.18"
      stroke="#0F8A65"
      strokeWidth="2.3"
      strokeLinejoin="round"
    />
    <path d="M19 12L17 30M29 12L31 30M8.5 21H39.5" stroke="#0F8A65" strokeWidth="2" />
    <path d="M24 30V38M17 38H31" stroke="#0F1F38" strokeOpacity="0.7" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

const IconContractShield: React.FC = () => (
  <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <path
      d="M24 5L9 11V22.5C9 32.1 15.4 40.9 24 43.5C32.6 40.9 39 32.1 39 22.5V11L24 5Z"
      fill="#0F8A65"
      fillOpacity="0.18"
      stroke="#0F8A65"
      strokeWidth="2.3"
      strokeLinejoin="round"
    />
    <path d="M17.5 24.5L22 29L31 19.5" stroke="#0F8A65" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// شعارات نموذجية أحادية اللون لكبرى شركات الطاقة الشمسية العالمية
const SOLAR_LEADER_LOGOS: { id: string; label: string; node: React.ReactNode }[] = [
  {
    id: 'longi',
    label: 'LONGi Solar',
    node: (
      <span className="text-[19px] font-black tracking-[0.06em]" dir="ltr">
        LONG<span className="font-light">i</span>
      </span>
    ),
  },
  {
    id: 'jinko',
    label: 'JinkoSolar',
    node: (
      <div className="flex items-center gap-1.5" dir="ltr">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="8" />
          <path d="M7 12h10M12 7v10" />
        </svg>
        <span className="text-[16px] font-bold tracking-tight">JinkoSolar</span>
      </div>
    ),
  },
  {
    id: 'sungrow',
    label: 'Sungrow',
    node: (
      <span className="text-[17px] font-extrabold tracking-[0.12em] uppercase" dir="ltr">
        SUNGROW
      </span>
    ),
  },
  {
    id: 'trina',
    label: 'Trina Solar',
    node: (
      <div className="flex items-center gap-1.5" dir="ltr">
        <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
          <path d="M10 2L18 16H2L10 2Z" fillOpacity="0.35" />
          <path d="M10 6L14.5 14H5.5L10 6Z" />
        </svg>
        <span className="text-[16px] font-bold tracking-tight">Trina Solar</span>
      </div>
    ),
  },
  {
    id: 'huawei-power',
    label: 'Huawei Digital Power',
    node: (
      <div className="flex items-baseline gap-1.5" dir="ltr">
        <span className="text-[16px] font-black tracking-[0.08em]">HUAWEI</span>
        <span className="text-[10px] font-medium opacity-75">Digital Power</span>
      </div>
    ),
  },
  {
    id: 'sma',
    label: 'SMA Solar Technology',
    node: (
      <div className="flex items-center gap-1.5" dir="ltr">
        <span className="px-1.5 py-0.5 border border-current text-[13px] font-black tracking-widest">SMA</span>
        <span className="text-[11px] font-semibold">Solar</span>
      </div>
    ),
  },
  {
    id: 'growatt',
    label: 'Growatt',
    node: (
      <span className="text-[17px] font-extrabold tracking-tight" dir="ltr">
        Growatt
      </span>
    ),
  },
  {
    id: 'goodwe',
    label: 'GoodWe',
    node: (
      <span className="text-[17px] font-black tracking-[0.05em]" dir="ltr">
        GOODWE
      </span>
    ),
  },
];

const HOW_STEPS = [
  { num: '01', title: 'أنشئ حسابك في دقائق', desc: 'تسجيل سريع بالاسم والبريد دون الحاجة لرفع الهوية في الخطوة الأولى.' },
  { num: '02', title: 'أكمل التوثيق والعقد العام', desc: 'ارفع إثبات الهوية ووقّع الاتفاقية الإطارية الموحّدة لمرة واحدة فقط.' },
  { num: '03', title: 'عبّئ محفظتك الموحّدة', desc: 'محفظة واحدة واضحة يمكنك الإيداع فيها والمساهمة أو السحب منها مباشرة.' },
  { num: '04', title: 'اختر الباقة أو فرصة التوريد', desc: 'شارك في الباقة الأساسية من $90 أو اختر صفقة توريد قصيرة من $250.' },
  { num: '05', title: 'استلم دفعاتك واسحبها بسهولة', desc: 'دفعات شهرية للباقة الأساسية أو دفعة واحدة كاملة في فرص التوريد، بحد أدنى للسحب $100.' },
];

const FAQS = [
  {
    q: 'ما الفرق بين الباقة الأساسية وفرص التوريد القصيرة؟',
    a: 'الباقة الأساسية (المساهمة في مشاريعنا الجارية) تبدأ من 90 دولاراً بعائد متدرج من 14% إلى 30% ويُعاد رأس المال مع الفائدة شهرياً خلال 5 إلى 6 أشهر. أما فرص التوريد القصيرة فتبدأ من 250 دولاراً لمدة 2 إلى 3 أشهر بعائد 30%–35% يُصرف مع كامل رأس المال دفعة واحدة عند إتمام التوريد.',
  },
  {
    q: 'كيف تعمل المحفظة الموحّدة وهل يمكن السحب في أي وقت؟',
    a: 'تعتمد نيكسورا محفظة موحّدة واحدة دون فصل بين إيداعات وأرباح. يمكنك السحب من كامل رصيدك المتاح في المحفظة بحد أدنى 100 دولار (مع رسوم معالجة 2% خلال 2 إلى 4 أيام عمل). عند إرسال طلب حجز أو سحب يُخصم المبلغ فوراً، وإذا لم يُعتمد من الإدارة يعود تلقائياً لمحفظتك.',
  },
  {
    q: 'أين تُنفّذ مشاريع نيكسورا للطاقة الشمسية؟',
    a: 'مقر الشركة الرئيسي في أبوظبي (انطلقنا عام 2025)، وننفّذ مشاريع التوريد والتركيب عبر وكلائنا المعتمدين في أربع دول تشهد طلباً متزايداً: سوريا، اليمن، إثيوبيا، والسودان.',
  },
  {
    q: 'هل تتغير شروط مساهمتي لو حدّثتم الباقة الأساسية لاحقاً؟',
    a: 'لا. تُراجَع شرائح الباقة الأساسية سنوياً أو كل نصف سنة للمساهمات الجديدة فقط، أما مساهمتك القائمة فتُحفظ بشروطها المثبّتة وقت قبول الحجز حتى استكمال جميع دفعاتها.',
  },
];

export const LandingPage: React.FC = () => {
  const { db, setRoute } = useNexora();
  const landing = db.settings.landing;
  const basicOpp = db.opportunities.find((o) => o.category === 'basic') ?? db.opportunities[0];
  const supplyOpps = db.opportunities.filter((o) => o.category === 'exceptional' && o.visibility === 'visible');

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [simMode, setSimMode] = useState<'basic' | 'supply'>('basic');
  const [simAmount, setSimAmount] = useState(250);
  const [simSupplyPct, setSimSupplyPct] = useState(32);

  // شريط تقدم القراءة العلوي + Parallax هادئ على موك أب الهيرو
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const phoneParallaxY = useTransform(heroScroll, [0, 1], [0, -34]);
  const badgeLeftY = useTransform(heroScroll, [0, 1], [0, -56]);
  const badgeRightY = useTransform(heroScroll, [0, 1], [0, -22]);

  // نموذج التواصل
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactNote, setContactNote] = useState('');

  // حسابات المحاكي الحقيقي
  const matchedTier =
    SOLAR_BASIC_TIERS.find(
      (t) => simAmount >= t.minAmount && (t.maxAmount === null || simAmount <= t.maxAmount)
    ) ?? SOLAR_BASIC_TIERS[0];

  const activePct = simMode === 'basic' ? matchedTier.returnPercent : simSupplyPct;
  const activeMonths = simMode === 'basic' ? matchedTier.durationMonths : 3;
  const simProfit = Math.round(((simAmount * activePct) / 100) * 100) / 100;
  const simTotal = Math.round((simAmount + simProfit) * 100) / 100;
  const simMonthly =
    simMode === 'basic' ? Math.round((simTotal / activeMonths) * 100) / 100 : simTotal;

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim()) {
      toast.error('يرجى إدخال الاسم والبريد الإلكتروني.');
      return;
    }
    toast.success('تم استلام رسالتك — سيتواصل معك فريق علاقات المساهمين في أبوظبي.');
    setContactName('');
    setContactEmail('');
    setContactPhone('');
    setContactNote('');
  };

  return (
    <div className="overflow-x-clip">
      {/* شريط تقدم القراءة العلوي الرفيع */}
      <motion.div
        style={{ scaleX: smoothProgress, transformOrigin: '100% 50%' }}
        className="fixed top-0 right-0 left-0 h-[2.5px] z-50 bg-gradient-to-l from-[#0F8A65] via-[#34D399] to-[#C69C4E] pointer-events-none"
      />

      {/* ============================================
          1. قسم الهيرو — الطاقة الشمسية + موك أب iPhone PNG شفاف
          ============================================ */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-gradient-to-b from-[#081222] via-[#0F1F38] to-[#152B4D] text-white pt-28 pb-16 sm:pt-32 sm:pb-24"
      >
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_18%_25%,rgba(15,138,101,0.18),transparent_42%),radial-gradient(circle_at_82%_75%,rgba(198,156,78,0.14),transparent_40%)]" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 text-center lg:text-right space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/8 border border-white/15 text-xs font-medium text-white/90">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C69C4E]" />
              <span>{landing.heroEyebrow}</span>
            </div>

            <h1 className="text-[31px] sm:text-[43px] lg:text-[49px] font-black leading-[1.28] tracking-tight">
              {landing.heroTitle}
            </h1>

            <p className="text-sm sm:text-base text-white/75 leading-8 max-w-xl mx-auto lg:mx-0">
              {landing.heroSubtitle}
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
                onClick={() => document.getElementById('packages')?.scrollIntoView({ behavior: 'smooth' })}
                className="h-13 px-6 rounded-2xl border border-white/18 bg-white/5 hover:bg-white/10 text-sm font-semibold text-white transition-colors"
              >
                الباقة وفرص التوريد
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 pt-2 text-xs text-white/65">
              <span>تبدأ من $90</span>
              <span className="text-white/25">•</span>
              <span>عائد 14%–35%</span>
              <span className="text-white/25">•</span>
              <span>4 دول تشغيل عبر وكلائنا</span>
            </div>
          </motion.div>

          {/* موك أب iPhone الحقيقي PNG الشفاف مع Parallax هادئ */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ y: phoneParallaxY }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 flex justify-center"
          >
            <div className="relative w-full max-w-[330px] pt-2">
              <motion.div
                style={{ y: badgeRightY }}
                className="hidden sm:flex flex-col items-center gap-2 p-3.5 rounded-2xl bg-white text-[#0F1F38] shadow-[0_18px_40px_-10px_rgba(0,0,0,0.28)] absolute -right-24 lg:-right-28 top-24 z-20 w-[112px]"
              >
                <div className="w-10 h-10 rounded-full bg-[#F9F3E6] flex items-center justify-center text-[#9C7632]">
                  <SunMedium className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div className="text-[11px] font-bold text-center leading-tight">طاقة شمسية</div>
              </motion.div>

              <motion.div
                style={{ y: badgeLeftY }}
                className="hidden sm:flex flex-col items-center gap-2 p-3.5 rounded-2xl bg-white text-[#0F1F38] shadow-[0_18px_40px_-10px_rgba(0,0,0,0.28)] absolute -left-24 lg:-left-28 bottom-20 z-20 w-[114px]"
              >
                <div className="w-10 h-10 rounded-full bg-[#EDF5F2] flex items-center justify-center text-[#0F8A65]">
                  <MapPin className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div className="text-[11px] font-bold text-center leading-tight">توسّع إقليمي</div>
              </motion.div>

              <RealIphoneMockup>
                <div className="h-full w-full flex flex-col bg-white text-[#0F1F38]" dir="rtl">
                  <div className="bg-gradient-to-br from-[#0B1B3A] via-[#0F244D] to-[#13326B] text-white px-4 pt-3.5 pb-11">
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
                        <div className="text-[10px] text-white/70 mt-0.5">تابع مساهماتك ومشاريع التوريد</div>
                      </div>
                      <UserCircle2 className="w-7 h-7 text-white/90 shrink-0" strokeWidth={1.6} />
                    </div>
                  </div>

                  {/* بطاقة المحفظة الموحّدة المتداخلة */}
                  <div className="px-3 -mt-7">
                    <div className="rounded-2xl bg-gradient-to-l from-[#EEF3F9] to-white border border-[#E6E9EF] shadow-md p-3 space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-[#6B7280] font-semibold">
                        <span>رصيد المحفظة</span>
                        <ArrowLeft className="w-3 h-3 text-[#0F8A65]" strokeWidth={2} />
                      </div>
                      <div className="text-[16px] font-black text-[#0F1F38] tabular-nums" dir="ltr">
                        1,480.00 USDT
                      </div>
                    </div>
                  </div>

                  <div className="px-3 pt-3.5 pb-2 flex-1 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#0F1F38]">المشاريع المتاحة</span>
                      <span className="text-[9px] font-semibold text-[#0F8A65]">عرض الكل ←</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl border border-[#E6E9EF] overflow-hidden bg-white">
                        <div className="h-14 bg-gradient-to-br from-[#0F1F38] to-[#0F8A65] p-2 flex flex-col justify-between">
                          <span className="self-start px-1.5 py-0.5 rounded bg-white/90 text-[#0F1F38] text-[7px] font-bold">
                            شهري
                          </span>
                          <span className="text-[8px] text-white/90 font-semibold">أساسية</span>
                        </div>
                        <div className="p-2 space-y-0.5">
                          <div className="text-[9px] font-bold text-[#0F1F38] leading-tight">مشاريعنا الجارية</div>
                          <div className="text-[8px] text-[#6B7280]">من $90 • 14%–30%</div>
                        </div>
                      </div>

                      <div className="rounded-xl border border-[#E6E9EF] overflow-hidden bg-white">
                        <div className="h-14 bg-gradient-to-br from-[#0F1F38] to-[#C69C4E] p-2 flex flex-col justify-between">
                          <span className="self-start px-1.5 py-0.5 rounded bg-white/90 text-[#0F1F38] text-[7px] font-bold">
                            3 أشهر
                          </span>
                          <span className="text-[8px] text-white/90 font-semibold">اليمن</span>
                        </div>
                        <div className="p-2 space-y-0.5">
                          <div className="text-[9px] font-bold text-[#0F1F38] leading-tight">توريد ألواح</div>
                          <div className="text-[8px] text-[#6B7280]">من $250 • 32%</div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-1.5 border-t border-[#E6E9EF] space-y-1.5">
                      <div className="flex items-center justify-between text-[8.5px] px-0.5">
                        <span className="font-bold text-[#0F1F38]">الدفعات القادمة</span>
                        <span className="text-[#0F8A65] font-semibold">مجدولة</span>
                      </div>
                      <div className="p-2 rounded-xl bg-[#F7F8FA] border border-[#E6E9EF] flex items-center justify-between">
                        <div>
                          <div className="text-[8.5px] font-bold text-[#0F1F38]">قسط الباقة الأساسية (4/6)</div>
                          <div className="text-[7.5px] text-[#6B7280]">أصل + عائد</div>
                        </div>
                        <span className="text-[9px] font-bold text-[#0F8A65] tabular-nums" dir="ltr">$103</span>
                      </div>
                    </div>

                    {/* أيقونات الشريط السفلي المطابقة للتطبيق الحقيقي */}
                    <div className="mt-auto pt-1.5 px-0.5 pb-1">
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
          2. الخريطة الجغرافية التفاعلية (المقر + 4 دول + الوكلاء والمشاريع)
          ============================================ */}
      <section className="bg-white py-16 sm:py-20 border-b border-[#E6E9EF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[#0F8A65]">الانتشار والتوسّع</div>
              <h2 className="text-2xl sm:text-4xl font-bold text-[#0F1F38]">
                مقرّنا أبوظبي — وقنوات توريد مفتوحة نحو توسّع أوسع
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7280] max-w-2xl leading-7">
                انطلقنا عام 2025 من أبوظبي وفتحنا قنوات توريد وتركيب في سوريا واليمن وإثيوبيا والسودان، مع خطط توسعية قريبة ومستقبلية لتغطية أسواق إقليمية جديدة.
              </p>
            </div>
          </div>

          <SolarOperationsMap markets={db.markets} />
        </div>
      </section>

      {/* ============================================
          3. شريط شعارات كبرى شركات الطاقة الشمسية العالمية (نموذج بصري أحادي اللون)
          ============================================ */}
      <section className="bg-[#F7F8FA] border-b border-[#E6E9EF] py-9 sm:py-11 overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center space-y-1.5 mb-7">
          <div className="text-xs font-bold text-[#0F1F38]/80">منظومة التقنية والتصنيع العالمي في الطاقة الشمسية</div>
          <p className="text-[11px] text-[#9CA3AF]">
            شعارات نموذجية أحادية اللون لكبرى الشركات المصنّعة — قابلة للاستبدال بشركائنا المعتمدين لاحقاً
          </p>
        </div>

        <div className="nx-marquee-wrapper nx-marquee-mask w-full overflow-hidden" dir="ltr">
          <div className="nx-marquee-track items-center gap-12 sm:gap-16 text-[#6B7280]/75">
            {[...SOLAR_LEADER_LOGOS, ...SOLAR_LEADER_LOGOS].map((logo, idx) => (
              <div
                key={`${logo.id}-${idx}`}
                className="shrink-0 flex items-center justify-center px-2 transition-colors duration-200 hover:text-[#0F1F38] select-none"
                title={logo.label}
              >
                {logo.node}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================
          4. لماذا استهدفنا سوق الطاقة الشمسية؟ (أسلوب wbinvest)
          ============================================ */}
      <section id="features" className="bg-white py-16 sm:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="text-center space-y-2.5 max-w-2xl mx-auto">
            <div className="text-xs font-bold text-[#0F8A65]">لماذا الطاقة الشمسية؟</div>
            <h2 className="text-2xl sm:text-4xl font-bold text-[#0F1F38]">{landing.aboutTitle}</h2>
            <p className="text-xs sm:text-sm text-[#6B7280] leading-7">{landing.aboutBody}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                icon: <IconSunGrowth />,
                title: 'طلب حقيقي ومتصاعد يومياً',
                desc: 'احتياج فعلي ومستمر للطاقة المستقرة في المنازل والمزارع والمنشآت التجارية يدفع السوق للنمو المتسارع.',
              },
              {
                icon: <IconPanelDuotone />,
                title: 'توريد وتركيب عبر وكلاء محليين',
                desc: 'وجود ميداني فعلي لوكلائنا في سوريا واليمن وإثيوبيا والسودان يسرّع التسليم وتحصيل قيمة العقود.',
              },
              {
                icon: <IconContractShield />,
                title: 'محفظة موحّدة وعقد واضح',
                desc: 'سحب مباشر من كامل رصيد محفظتك بحد أدنى $100 مع اتفاقية إطارية موحّدة وتثبيت شروط كل مساهمة.',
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
                <div>{item.icon}</div>
                <h3 className="text-lg font-bold text-[#0F1F38] leading-snug">{item.title}</h3>
                <p className="text-xs sm:text-sm text-[#4B5563] leading-7 max-w-xs">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================
          5. الباقة الأساسية + فرص التوريد القصيرة (مع عرض النسب!)
          ============================================ */}
      {landing.showOpportunities && (
        <section id="packages" className="bg-[#F7F8FA] border-y border-[#E6E9EF] py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-[#C69C4E]">هيكلة المساهمة</div>
                <h2 className="text-2xl sm:text-4xl font-bold text-[#0F1F38]">باقة أساسية واحدة وفرص توريد قصيرة</h2>
                <p className="text-xs sm:text-sm text-[#6B7280] max-w-2xl leading-7">
                  اختر بين الاستثمار الشهري المتدرّج في مشاريعنا الجارية، أو صفقات التوريد السريعة التي تعيد رأس المال والأرباح دفعة واحدة.
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => setRoute('public_opportunities')}>
                عرض كل التفاصيل
              </Button>
            </div>

            {/* الباقة الأساسية الواحدة */}
            {basicOpp && (
              <div className="rounded-[26px] bg-white border border-[#E6E9EF] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-2 max-w-2xl">
                    <div className="inline-flex items-center gap-2 text-xs font-bold text-[#0F8A65]">
                      <SunMedium className="w-4 h-4" strokeWidth={1.75} />
                      الباقة الأساسية — توزيع شهري (أصل + فائدة)
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-[#0F1F38]">{basicOpp.title}</h3>
                    <p className="text-xs sm:text-sm text-[#6B7280] leading-7">{basicOpp.shortTeaser}</p>
                  </div>
                  <div className="flex flex-col sm:items-end gap-2 shrink-0">
                    <div className="text-xs text-[#6B7280]">العائد التقريبي المتدرج</div>
                    <div className="text-3xl font-black text-[#0F8A65] tabular-nums" dir="ltr">14% — 30%</div>
                    <div className="text-[11px] text-[#6B7280]">خلال 5 إلى 6 أشهر • تبدأ من $90</div>
                  </div>
                </div>

                {/* جدول الشرائح التفاعلي (الضغط يضبط الحاسبة فوراً) */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  {SOLAR_BASIC_TIERS.map((tier) => {
                    const selected = simMode === 'basic' && matchedTier.minAmount === tier.minAmount;
                    return (
                      <motion.button
                        key={tier.minAmount}
                        type="button"
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => {
                          setSimMode('basic');
                          setSimAmount(tier.minAmount);
                          document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className={cn(
                          'rounded-2xl border p-3.5 text-center space-y-1 transition-all',
                          selected
                            ? 'bg-[#0F1F38] text-white border-[#0F1F38] shadow-md'
                            : 'bg-[#F7F8FA] text-[#0F1F38] border-[#E6E9EF] hover:border-[#0F8A65]'
                        )}
                      >
                        <div className={cn('text-[11px] font-semibold tabular-nums', selected ? 'text-white/70' : 'text-[#6B7280]')} dir="ltr">
                          {tier.maxAmount === null
                            ? `$${tier.minAmount}+`
                            : tier.minAmount === tier.maxAmount
                            ? `$${tier.minAmount}`
                            : `$${tier.minAmount}–$${tier.maxAmount}`}
                        </div>
                        <div className="text-xl font-black tabular-nums" dir="ltr">
                          {tier.returnPercent}%
                        </div>
                        <div className={cn('text-[10px] font-semibold', selected ? 'text-[#34D399]' : 'text-[#0F8A65]')}>
                          {tier.durationMonths} أشهر
                        </div>
                      </motion.button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E6E9EF] text-xs text-[#6B7280]">
                  <span>اضغط على أي شريحة لضبط الحاسبة مباشرة • مثال: مساهمة $100 بعائد 15% لمدة 5 أشهر تُعيد لك $23 شهرياً.</span>
                  <Button variant="primary" size="sm" icon={ArrowLeft} onClick={() => setRoute('auth')}>
                    سجّل للمساهمة
                  </Button>
                </div>
              </div>
            )}

            {/* فرص التوريد القصيرة الأربع مع حركة Hover راقية */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {supplyOpps.map((opp, idx) => (
                <motion.div
                  key={opp.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -4 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  className="rounded-[24px] bg-gradient-to-br from-[#0F1F38] to-[#152A4A] text-white p-6 flex flex-col justify-between gap-5 border border-white/10 hover:border-[#C69C4E]/55 shadow-[0_14px_34px_-16px_rgba(15,31,56,0.45)] transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#E8C984]">
                        <TrendingUp className="w-3.5 h-3.5" strokeWidth={1.75} />
                        فرصة توريد قصيرة • دفعة واحدة
                      </span>
                      <span className="text-[11px] text-white/65">{opp.country}</span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold">{opp.title}</h3>
                    <p className="text-xs sm:text-sm text-white/75 leading-7">{opp.shortTeaser}</p>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/12">
                      <div>
                        <div className="text-[10px] text-white/60">الحد الأدنى</div>
                        <div className="text-sm font-black tabular-nums mt-0.5" dir="ltr">
                          ${opp.minAmount}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-[10px] text-white/60">العائد</div>
                        <div className="text-base font-black text-[#E8C984] tabular-nums mt-0.5" dir="ltr">
                          {opp.expectedReturnPercent}%
                        </div>
                      </div>
                      <div className="text-left">
                        <div className="text-[10px] text-white/60">المدة</div>
                        <div className="text-sm font-bold mt-0.5">
                          {opp.durationMonths === 2 ? 'شهران' : `${opp.durationMonths} أشهر`}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setRoute('auth')}
                      className="w-full h-11 rounded-xl bg-white/10 hover:bg-white/18 px-4 flex items-center justify-between text-xs font-bold text-white transition-colors"
                    >
                      <span>سجّل الدخول لحجز هذه الفرصة</span>
                      <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============================================
          6. حاسبة العوائد والأقساط التفاعلية
          ============================================ */}
      <section id="calculator" className="bg-white py-16 sm:py-20 border-b border-[#E6E9EF]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center space-y-2">
            <div className="text-xs font-bold text-[#0F8A65]">حاسبة استرشادية</div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1F38]">احسب عائد مساهمتك قبل التسجيل</h2>
          </div>

          <div className="rounded-[26px] bg-[#F7F8FA] border border-[#E6E9EF] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex p-1 rounded-full bg-white border border-[#E6E9EF]">
                <button
                  type="button"
                  onClick={() => {
                    setSimMode('basic');
                    setSimAmount(Math.max(90, simAmount));
                  }}
                  className={cn(
                    'px-4 py-1.5 rounded-full text-xs font-bold transition-colors',
                    simMode === 'basic' ? 'bg-[#0F1F38] text-white' : 'text-[#6B7280]'
                  )}
                >
                  الباقة الأساسية (شهري)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSimMode('supply');
                    if (simAmount < 250) setSimAmount(250);
                  }}
                  className={cn(
                    'px-4 py-1.5 rounded-full text-xs font-bold transition-colors',
                    simMode === 'supply' ? 'bg-[#0F1F38] text-white' : 'text-[#6B7280]'
                  )}
                >
                  فرصة توريد (دفعة واحدة)
                </button>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-[#0F1F38] tabular-nums" dir="ltr">
                ${new Intl.NumberFormat('en-US').format(simAmount)}
              </div>
            </div>

            <input
              type="range"
              min={simMode === 'basic' ? 90 : 250}
              max={simMode === 'basic' ? 1500 : 5000}
              step={simMode === 'basic' ? 10 : 50}
              value={simAmount}
              onChange={(e) => setSimAmount(Number(e.target.value))}
              className="w-full accent-[#0F8A65] cursor-pointer"
              aria-label="مبلغ المساهمة"
            />

            {simMode === 'supply' && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[#6B7280]">نسبة فرصة التوريد:</span>
                {[30, 32, 33, 35].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setSimSupplyPct(pct)}
                    className={cn(
                      'px-3 py-1 rounded-full font-bold tabular-nums border transition-colors',
                      simSupplyPct === pct
                        ? 'bg-[#C69C4E] text-[#0F1F38] border-[#C69C4E]'
                        : 'bg-white text-[#4B5563] border-[#E6E9EF]'
                    )}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-2xl bg-white border border-[#E6E9EF] p-4">
                <div className="text-[11px] text-[#6B7280]">النسبة التقريبية</div>
                <div className="text-xl font-black text-[#0F8A65] tabular-nums mt-1" dir="ltr">{activePct}%</div>
              </div>
              <div className="rounded-2xl bg-white border border-[#E6E9EF] p-4">
                <div className="text-[11px] text-[#6B7280]">صافي الفائدة</div>
                <div className="text-xl font-black text-[#0F1F38] tabular-nums mt-1" dir="ltr">${simProfit}</div>
              </div>
              <div className="rounded-2xl bg-white border border-[#E6E9EF] p-4">
                <div className="text-[11px] text-[#6B7280]">الإجمالي المسترد</div>
                <div className="text-xl font-black text-[#0F1F38] tabular-nums mt-1" dir="ltr">${simTotal}</div>
              </div>
              <div className="rounded-2xl bg-[#0F1F38] text-white p-4">
                <div className="text-[11px] text-white/70">
                  {simMode === 'basic' ? `شهرياً (${activeMonths} أشهر)` : 'دفعة واحدة (2–3 أشهر)'}
                </div>
                <div className="text-xl font-black text-[#34D399] tabular-nums mt-1" dir="ltr">${simMonthly}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================
          6.5. خارطة التوسع المستقبلية (2025 → 2027+)
          ============================================ */}
      <section className="bg-[#F7F8FA] border-b border-[#E6E9EF] py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[#0F8A65]">الرؤية والمسار</div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1F38]">خططنا التوسعية على المدى القريب والمستقبل</h2>
            </div>
            <span className="text-xs text-[#6B7280]">نمو تدريجي مبني على طلب فعلي في السوق</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-[#E6E9EF] pt-8">
            {[
              {
                year: '2025',
                status: 'مكتملة',
                title: 'التأسيس وبناء القنوات الأولى',
                desc: 'انطلاق نيكسورا من أبوظبي، تجهيز نموذج التعاقد الموحّد، وفتح قنوات تواصل وتوريد أولية في الدول الأربع.',
                dot: 'bg-[#0F8A65]',
              },
              {
                year: '2026',
                status: 'المرحلة الحالية',
                title: 'التوسّع في القنوات الأربع',
                desc: 'فتح المنصة أمام المساهمين لتكبير حجم شحنات التوريد والتركيب في سوريا واليمن وإثيوبيا والسودان.',
                dot: 'bg-[#C69C4E]',
              },
              {
                year: '2027+',
                status: 'خطط مستقبلية',
                title: 'أسواق ومشاريع أكبر',
                desc: 'التوسع نحو أسواق إقليمية جديدة وإبرام عقود توريد تجارية وصناعية أكبر مع توسيع شبكة الوكلاء.',
                dot: 'bg-[#0F1F38]',
              },
            ].map((phase, idx) => (
              <motion.div
                key={phase.year}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                className="space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className={cn('w-2.5 h-2.5 rounded-full', phase.dot)} />
                    <span className="text-xl font-black text-[#0F1F38] tabular-nums">{phase.year}</span>
                  </div>
                  <span className="text-[11px] font-semibold text-[#6B7280]">{phase.status}</span>
                </div>
                <h3 className="text-base font-bold text-[#0F1F38]">{phase.title}</h3>
                <p className="text-xs sm:text-sm text-[#6B7280] leading-7">{phase.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================
          7. كيف تبدأ معنا (خلفية كحلية داكنة + خطوات 01–05 + موك أب التوثيق الفارغ)
          ============================================ */}
      {landing.showSteps && (
        <section className="bg-gradient-to-b from-[#091426] to-[#132544] text-white py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-12 items-center">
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
                  <div className="grid grid-cols-3 gap-1.5 mb-4">
                    <div className="h-1.5 rounded-full bg-[#0F8A65]" />
                    <div className="h-1.5 rounded-full bg-[#E6E9EF]" />
                    <div className="h-1.5 rounded-full bg-[#E6E9EF]" />
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-bold text-[#0F1F38] mb-3">
                    <span className="w-4.5 h-4.5 rounded-full bg-[#0F8A65] text-white text-[9px] flex items-center justify-center">1</span>
                    البيانات الشخصية
                  </div>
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
          8. الحوكمة + الأسئلة الشائعة + التواصل
          ============================================ */}
      <section className="bg-white py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <div className="rounded-[26px] bg-[#EDF5F2]/85 p-8 sm:p-12 space-y-5 flex flex-col items-center">
            <p className="text-sm sm:text-base text-[#1F2937] leading-8 max-w-xl font-medium">
              مقرّنا الرئيسي في أبوظبي، ونعمل بعقود توريد وتركيب واضحة عبر وكلائنا المعتمدين في سوريا واليمن وإثيوبيا والسودان مع تثبيت شروط كل مساهمة لحظة اعتمادها.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-6">
              <NexoraLogo />
              <div className="h-6 w-px bg-[#CBD5E1] hidden sm:block" />
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F8A65]">
                <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
                أبوظبي • انطلقنا عام 2025
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="bg-white border-t border-[#E6E9EF] py-16 sm:py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center space-y-2">
            <div className="text-xs font-bold text-[#0F8A65]">الأسئلة الشائعة</div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1F38]">إجابات واضحة على أهم التساؤلات</h2>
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

      {landing.showContact && (
        <section id="contact" className="bg-[#F7F8FA] border-t border-[#E6E9EF] py-16 sm:py-20">
          <div className="max-w-xl mx-auto px-4 sm:px-6 space-y-6">
            <div className="text-center space-y-2">
              <div className="text-xs font-bold text-[#0F8A65]">تواصل معنا</div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1F38]">فريق نيكسورا في خدمتك</h2>
              <p className="text-xs sm:text-sm text-[#6B7280]">أبوظبي — أرسل استفسارك أو تواصل معنا مباشرة عبر واتساب أو تيليجرام.</p>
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
                className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-white border border-[#E6E9EF] hover:border-[#0F8A65] text-xs font-semibold text-[#0F1F38]"
              >
                <MessageCircle className="w-4 h-4 text-[#0F8A65]" strokeWidth={1.75} />
                واتساب مباشر
              </a>
              <a
                href={landing.telegramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-white border border-[#E6E9EF] hover:border-[#0F1F38] text-xs font-semibold text-[#0F1F38]"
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
