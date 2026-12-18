import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import NumberFlow from '@number-flow/react';
import { X, type LucideIcon } from 'lucide-react';
import { cn } from '../../utils/format';

export const NexoraLogo: React.FC<{
  dark?: boolean;
  compact?: boolean;
}> = ({ dark = false, compact = false }) => (
  <div className="flex items-center gap-2.5 select-none">
    <div
      className={cn(
        'w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-transform',
        dark
          ? 'bg-white/10 border border-white/15 text-[#C69C4E]'
          : 'bg-[#0F1F38] text-white shadow-sm'
      )}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M5 19V5L13.5 19V5M13.5 12L19 5M13.5 12L19 19"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
    {!compact && (
      <div className="leading-tight">
        <div className={cn('text-[15px] font-bold tracking-tight', dark ? 'text-white' : 'text-[#0F1F38]')}>
          نيكسورا
        </div>
        <div className={cn('text-[11px] font-medium', dark ? 'text-white/60' : 'text-[#6B7280]')}>
          Nexora Investments
        </div>
      </div>
    )}
  </div>
);

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'gold' | 'navy';

const BADGE_STYLES: Record<BadgeTone, string> = {
  neutral: 'bg-[#F2F4F7] text-[#4B5563] border-[#E6E9EF]',
  success: 'bg-[#E7F5F0] text-[#0C7455] border-[#BFE7D8]',
  warning: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
  danger: 'bg-[#FEF3F2] text-[#B42318] border-[#FECACA]',
  info: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
  gold: 'bg-[#F9F3E6] text-[#8F6B28] border-[#E8D5A8]',
  navy: 'bg-[#EEF2F7] text-[#0F1F38] border-[#CBD5E1]',
};

export const Badge: React.FC<{
  children: React.ReactNode;
  tone?: BadgeTone;
  icon?: LucideIcon;
  className?: string;
}> = ({ children, tone = 'neutral', icon: Icon, className }) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap',
      BADGE_STYLES[tone],
      className
    )}
  >
    {Icon && <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />}
    {children}
  </span>
);

export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger' | 'gold';

const BUTTON_STYLES: Record<ButtonVariant, string> = {
  primary: 'bg-[#0F1F38] text-white hover:bg-[#182C4C] shadow-xs border border-transparent',
  accent: 'bg-[#0F8A65] text-white hover:bg-[#0C7455] shadow-xs border border-transparent',
  secondary: 'bg-white text-[#111827] hover:bg-[#F2F4F7] border border-[#E6E9EF]',
  ghost: 'bg-transparent text-[#4B5563] hover:bg-[#F2F4F7] hover:text-[#111827] border border-transparent',
  danger: 'bg-[#FEF3F2] text-[#B42318] hover:bg-[#FEE4E2] border border-[#FECACA]',
  gold: 'bg-[#C69C4E] text-[#0F1F38] hover:bg-[#b88f41] border border-transparent font-semibold',
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  icon?: LucideIcon;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  fullWidth = false,
  className,
  children,
  ...props
}) => {
  const sizeClass =
    size === 'sm'
      ? 'h-9 px-3 text-xs rounded-xl gap-1.5'
      : size === 'lg'
      ? 'h-12 px-5 text-sm rounded-2xl gap-2'
      : 'h-10 px-4 text-sm rounded-xl gap-2';

  return (
    <button
      {...props}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-all duration-200 disabled:opacity-45 disabled:cursor-not-allowed active:scale-[0.985]',
        sizeClass,
        BUTTON_STYLES[variant],
        fullWidth && 'w-full',
        className
      )}
    >
      {Icon && <Icon className={cn(size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4', 'shrink-0')} strokeWidth={1.75} />}
      {children}
    </button>
  );
};

export const AnimatedNumber: React.FC<{
  value: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  className?: string;
}> = ({ value, suffix, prefix, decimals = 0, className }) => {
  const safeValue = Number.isFinite(value) ? value : 0;
  return (
    <span className={cn('inline-flex items-baseline gap-1 tabular-nums', className)} dir="ltr">
      {prefix && <span className="text-[0.65em] opacity-75 font-medium">{prefix}</span>}
      <NumberFlow
        value={safeValue}
        locales="en-US"
        format={{
          minimumFractionDigits: safeValue % 1 !== 0 ? 2 : decimals,
          maximumFractionDigits: 2,
        }}
      />
      {suffix && <span className="text-[0.62em] opacity-70 font-medium">{suffix}</span>}
    </span>
  );
};

export interface TabItem {
  id: string;
  label: string;
  count?: number;
  icon?: LucideIcon;
}

export const UnderlineTabs: React.FC<{
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  layoutKey: string;
  className?: string;
}> = ({ items, activeId, onChange, layoutKey, className }) => (
  <div className={cn('flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-[#E6E9EF]', className)}>
    {items.map((tab) => {
      const active = tab.id === activeId;
      const Icon = tab.icon;
      return (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={cn(
            'relative flex items-center gap-2 px-3.5 py-3 text-sm whitespace-nowrap transition-colors',
            active ? 'text-[#0F1F38] font-semibold' : 'text-[#6B7280] hover:text-[#111827] font-medium'
          )}
        >
          {Icon && <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />}
          <span>{tab.label}</span>
          {tab.count !== undefined && (
            <span
              className={cn(
                'inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-[11px] tabular-nums',
                active ? 'bg-[#0F1F38] text-white' : 'bg-[#F2F4F7] text-[#4B5563]'
              )}
            >
              {tab.count}
            </span>
          )}
          {active && (
            <motion.span
              layoutId={`tab-underline-${layoutKey}`}
              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              className="absolute bottom-0 right-0 left-0 h-[2px] rounded-full bg-[#0F1F38]"
            />
          )}
        </button>
      );
    })}
  </div>
);

export const PillTabs: React.FC<{
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  layoutKey: string;
  className?: string;
}> = ({ items, activeId, onChange, layoutKey, className }) => (
  <div
    className={cn(
      'inline-flex items-center gap-1 p-1 rounded-full bg-[#EEF0F4] border border-[#E6E9EF] overflow-x-auto no-scrollbar max-w-full',
      className
    )}
  >
    {items.map((tab) => {
      const active = tab.id === activeId;
      return (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={cn(
            'relative px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-medium whitespace-nowrap transition-colors',
            active ? 'text-white' : 'text-[#4B5563] hover:text-[#111827]'
          )}
        >
          {active && (
            <motion.span
              layoutId={`pill-bg-${layoutKey}`}
              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              className="absolute inset-0 rounded-full bg-[#0F1F38] shadow-xs"
            />
          )}
          <span className="relative z-10 inline-flex items-center gap-1.5">
            {tab.label}
            {tab.count !== undefined && (
              <span
                className={cn(
                  'text-[10px] px-1.5 py-0.5 rounded-full tabular-nums',
                  active ? 'bg-white/20 text-white' : 'bg-white text-[#4B5563]'
                )}
              >
                {tab.count}
              </span>
            )}
          </span>
        </button>
      );
    })}
  </div>
);

export const ModalOrSheet: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, maxWidth = 'lg', children }) => {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const widthClass = {
    sm: 'sm:max-w-sm',
    md: 'sm:max-w-md',
    lg: 'sm:max-w-lg',
    xl: 'sm:max-w-2xl',
    '2xl': 'sm:max-w-4xl',
  }[maxWidth];

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center no-print">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0F1F38]/45 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'relative w-full max-h-[92dvh] flex flex-col bg-white border border-[#E6E9EF] shadow-2xl rounded-t-[26px] sm:rounded-[22px] sm:m-4 overflow-hidden',
              widthClass
            )}
          >
            {/* مقبض سحب مرئي على الجوال */}
            <div className="sm:hidden flex justify-center pt-2.5 pb-1">
              <div className="w-10 h-1 rounded-full bg-[#D4D9E2]" />
            </div>
            <div className="flex items-start justify-between gap-3 px-5 pt-3 sm:pt-5 pb-4 border-b border-[#E6E9EF]">
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-bold text-[#0F1F38] leading-snug">{title}</h3>
                {subtitle && <p className="text-xs sm:text-sm text-[#6B7280] mt-0.5">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق"
                className="w-8 h-8 rounded-full bg-[#F2F4F7] hover:bg-[#E6E9EF] flex items-center justify-center text-[#4B5563] shrink-0 transition-colors"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
            <div className="p-5 overflow-y-auto overscroll-contain">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export const EmptyState: React.FC<{
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-12 px-6 nx-card border-dashed">
    <div className="w-12 h-12 rounded-2xl bg-[#F2F4F7] flex items-center justify-center text-[#6B7280] mb-3">
      <Icon className="w-6 h-6" strokeWidth={1.75} />
    </div>
    <h4 className="text-sm font-bold text-[#111827]">{title}</h4>
    <p className="text-xs sm:text-sm text-[#6B7280] mt-1 max-w-sm leading-relaxed">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const FieldLabel: React.FC<{
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}> = ({ label, required, hint, children }) => (
  <label className="block space-y-1.5">
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs sm:text-[13px] font-medium text-[#111827]">
        {label}
        {required && <span className="text-[#B42318] mr-0.5">*</span>}
      </span>
      {hint && <span className="text-[11px] text-[#6B7280]">{hint}</span>}
    </div>
    {children}
  </label>
);

export const inputClass =
  'w-full h-11 px-3.5 rounded-xl bg-[#F7F8FA] border border-[#E6E9EF] text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:bg-white focus:border-[#0F1F38] focus:ring-2 focus:ring-[#0F1F38]/10 transition-all';

export const textareaClass =
  'w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-[#E6E9EF] text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:bg-white focus:border-[#0F1F38] focus:ring-2 focus:ring-[#0F1F38]/10 transition-all resize-none';
