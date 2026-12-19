import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, SunMedium, TrendingUp } from 'lucide-react';
import { useNexora } from '../../context/NexoraContext';
import { SOLAR_BASIC_TIERS } from '../../data/mockData';
import { Button, PillTabs } from '../../components/ui/Primitives';

export const PublicOpportunitiesPage: React.FC = () => {
  const { db, setRoute } = useNexora();
  const [filter, setFilter] = useState('all');

  const visible = db.opportunities.filter((o) => {
    if (o.visibility !== 'visible') return false;
    if (filter === 'all') return true;
    return o.category === filter;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-16 sm:pt-12 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F1F38]">الباقة الأساسية وفرص التوريد</h1>
          <p className="text-xs sm:text-sm text-[#6B7280] max-w-2xl leading-7">
            مشاريع توريد وتركيب طاقة شمسية عبر وكلائنا في سوريا واليمن وإثيوبيا والسودان. سجّل دخولك لتقديم طلب حجز مباشرة من محفظتك.
          </p>
        </div>
        <PillTabs
          layoutKey="public-opps-filter"
          activeId={filter}
          onChange={setFilter}
          items={[
            { id: 'all', label: 'الكل' },
            { id: 'basic', label: 'الباقة الأساسية' },
            { id: 'exceptional', label: 'فرص التوريد' },
          ]}
        />
      </div>

      <div className="space-y-5">
        {visible.map((opp, idx) => {
          const isBasic = opp.category === 'basic';
          return (
            <motion.div
              key={opp.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.04 }}
              className={
                isBasic
                  ? 'rounded-[24px] bg-white border border-[#E6E9EF] p-6 sm:p-8 space-y-5'
                  : 'rounded-[24px] bg-[#0F1F38] text-white border border-[#C69C4E]/30 p-6 sm:p-7 space-y-4'
              }
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1.5 max-w-2xl">
                  <span
                    className={
                      isBasic
                        ? 'inline-flex items-center gap-1.5 text-xs font-bold text-[#0F8A65]'
                        : 'inline-flex items-center gap-1.5 text-xs font-bold text-[#E8C984]'
                    }
                  >
                    {isBasic ? <SunMedium className="w-4 h-4" strokeWidth={1.75} /> : <TrendingUp className="w-4 h-4" strokeWidth={1.75} />}
                    {isBasic ? 'توزيع شهري (أصل + فائدة)' : `فرصة توريد قصيرة • ${opp.country ?? ''}`}
                  </span>
                  <h2 className={`text-xl font-bold ${isBasic ? 'text-[#0F1F38]' : 'text-white'}`}>{opp.title}</h2>
                  <p className={`text-xs sm:text-sm leading-7 ${isBasic ? 'text-[#6B7280]' : 'text-white/75'}`}>
                    {opp.shortTeaser}
                  </p>
                </div>

                <div className="sm:text-left shrink-0">
                  <div className={`text-[11px] ${isBasic ? 'text-[#6B7280]' : 'text-white/60'}`}>العائد</div>
                  <div className={`text-2xl font-black tabular-nums ${isBasic ? 'text-[#0F8A65]' : 'text-[#E8C984]'}`} dir="ltr">
                    {isBasic ? '14% — 30%' : `${opp.expectedReturnPercent}%`}
                  </div>
                  <div className={`text-[11px] ${isBasic ? 'text-[#6B7280]' : 'text-white/65'}`}>
                    {isBasic ? '5–6 أشهر' : opp.durationMonths === 2 ? 'شهران • دفعة واحدة' : `${opp.durationMonths} أشهر • دفعة واحدة`}
                  </div>
                </div>
              </div>

              {isBasic && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  {SOLAR_BASIC_TIERS.map((tier) => (
                    <div key={tier.minAmount} className="rounded-xl bg-[#F7F8FA] border border-[#E6E9EF] p-3 text-center">
                      <div className="text-[11px] text-[#6B7280] tabular-nums" dir="ltr">
                        {tier.maxAmount === null ? `$${tier.minAmount}+` : tier.minAmount === tier.maxAmount ? `$${tier.minAmount}` : `$${tier.minAmount}–$${tier.maxAmount}`}
                      </div>
                      <div className="text-lg font-black text-[#0F1F38] tabular-nums">{tier.returnPercent}%</div>
                      <div className="text-[10px] text-[#0F8A65]">{tier.durationMonths} أشهر</div>
                    </div>
                  ))}
                </div>
              )}

              <div className={`pt-4 border-t flex flex-wrap items-center justify-between gap-3 ${isBasic ? 'border-[#E6E9EF]' : 'border-white/12'}`}>
                <span className={`text-xs ${isBasic ? 'text-[#6B7280]' : 'text-white/70'}`}>
                  الحد الأدنى للمساهمة: <strong dir="ltr">${opp.minAmount ?? 90}</strong>
                </span>
                <Button variant={isBasic ? 'primary' : 'gold'} size="sm" icon={ArrowLeft} onClick={() => setRoute('auth')}>
                  تسجيل الدخول للحجز
                </Button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
