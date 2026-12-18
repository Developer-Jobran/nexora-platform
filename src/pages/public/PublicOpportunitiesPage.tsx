import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Lock, Sparkles } from 'lucide-react';
import { useNexora } from '../../context/NexoraContext';
import { cn } from '../../utils/format';
import { Button, PillTabs } from '../../components/ui/Primitives';

export const PublicOpportunitiesPage: React.FC = () => {
  const { db, setRoute } = useNexora();
  const [filter, setFilter] = useState('all');

  const visible = db.opportunities.filter((o) => {
    if (o.visibility !== 'visible') return false;
    if (filter === 'all') return true;
    return o.category === filter;
  });

  const teaserReturnHint = (pct: number) => {
    if (pct >= 22) return 'عوائد متوقعة مرتفعة';
    if (pct >= 17) return 'عوائد متوقعة مجزية';
    return 'عوائد متوقعة مستقرة';
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F1F38]">الباقات والفرص الاستثمارية</h1>
          <p className="text-xs sm:text-sm text-[#6B7280] max-w-2xl leading-7">
            استكشف محافظ الذهب والأصول الرقمية والأعمال المنتقاة ابتداءً من 100 دولار. للتعرف على النسب الدقيقة والسعة وآلية الحجز، سجّل الدخول.
          </p>
        </div>
        <PillTabs
          layoutKey="public-opps-filter"
          activeId={filter}
          onChange={setFilter}
          items={[
            { id: 'all', label: 'الكل' },
            { id: 'basic', label: 'الأساسية' },
            { id: 'exceptional', label: 'الاستثنائية' },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visible.map((opp, idx) => {
          const isExc = opp.category === 'exceptional';
          const minStart = opp.amountMode === 'fixed' ? opp.fixedAmount ?? 100 : opp.minAmount ?? 100;
          return (
            <motion.div
              key={opp.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              className={cn(
                isExc
                  ? 'rounded-[20px] bg-[#0F1F38] text-white border border-[#C69C4E]/30'
                  : 'rounded-[20px] bg-white text-[#0F1F38] border border-[#E6E9EF]',
                'p-6 flex flex-col justify-between gap-5'
              )}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={
                      isExc
                        ? 'inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#E8C984]'
                        : 'inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0F8A65]'
                    }
                  >
                    {isExc && <Sparkles className="w-3.5 h-3.5" strokeWidth={1.75} />}
                    {isExc ? 'فرصة استثنائية' : 'باقة أساسية'}
                  </span>
                  <span className={isExc ? 'text-xs text-white/60' : 'text-xs text-[#6B7280]'}>
                    {opp.sector}
                  </span>
                </div>
                <h2 className="text-xl font-bold">{opp.title}</h2>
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
                    <div className={cn('text-[11px]', isExc ? 'text-white/60' : 'text-[#6B7280]')}>
                      الحد الأدنى للمساهمة
                    </div>
                    <div className="text-base font-black tabular-nums mt-0.5" dir="ltr">
                      تبدأ من ${new Intl.NumberFormat('en-US').format(minStart)}
                    </div>
                  </div>
                  <div className="text-left">
                    <div className={cn('text-[11px]', isExc ? 'text-white/60' : 'text-[#6B7280]')}>
                      الأرباح المتوقعة
                    </div>
                    <div className={cn('text-xs sm:text-sm font-bold mt-1', isExc ? 'text-[#E8C984]' : 'text-[#0F8A65]')}>
                      {teaserReturnHint(opp.expectedReturnPercent)}
                    </div>
                  </div>
                </div>

                <Button
                  fullWidth
                  size="lg"
                  variant={isExc ? 'gold' : 'primary'}
                  icon={Lock}
                  onClick={() => setRoute('auth')}
                >
                  سجّل الدخول للاطلاع على التفاصيل الكاملة
                </Button>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="rounded-[20px] bg-white border border-[#E6E9EF] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-[#0F1F38]">جاهز لاستعراض النسب الدقيقة؟</h3>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            الدخول أو إنشاء حساب يستغرق دقيقة واحدة ولا يتطلب رفع الهوية في الخطوة الأولى.
          </p>
        </div>
        <Button variant="accent" size="lg" icon={ArrowLeft} onClick={() => setRoute('auth')}>
          تسجيل الدخول
        </Button>
      </div>
    </div>
  );
};
