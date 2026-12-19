import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Compass,
  FileCheck2,
  Headphones,
  LayoutDashboard,
  Layers,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Settings,
  ShieldCheck,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useNexora, type AppRoute } from '../../context/NexoraContext';
import type { AdminModuleKey } from '../../types/nexora';
import { cn } from '../../utils/format';
import { Badge, Button, NexoraLogo } from '../ui/Primitives';

// ============================================
// غلاف الواجهة العامة (كبسولة عائمة زجاجية مثل Vennre)
// ============================================
export const PublicShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { route, setRoute, session } = useNexora();
  const [menuOpen, setMenuOpen] = useState(false);
  const isLanding = route === 'landing';

  const scrollToSection = (id: string) => {
    setMenuOpen(false);
    if (!isLanding) {
      setRoute('landing');
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 120);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#F7F8FA] overflow-x-clip">
      {/* الهيدر العائم الزجاجي — الشعار + الثلاث خطوط بتأثير Glass على الجوال */}
      <div className="fixed top-3 sm:top-4 right-0 left-0 z-40 px-3 sm:px-6 pointer-events-none no-print">
        <div className="max-w-5xl mx-auto pointer-events-auto">
          <header className="liquid-glass-dock rounded-full h-14 sm:h-[60px] px-4 sm:px-5 flex items-center justify-between gap-3">
            <button type="button" onClick={() => setRoute('landing')} className="shrink-0">
              <div className="flex items-center gap-2.5 select-none">
                <div className="w-8 h-8 rounded-xl bg-[#0F1F38] text-white flex items-center justify-center shrink-0 shadow-xs">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M5 19V5L13.5 19V5M13.5 12L19 5M13.5 12L19 19"
                      stroke="currentColor"
                      strokeWidth="2.15"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div className="leading-none">
                  <div className="text-[15px] font-bold text-[#0F1F38] tracking-tight">نيكسورا</div>
                  <div className="text-[9.5px] font-medium text-[#6B7280] mt-0.5 hidden sm:block">Nexora</div>
                </div>
              </div>
            </button>

            <nav className="hidden md:flex items-center gap-1">
              <button
                type="button"
                onClick={() => setRoute('landing')}
                className={cn(
                  'px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition-colors',
                  route === 'landing' ? 'bg-white/80 text-[#0F1F38] shadow-xs' : 'text-[#4B5563] hover:text-[#0F1F38]'
                )}
              >
                الرئيسية
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('features')}
                className="px-3.5 py-1.5 rounded-full text-[13px] font-semibold text-[#4B5563] hover:text-[#0F1F38] transition-colors"
              >
                المزايا
              </button>
              <button
                type="button"
                onClick={() => setRoute('public_opportunities')}
                className={cn(
                  'px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition-colors',
                  route === 'public_opportunities' ? 'bg-white/80 text-[#0F1F38] shadow-xs' : 'text-[#4B5563] hover:text-[#0F1F38]'
                )}
              >
                الباقات
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('faq')}
                className="px-3.5 py-1.5 rounded-full text-[13px] font-semibold text-[#4B5563] hover:text-[#0F1F38] transition-colors"
              >
                الأسئلة الشائعة
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('contact')}
                className="px-3.5 py-1.5 rounded-full text-[13px] font-semibold text-[#4B5563] hover:text-[#0F1F38] transition-colors"
              >
                تواصل معنا
              </button>
            </nav>

            <div className="hidden md:flex items-center">
              {session.userType === 'shareholder' ? (
                <Button size="sm" className="rounded-full px-4" onClick={() => setRoute('portal_overview')}>
                  بوابة المساهم
                </Button>
              ) : session.userType === 'admin' ? (
                <Button size="sm" className="rounded-full px-4" onClick={() => setRoute('admin_overview')}>
                  لوحة الإدارة
                </Button>
              ) : (
                <Button size="sm" variant="accent" className="rounded-full px-5" onClick={() => setRoute('auth')}>
                  تسجيل الدخول
                </Button>
              )}
            </div>

            {/* أيقونة الثلاث خطوط بتأثير Glass على الجوال */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => setMenuOpen((v) => !v)}
              className="md:hidden w-9 h-9 rounded-full bg-white/75 border border-white/90 shadow-xs flex items-center justify-center text-[#0F1F38]"
              aria-label="القائمة"
            >
              {menuOpen ? <X className="w-4 h-4" strokeWidth={2} /> : <Menu className="w-4 h-4" strokeWidth={2} />}
            </motion.button>
          </header>

          {/* القائمة المنسدلة الزجاجية للجوال */}
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="md:hidden mt-2.5 liquid-glass-popover rounded-[24px] p-2.5 space-y-1"
              >
                <button
                  type="button"
                  onClick={() => { setRoute('landing'); setMenuOpen(false); }}
                  className="w-full text-right px-4 py-2.5 rounded-2xl text-sm font-semibold text-[#0F1F38] hover:bg-white/70 transition-colors"
                >
                  الرئيسية
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('features')}
                  className="w-full text-right px-4 py-2.5 rounded-2xl text-sm font-semibold text-[#0F1F38] hover:bg-white/70 transition-colors"
                >
                  المزايا
                </button>
                <button
                  type="button"
                  onClick={() => { setRoute('public_opportunities'); setMenuOpen(false); }}
                  className="w-full text-right px-4 py-2.5 rounded-2xl text-sm font-semibold text-[#0F1F38] hover:bg-white/70 transition-colors"
                >
                  الباقات والفرص
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('faq')}
                  className="w-full text-right px-4 py-2.5 rounded-2xl text-sm font-semibold text-[#0F1F38] hover:bg-white/70 transition-colors"
                >
                  الأسئلة الشائعة
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('contact')}
                  className="w-full text-right px-4 py-2.5 rounded-2xl text-sm font-semibold text-[#0F1F38] hover:bg-white/70 transition-colors"
                >
                  تواصل معنا
                </button>
                <div className="pt-2 mt-1 border-t border-[#0F1F38]/10">
                  <Button
                    fullWidth
                    variant="accent"
                    className="rounded-full"
                    onClick={() => {
                      setMenuOpen(false);
                      setRoute(
                        session.userType === 'shareholder'
                          ? 'portal_overview'
                          : session.userType === 'admin'
                          ? 'admin_overview'
                          : 'auth'
                      );
                    }}
                  >
                    {session.userType === 'shareholder'
                      ? 'بوابة المساهم'
                      : session.userType === 'admin'
                      ? 'لوحة الإدارة'
                      : 'تسجيل الدخول'}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <main className={cn('flex-1', !isLanding && 'pt-20 sm:pt-24')}>{children}</main>

      {/* الفوتر المؤسسي الكحلي العميق مع اسم «نيكسورا» العملاق الخافت (Vennre + WB) */}
      <footer className="bg-[#081120] text-white pt-14 sm:pt-16 pb-8 px-4 sm:px-6 overflow-hidden no-print">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-3">
              <NexoraLogo dark />
              <p className="text-xs text-white/60 leading-6 max-w-xs">
                شركة نيكسورا للطاقة الشمسية — مقرّنا أبوظبي منذ 2025، ننفّذ مشاريع توريد وتركيب عبر وكلائنا المعتمدين في سوريا واليمن وإثيوبيا والسودان.
              </p>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-bold text-[#C69C4E]">المنصة</div>
              <ul className="space-y-2 text-xs text-white/70">
                <li>
                  <button type="button" onClick={() => setRoute('landing')} className="hover:text-white transition-colors">
                    الصفحة الرئيسية
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setRoute('public_opportunities')} className="hover:text-white transition-colors">
                    الباقات والفرص
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => scrollToSection('faq')} className="hover:text-white transition-colors">
                    الأسئلة الشائعة
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setRoute('auth')} className="hover:text-white transition-colors">
                    تسجيل الدخول
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-bold text-[#C69C4E]">التواصل</div>
              <ul className="space-y-2 text-xs text-white/70">
                <li>علاقات المساهمين</li>
                <li dir="ltr" className="text-right">relations@nexora.example</li>
                <li>أبوظبي — الإمارات العربية المتحدة</li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-bold text-[#C69C4E]">سياسة الشفافية</div>
              <p className="text-xs text-white/55 leading-6">
                تخضع جميع المساهمات للاتفاقية الإطارية الموحّدة. الاستثمار في الأسواق المالية والأصول الرقمية ينطوي على مخاطر يجب تقييمها قبل المساهمة.
              </p>
            </div>
          </div>

          {/* العلامة العملاقة الخافتة بأسلوب Vennre */}
          <div className="select-none pointer-events-none text-center pt-2">
            <div className="text-[clamp(4.2rem,17vw,12rem)] font-black leading-[0.85] tracking-tight bg-gradient-to-b from-white/18 to-white/[0.02] bg-clip-text text-transparent">
              نيكسورا
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-white/45">
            <div>جميع الحقوق محفوظة لشركة نيكسورا للاستثمارات © 2026</div>
            <div>نسخة معاينة تفاعلية ببيانات تجريبية</div>
          </div>
        </div>
      </footer>
    </div>
  );
};

// ============================================
// جزيرة التنقل العائمة بتأثير iOS 26 Liquid Glass
// ============================================
interface NavEntry {
  route: AppRoute;
  label: string;
  shortLabel?: string;
  icon: LucideIcon;
  badge?: number;
}

const LiquidGlassDock: React.FC<{
  items: NavEntry[];
  moreItems: NavEntry[];
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onLogout: () => void;
  layoutId: string;
  accentColor?: 'emerald' | 'navy';
}> = ({
  items,
  moreItems,
  activeRoute,
  onNavigate,
  onLogout,
  layoutId,
  accentColor = 'emerald',
}) => {
  const [moreOpen, setMoreOpen] = useState(false);

  const isMoreActive = moreItems.some(
    (m) => m.route === activeRoute || (activeRoute === 'admin_opportunity_subscribers' && m.route === 'admin_opportunities')
  );

  const activeText = accentColor === 'emerald' ? 'text-[#0F8A65]' : 'text-[#0F1F38]';

  return (
    <div className="lg:hidden fixed bottom-0 right-0 left-0 z-40 px-3.5 pb-3 pt-2 pointer-events-none no-print pb-safe">
      {/* خلفية إغلاق ناعمة عند فتح قائمة المزيد */}
      <AnimatePresence>
        {moreOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setMoreOpen(false)}
            className="fixed inset-0 bg-[#0F1F38]/18 backdrop-blur-[2px] pointer-events-auto"
          />
        )}
      </AnimatePresence>

      <div className="relative max-w-[430px] mx-auto pointer-events-auto">
        {/* القائمة المنبثقة الزجاجية لزر "المزيد" */}
        <AnimatePresence>
          {moreOpen && (
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              style={{ transformOrigin: 'bottom left' }}
              className="liquid-glass-popover rounded-[26px] p-2 mb-3 absolute bottom-full left-0 right-0"
            >
              <div className="grid grid-cols-1 gap-1">
                {moreItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeRoute === item.route;
                  return (
                    <button
                      key={item.route}
                      type="button"
                      onClick={() => {
                        onNavigate(item.route);
                        setMoreOpen(false);
                      }}
                      className={cn(
                        'w-full flex items-center justify-between gap-3 px-4 py-3 rounded-[18px] text-[13px] font-semibold transition-colors',
                        active
                          ? 'bg-white/90 text-[#0F1F38] shadow-xs'
                          : 'text-[#1F2937] hover:bg-white/60'
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className={cn('w-4 h-4', active ? activeText : 'text-[#4B5563]')} strokeWidth={1.75} />
                        {item.label}
                      </span>
                      {item.badge ? (
                        <span className="min-w-5 h-5 px-1.5 rounded-full bg-[#0F1F38] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                          {item.badge}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
                <div className="my-1 border-t border-[#0F1F38]/8" />
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-[18px] text-[13px] font-semibold text-[#B42318] hover:bg-[#FEF3F2]/70 transition-colors"
                >
                  <LogOut className="w-4 h-4" strokeWidth={1.75} />
                  تسجيل الخروج
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* الجزيرة العائمة نفسها — iOS 26 Liquid Glass */}
        <nav className="liquid-glass-dock rounded-full p-1.5 flex items-center justify-between gap-0.5">
          {items.map((item) => {
            const Icon = item.icon;
            const active =
              !moreOpen &&
              (activeRoute === item.route ||
                (activeRoute === 'admin_opportunity_subscribers' && item.route === 'admin_opportunities'));
            return (
              <motion.button
                key={item.route}
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => {
                  setMoreOpen(false);
                  onNavigate(item.route);
                }}
                className={cn(
                  'relative flex-1 min-w-0 h-[52px] rounded-full flex flex-col items-center justify-center gap-0.5 transition-colors',
                  active ? activeText : 'text-[#4B5563]'
                )}
              >
                {active && (
                  <motion.span
                    layoutId={layoutId}
                    transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                    className="liquid-glass-lens absolute inset-0 rounded-full"
                  />
                )}
                <span className="relative z-10 flex items-center justify-center">
                  <Icon className="w-[19px] h-[19px]" strokeWidth={active ? 2 : 1.65} />
                  {item.badge ? (
                    <span className="absolute -top-1 -left-2 min-w-4 h-4 px-1 rounded-full bg-[#C69C4E] text-[#0F1F38] text-[9px] font-bold flex items-center justify-center tabular-nums">
                      {item.badge}
                    </span>
                  ) : null}
                </span>
                <span className={cn('relative z-10 text-[10px] truncate max-w-full px-1', active ? 'font-bold' : 'font-medium')}>
                  {item.shortLabel ?? item.label}
                </span>
              </motion.button>
            );
          })}

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setMoreOpen((v) => !v)}
            className={cn(
              'relative flex-1 min-w-0 h-[52px] rounded-full flex flex-col items-center justify-center gap-0.5 transition-colors',
              moreOpen || isMoreActive ? activeText : 'text-[#4B5563]'
            )}
          >
            {(moreOpen || isMoreActive) && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                className="liquid-glass-lens absolute inset-0 rounded-full"
              />
            )}
            <MoreHorizontal
              className={cn('relative z-10 w-[19px] h-[19px] transition-transform', moreOpen && 'rotate-90')}
              strokeWidth={moreOpen || isMoreActive ? 2 : 1.65}
            />
            <span className={cn('relative z-10 text-[10px]', moreOpen || isMoreActive ? 'font-bold' : 'font-medium')}>
              المزيد
            </span>
          </motion.button>
        </nav>
      </div>
    </div>
  );
};

// ============================================
// غلاف بوابة المساهم (شريط واحد للجوال — الوارد فوق فقط)
// ============================================
export const PortalShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { route, setRoute, currentShareholder, unreadInboxCount, logoutToGuest } = useNexora();

  const navItems: NavEntry[] = [
    { route: 'portal_overview', label: 'النظرة العامة', shortLabel: 'الرئيسية', icon: LayoutDashboard },
    { route: 'portal_wallet', label: 'المحفظة', shortLabel: 'المحفظة', icon: Wallet },
    { route: 'portal_opportunities', label: 'الباقات والفرص', shortLabel: 'الفرص', icon: Compass },
    { route: 'portal_subscriptions', label: 'مساهماتي وحجوزاتي', shortLabel: 'مساهماتي', icon: Briefcase },
    { route: 'portal_kyc', label: 'التوثيق والعقد العام', shortLabel: 'التوثيق', icon: FileCheck2 },
    { route: 'portal_inbox', label: 'البريد الوارد', shortLabel: 'الوارد', icon: Mail, badge: unreadInboxCount },
    { route: 'portal_support', label: 'الدعم الفني', shortLabel: 'الدعم', icon: Headphones },
  ];

  // على الجوال: 4 رئيسية + المزيد (بدون تكرار البريد الوارد لأنه في الأعلى فقط)
  const mobilePrimary = [navItems[0], navItems[1], navItems[2], navItems[3]];
  const mobileMore = [navItems[4], navItems[6]];

  const statusMeta =
    currentShareholder?.status === 'active'
      ? { label: 'مفعّل', tone: 'success' as const, icon: CheckCircle2 }
      : currentShareholder?.status === 'suspended'
      ? { label: 'غير مفعّل', tone: 'danger' as const, icon: AlertTriangle }
      : { label: 'قيد المراجعة', tone: 'warning' as const, icon: Clock };

  return (
    <div className="min-h-dvh flex bg-[#F7F8FA]">
      {/* قائمة جانبية نظيفة لسطح المكتب */}
      <aside className="hidden lg:flex flex-col w-[256px] shrink-0 bg-white border-l border-[#E6E9EF] sticky top-0 h-dvh no-print">
        <div className="px-5 py-5 border-b border-[#E6E9EF]">
          <button type="button" onClick={() => setRoute('landing')}>
            <NexoraLogo />
          </button>
        </div>

        {currentShareholder && (
          <div className="px-5 py-4 border-b border-[#E6E9EF] space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-bold text-[#0F1F38] truncate">{currentShareholder.fullName}</span>
              <span className={cn('w-2 h-2 rounded-full shrink-0', currentShareholder.status === 'active' ? 'bg-[#0F8A65]' : currentShareholder.status === 'suspended' ? 'bg-[#B42318]' : 'bg-[#D97706]')} />
            </div>
            <div className="text-[11px] text-[#6B7280] truncate" dir="ltr">{currentShareholder.email}</div>
          </div>
        )}

        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = route === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => setRoute(item.route)}
                className={cn(
                  'relative w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-[13px] transition-colors',
                  active ? 'text-[#0F1F38] font-bold' : 'text-[#4B5563] hover:bg-[#F7F8FA] hover:text-[#111827] font-medium'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="portal-sidebar-active"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-[#F2F4F7]"
                  />
                )}
                <span className="relative z-10 flex items-center gap-2.5">
                  <Icon className={cn('w-4 h-4 shrink-0', active ? 'text-[#0F8A65]' : 'text-[#6B7280]')} strokeWidth={1.75} />
                  {item.label}
                </span>
                {item.badge ? (
                  <span className="relative z-10 min-w-5 h-5 px-1.5 rounded-full bg-[#0F1F38] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#E6E9EF]">
          <button
            type="button"
            onClick={logoutToGuest}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-medium text-[#6B7280] hover:bg-[#FEF3F2] hover:text-[#B42318] transition-colors"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.75} />
            تسجيل الخروج
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        {/* شريط علوي نظيف: في الجوال شعار نيكسورا + البريد الوارد فقط */}
        <header className="sticky top-0 z-30 h-14 sm:h-16 bg-white/85 backdrop-blur-xl border-b border-[#E6E9EF] px-4 sm:px-6 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="lg:hidden">
              <NexoraLogo compact />
            </div>
            <div className="hidden lg:block text-sm font-bold text-[#0F1F38]">
              {navItems.find((i) => i.route === route)?.label ?? 'بوابة المساهم'}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setRoute('portal_inbox')}
              className={cn(
                'relative h-9 px-2.5 rounded-full flex items-center gap-1.5 text-xs font-semibold transition-colors',
                route === 'portal_inbox'
                  ? 'bg-[#0F1F38] text-white'
                  : 'bg-[#F2F4F7] hover:bg-[#E6E9EF] text-[#0F1F38]'
              )}
              aria-label="البريد الوارد"
            >
              <Mail className="w-4 h-4" strokeWidth={1.75} />
              <span className="hidden sm:inline">الوارد</span>
              {unreadInboxCount > 0 && (
                <span className="min-w-4 h-4 px-1 rounded-full bg-[#0F8A65] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                  {unreadInboxCount}
                </span>
              )}
            </button>
            <div className="hidden sm:flex">
              <Badge tone={statusMeta.tone} icon={statusMeta.icon}>
                {statusMeta.label}
              </Badge>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-7 pb-28 lg:pb-10 max-w-6xl w-full mx-auto">
          {children}
        </main>

        <LiquidGlassDock
          items={mobilePrimary}
          moreItems={mobileMore}
          activeRoute={route}
          onNavigate={setRoute}
          onLogout={logoutToGuest}
          layoutId="portal-liquid-lens"
          accentColor="emerald"
        />
      </div>
    </div>
  );
};

// ============================================
// غلاف لوحة الإدارة (مجموعات هادئة + جزيرة عائمة للجوال)
// ============================================
interface AdminNavEntry extends NavEntry {
  moduleKey: AdminModuleKey;
  group: 'monitor' | 'finance' | 'relations' | 'system';
}

const ADMIN_GROUPS: { key: AdminNavEntry['group']; title: string }[] = [
  { key: 'monitor', title: 'المتابعة' },
  { key: 'finance', title: 'العمليات المالية' },
  { key: 'relations', title: 'العلاقات والباقات' },
  { key: 'system', title: 'الإدارة والنظام' },
];

export const AdminShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { db, route, setRoute, currentStaff, currentRole, hasPermission, logoutToGuest } = useNexora();

  const pendingDeposits = db.depositRequests.filter((d) => d.status === 'pending').length;
  const pendingWithdrawals = db.withdrawalRequests.filter((w) => w.status === 'pending').length;
  const pendingBookings = db.subscriptions.filter((s) => s.status === 'pending_review').length;
  const pendingKyc = db.shareholders.filter((s) => s.status === 'pending_review').length;
  const openTickets = db.tickets.filter((t) => t.status !== 'closed').length;

  const allNavItems: AdminNavEntry[] = [
    { route: 'admin_overview', moduleKey: 'overview', group: 'monitor', label: 'النظرة العامة', shortLabel: 'الرئيسية', icon: LayoutDashboard },
    { route: 'admin_treasury', moduleKey: 'treasury', group: 'finance', label: 'الإيداعات والسحوبات', shortLabel: 'المالية', icon: ArrowLeftRight, badge: pendingDeposits + pendingWithdrawals },
    { route: 'admin_bookings', moduleKey: 'bookings', group: 'finance', label: 'طلبات الحجز', shortLabel: 'الحجوزات', icon: ClipboardCheck, badge: pendingBookings },
    { route: 'admin_shareholders', moduleKey: 'shareholders', group: 'relations', label: 'المساهمون والتوثيق', shortLabel: 'المساهمون', icon: Users, badge: pendingKyc },
    { route: 'admin_opportunities', moduleKey: 'opportunities', group: 'relations', label: 'الباقات والفرص', shortLabel: 'الباقات', icon: Layers },
    { route: 'admin_messages', moduleKey: 'messages', group: 'relations', label: 'الرسائل والتذاكر', shortLabel: 'الرسائل', icon: MessageSquare, badge: openTickets },
    { route: 'admin_team', moduleKey: 'team', group: 'system', label: 'الفريق والصلاحيات', shortLabel: 'الصلاحيات', icon: ShieldCheck },
    { route: 'admin_settings', moduleKey: 'settings', group: 'system', label: 'الإعدادات والتقارير', shortLabel: 'الإعدادات', icon: Settings },
  ];

  const allowedNavItems = allNavItems.filter((item) => hasPermission(item.moduleKey, 'view'));
  const mobilePrimary = allowedNavItems.slice(0, 4);
  const mobileMore = allowedNavItems.slice(4);

  return (
    <div className="min-h-dvh flex bg-[#F7F8FA]">
      {/* شريط جانبي مؤسسي هادئ لسطح المكتب */}
      <aside className="hidden lg:flex flex-col w-[256px] shrink-0 bg-white border-l border-[#E6E9EF] sticky top-0 h-dvh no-print">
        <div className="px-5 py-5 border-b border-[#E6E9EF]">
          <button type="button" onClick={() => setRoute('admin_overview')}>
            <NexoraLogo />
          </button>
        </div>

        {currentStaff && currentRole && (
          <div className="px-5 py-3.5 border-b border-[#E6E9EF]">
            <div className="text-[13px] font-bold text-[#0F1F38] truncate">{currentStaff.name}</div>
            <div className="text-[11px] text-[#6B7280] mt-0.5 truncate">{currentRole.name}</div>
          </div>
        )}

        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
          {ADMIN_GROUPS.map((grp) => {
            const grpItems = allowedNavItems.filter((i) => i.group === grp.key);
            if (grpItems.length === 0) return null;
            return (
              <div key={grp.key} className="space-y-0.5">
                <div className="px-3 pb-1 text-[10px] font-bold text-[#9CA3AF] tracking-wide">
                  {grp.title}
                </div>
                {grpItems.map((item) => {
                  const Icon = item.icon;
                  const active =
                    route === item.route ||
                    (route === 'admin_opportunity_subscribers' && item.route === 'admin_opportunities');
                  return (
                    <button
                      key={item.route}
                      type="button"
                      onClick={() => setRoute(item.route)}
                      className={cn(
                        'relative w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-[13px] transition-colors',
                        active ? 'text-[#0F1F38] font-bold' : 'text-[#4B5563] hover:bg-[#F7F8FA] hover:text-[#111827] font-medium'
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="admin-sidebar-active"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="absolute inset-0 rounded-xl bg-[#F2F4F7]"
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-2.5">
                        <Icon className={cn('w-4 h-4 shrink-0', active ? 'text-[#0F1F38]' : 'text-[#6B7280]')} strokeWidth={1.75} />
                        {item.label}
                      </span>
                      {item.badge ? (
                        <span className="relative z-10 min-w-5 h-5 px-1.5 rounded-full bg-[#0F1F38] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                          {item.badge}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#E6E9EF]">
          <button
            type="button"
            onClick={logoutToGuest}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-[#6B7280] hover:bg-[#FEF3F2] hover:text-[#B42318] transition-colors"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.75} />
            الخروج للواجهة العامة
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 sm:h-16 bg-white/85 backdrop-blur-xl border-b border-[#E6E9EF] px-4 sm:px-6 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="lg:hidden">
              <NexoraLogo compact />
            </div>
            <div className="text-sm font-bold text-[#0F1F38] truncate">
              {route === 'admin_opportunity_subscribers'
                ? 'مشتركو الباقة وتوزيع الأرباح'
                : allNavItems.find((i) => i.route === route)?.label ?? 'لوحة الإدارة'}
            </div>
          </div>

          <Badge tone="navy" icon={ShieldCheck} className="shrink-0">
            {currentRole?.name}
          </Badge>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-7 pb-28 lg:pb-10 max-w-7xl w-full mx-auto">
          {children}
        </main>

        <LiquidGlassDock
          items={mobilePrimary}
          moreItems={mobileMore}
          activeRoute={route}
          onNavigate={setRoute}
          onLogout={logoutToGuest}
          layoutId="admin-liquid-lens"
          accentColor="navy"
        />
      </div>
    </div>
  );
};
