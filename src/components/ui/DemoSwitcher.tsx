import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronUp,
  Eye,
  RotateCcw,
  Shield,
  SlidersHorizontal,
  UserCheck,
  UserCog,
  UserX,
  Clock,
  Globe,
  X,
} from 'lucide-react';
import { DEMO_PERSONAS, useNexora } from '../../context/NexoraContext';
import type { DemoPersonaId } from '../../types/nexora';
import { cn } from '../../utils/format';

const PERSONA_ICONS: Record<DemoPersonaId, React.ElementType> = {
  guest: Globe,
  pending_shareholder: Clock,
  active_shareholder: UserCheck,
  suspended_shareholder: UserX,
  admin_gm: Shield,
  admin_finance: SlidersHorizontal,
  admin_relations: UserCog,
};

export const DemoSwitcher: React.FC = () => {
  const { session, switchPersona, resetDemoData } = useNexora();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  const activeMeta = DEMO_PERSONAS.find((p) => p.id === session.persona) ?? DEMO_PERSONAS[0];

  if (hidden) {
    return (
      <button
        type="button"
        onClick={() => setHidden(false)}
        title="إظهار مبدّل حسابات المعاينة"
        className="no-print fixed bottom-[92px] lg:bottom-5 left-3 z-30 w-9 h-9 rounded-full bg-[#0F1F38]/90 text-white shadow-lg flex items-center justify-center hover:bg-[#0F1F38] transition-all"
      >
        <Eye className="w-4 h-4" strokeWidth={1.75} />
      </button>
    );
  }

  return (
    <div className="no-print fixed bottom-[92px] lg:bottom-5 left-3 sm:left-5 z-30">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="mb-2.5 w-[min(92vw,310px)] rounded-2xl bg-white border border-[#E6E9EF] shadow-[0_18px_48px_-12px_rgba(15,31,56,0.25)] overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3 bg-[#0F1F38] text-white">
              <div>
                <div className="text-xs font-bold">مبدّل حسابات المعاينة</div>
                <div className="text-[10px] text-white/65">اختبر جميع الأدوار والصلاحيات فوراً</div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={resetDemoData}
                  title="استعادة البيانات التجريبية"
                  className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={() => setHidden(true)}
                  title="إخفاء الأداة"
                  className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
              </div>
            </div>

            <div className="p-2 max-h-[60vh] overflow-y-auto space-y-1">
              {DEMO_PERSONAS.map((persona) => {
                const Icon = PERSONA_ICONS[persona.id];
                const isCurrent = session.persona === persona.id;
                return (
                  <button
                    key={persona.id}
                    type="button"
                    onClick={() => {
                      switchPersona(persona.id);
                      setOpen(false);
                    }}
                    className={cn(
                      'w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-right transition-colors',
                      isCurrent
                        ? 'bg-[#E7F5F0] border border-[#BFE7D8] text-[#0F1F38]'
                        : 'hover:bg-[#F7F8FA] border border-transparent text-[#111827]'
                    )}
                  >
                    <div
                      className={cn(
                        'w-8 h-8 rounded-lg flex items-center justify-center shrink-0',
                        isCurrent ? 'bg-[#0F8A65] text-white' : 'bg-[#F2F4F7] text-[#4B5563]'
                      )}
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.75} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs font-bold truncate">{persona.label}</span>
                        <span
                          className={cn(
                            'text-[10px] px-1.5 py-0.5 rounded-full shrink-0',
                            persona.group === 'admin'
                              ? 'bg-[#EEF2F7] text-[#0F1F38]'
                              : persona.group === 'shareholder'
                              ? 'bg-[#F9F3E6] text-[#8F6B28]'
                              : 'bg-[#F2F4F7] text-[#6B7280]'
                          )}
                        >
                          {persona.badge}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#6B7280] truncate mt-0.5">{persona.subtitle}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 h-10 pl-3 pr-2 rounded-full bg-[#0F1F38] text-white shadow-[0_12px_28px_-6px_rgba(15,31,56,0.45)] border border-white/10 hover:bg-[#182C4C] transition-all"
      >
        <span className="w-6 h-6 rounded-full bg-[#0F8A65] flex items-center justify-center shrink-0">
          <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.75} />
        </span>
        <span className="text-[11px] sm:text-xs font-semibold max-w-[140px] truncate">
          {activeMeta.label}
        </span>
        <ChevronUp
          className={cn('w-3.5 h-3.5 text-white/70 transition-transform', open && 'rotate-180')}
          strokeWidth={1.75}
        />
      </button>
    </div>
  );
};
