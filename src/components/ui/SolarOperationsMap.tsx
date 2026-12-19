import React, { useMemo, useState } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpLeft, Building2, Compass, Globe2 } from 'lucide-react';
import type { OperatingMarket } from '../../types/nexora';
import { cn } from '../../utils/format';

// خريطة عالمية نظيفة بأسلوب Stripe / Masdar / Cloudflare
// حدود رفيعة دقيقة، أقواس تدفق متحركة تنطلق من أبوظبي، وتسميات طباعية بدون مستطيلات ثقيلة
export const SolarOperationsMap: React.FC<{ markets: OperatingMarket[] }> = ({ markets }) => {
  const hq = markets.find((m) => m.role === 'hq') ?? markets[0];
  const channels = markets.filter((m) => m.role === 'agent');
  const [selectedId, setSelectedId] = useState<string>(hq?.id ?? channels[0]?.id ?? '');

  const width = 920;
  const height = 460;

  const { countries, pathGen, projection } = useMemo(() => {
    const topo = worldAtlas as unknown as Topology<{ countries: GeometryCollection }>;
    const all = feature(topo, topo.objects.countries);

    // إطار إقليمي واسع ومتوازن يشمل الخليج، الشام، شمال وشرق أفريقيا
    const proj = geoNaturalEarth1()
      .center([44, 21.5])
      .scale(960)
      .translate([width * 0.52, height * 0.52]);

    const pg = geoPath().projection(proj);
    return { countries: all.features, pathGen: pg, projection: proj };
  }, []);

  const marketsByIso = useMemo(() => {
    const map = new Map<string, OperatingMarket>();
    for (const m of markets) map.set(m.isoNumeric, m);
    return map;
  }, [markets]);

  const activeMarket = markets.find((m) => m.id === selectedId) ?? hq;

  const buildArcPath = (from: [number, number], to: [number, number], lift = 0.22) => {
    const p1 = projection(from);
    const p2 = projection(to);
    if (!p1 || !p2) return '';
    const midX = (p1[0] + p2[0]) / 2;
    const midY = (p1[1] + p2[1]) / 2 - Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) * lift;
    return `M ${p1[0]} ${p1[1]} Q ${midX} ${midY} ${p2[0]} ${p2[1]}`;
  };

  // مواضع طباعية دقيقة تمنع أي تداخل بين أسماء الدول
  const labelOffsets: Record<string, { dx: number; dy: number; anchor: 'start' | 'end' | 'middle' }> = {
    mkt_uae: { dx: 12, dy: -12, anchor: 'start' },
    mkt_yemen: { dx: 12, dy: 14, anchor: 'start' },
    mkt_syria: { dx: -12, dy: -12, anchor: 'end' },
    mkt_sudan: { dx: -14, dy: -10, anchor: 'end' },
    mkt_ethiopia: { dx: 12, dy: 16, anchor: 'start' },
  };

  return (
    <div className="rounded-[28px] bg-[#0A1424] border border-white/10 overflow-hidden shadow-[0_30px_80px_-24px_rgba(9,20,38,0.45)]">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* اللوحة الجانبية الراقية (قائمة القنوات + بطاقة تفاصيل الدولة) */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-l border-white/10 p-6 sm:p-7 flex flex-col justify-between gap-6 bg-gradient-to-b from-white/[0.03] to-transparent">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold text-[#34D399]">
                <Globe2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                <span>المقر وقنوات التوريد</span>
              </div>
              <span className="text-[10px] px-2.5 py-1 rounded-full bg-white/8 text-white/70 font-semibold">
                قابلة للتوسع
              </span>
            </div>

            {/* قائمة تفاعلية نظيفة بدون صناديق ثقيلة */}
            <div className="divide-y divide-white/8 border-y border-white/8">
              {markets.map((mkt) => {
                const active = mkt.id === selectedId;
                const isHq = mkt.role === 'hq';
                return (
                  <button
                    key={mkt.id}
                    type="button"
                    onClick={() => setSelectedId(mkt.id)}
                    onMouseEnter={() => setSelectedId(mkt.id)}
                    className={cn(
                      'w-full py-3 px-2 flex items-center justify-between gap-3 text-right transition-colors group',
                      active ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]'
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={cn(
                          'w-2 h-2 rounded-full shrink-0 transition-transform',
                          isHq ? 'bg-[#C69C4E]' : 'bg-[#34D399]',
                          active && 'scale-125'
                        )}
                      />
                      <div className="min-w-0">
                        <div className={cn('text-sm font-bold truncate', active ? 'text-white' : 'text-white/75')}>
                          {isHq ? 'أبوظبي — الإمارات' : mkt.nameAr}
                        </div>
                        <div className="text-[10.5px] text-white/45 truncate">
                          {isHq ? 'المقر الرئيسي والإدارة' : `قناة توريد • ${mkt.agentsCount} وكلاء`}
                        </div>
                      </div>
                    </div>
                    <ArrowUpLeft
                      className={cn(
                        'w-4 h-4 shrink-0 transition-all',
                        active ? 'text-[#34D399] translate-x-0' : 'text-white/25 group-hover:text-white/60'
                      )}
                      strokeWidth={1.75}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* تفاصيل السوق المختار */}
          <AnimatePresence mode="wait">
            {activeMarket && (
              <motion.div
                key={activeMarket.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="rounded-2xl bg-white/[0.05] border border-white/10 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className={cn('font-bold inline-flex items-center gap-1.5', activeMarket.role === 'hq' ? 'text-[#E8C984]' : 'text-[#34D399]')}>
                    {activeMarket.role === 'hq' ? (
                      <Building2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                    ) : (
                      <Compass className="w-3.5 h-3.5" strokeWidth={1.75} />
                    )}
                    {activeMarket.role === 'hq' ? 'مركز التخطيط والتنسيق' : 'قناة توريد مفتوحة'}
                  </span>
                  <span className="text-white/50">{activeMarket.capacityLabel}</span>
                </div>
                <p className="text-xs text-white/75 leading-6">{activeMarket.summary}</p>
                {activeMarket.role === 'agent' && (
                  <div className="flex items-center gap-5 pt-2 border-t border-white/10 text-xs">
                    <div>
                      <span className="text-white/45">المشاريع: </span>
                      <strong className="text-white tabular-nums">{activeMarket.projectsCount}</strong>
                    </div>
                    <div>
                      <span className="text-white/45">الوكلاء: </span>
                      <strong className="text-[#34D399] tabular-nums">{activeMarket.agentsCount}</strong>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* مساحة الخريطة العالمية الهادئة والفخمة */}
        <div className="lg:col-span-8 relative min-h-[300px] sm:min-h-[420px] flex flex-col justify-between p-4 sm:p-5">
          {/* خلفية شبكية دقيقة تعطي طابع غرفة عمليات طاقة عالمية */}
          <div
            className="absolute inset-0 pointer-events-none opacity-25"
            style={{
              backgroundImage:
                'radial-gradient(rgba(148,163,184,0.35) 1px, transparent 1px)',
              backgroundSize: '26px 26px',
            }}
          />
          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_60%_45%,rgba(15,138,101,0.16),transparent_55%),radial-gradient(circle_at_78%_38%,rgba(198,156,78,0.12),transparent_40%)]" />

          {/* شريط مفتاح علوي خفيف */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/60">
            <span>خطوط التوريد المباشرة من أبوظبي إلى قنواتنا الإقليمية</span>
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#C69C4E]" />
                أبوظبي
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#34D399]" />
                قنوات نشطة
              </span>
            </div>
          </div>

          <div className="relative z-10 w-full overflow-hidden my-auto">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-auto block select-none"
              role="img"
              aria-label="خريطة انتشار نيكسورا للطاقة الشمسية من أبوظبي"
            >
              <defs>
                <filter id="nxSoftGlow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* الدول بحدود رفيعة للغاية */}
              <g>
                {countries.map((geo, idx) => {
                  const iso = String(geo.id ?? '').padStart(3, '0');
                  const mkt = marketsByIso.get(iso);
                  const isSelected = mkt && mkt.id === selectedId;
                  const d = pathGen(geo);
                  if (!d) return null;

                  let fill = 'rgba(255,255,255,0.035)';
                  let stroke = 'rgba(148,163,184,0.18)';
                  if (mkt?.role === 'hq') {
                    fill = isSelected ? 'rgba(198,156,78,0.45)' : 'rgba(198,156,78,0.28)';
                    stroke = 'rgba(232,201,132,0.85)';
                  } else if (mkt?.role === 'agent') {
                    fill = isSelected ? 'rgba(15,138,101,0.42)' : 'rgba(15,138,101,0.22)';
                    stroke = isSelected ? 'rgba(110,231,183,0.95)' : 'rgba(52,211,153,0.45)';
                  }

                  return (
                    <path
                      key={iso + '-' + idx}
                      d={d}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={mkt ? (isSelected ? 1.4 : 0.9) : 0.5}
                      className={cn(mkt && 'cursor-pointer transition-all duration-300')}
                      onClick={() => mkt && setSelectedId(mkt.id)}
                      onMouseEnter={() => mkt && setSelectedId(mkt.id)}
                    />
                  );
                })}
              </g>

              {/* أقواس تدفق الطاقة المتحركة (أسلوب Stripe Globe) */}
              {hq && (
                <g pointerEvents="none">
                  {channels.map((mkt, i) => {
                    const isActive = mkt.id === selectedId || selectedId === hq.id;
                    const d = buildArcPath(hq.coordinates, mkt.coordinates, 0.24 + (i % 2) * 0.05);
                    return (
                      <g key={`arc-${mkt.id}`}>
                        <path
                          d={d}
                          fill="none"
                          stroke={isActive ? 'rgba(232,201,132,0.28)' : 'rgba(148,163,184,0.14)'}
                          strokeWidth={1.2}
                        />
                        <motion.path
                          d={d}
                          fill="none"
                          stroke={isActive ? '#E8C984' : '#34D399'}
                          strokeWidth={isActive ? 2 : 1.2}
                          strokeLinecap="round"
                          initial={{ pathLength: 0.22, pathOffset: 0, opacity: 0 }}
                          animate={{
                            pathOffset: [0, 1],
                            opacity: [0, 1, 1, 0],
                          }}
                          transition={{
                            duration: 2.8 + i * 0.4,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: i * 0.55,
                          }}
                        />
                      </g>
                    );
                  })}
                </g>
              )}

              {/* النقاط والتسميات الطباعية الهادئة (بدون مستطيلات سوداء ضخمة) */}
              {markets.map((mkt) => {
                const pt = projection(mkt.coordinates);
                if (!pt) return null;
                const isSelected = mkt.id === selectedId;
                const isHq = mkt.role === 'hq';
                const color = isHq ? '#E8C984' : '#34D399';
                const off = labelOffsets[mkt.id] ?? { dx: 12, dy: -10, anchor: 'start' as const };

                return (
                  <g
                    key={`pin-${mkt.id}`}
                    transform={`translate(${pt[0]}, ${pt[1]})`}
                    className="cursor-pointer"
                    onClick={() => setSelectedId(mkt.id)}
                    onMouseEnter={() => setSelectedId(mkt.id)}
                  >
                    <circle r={isSelected ? 18 : 11} fill={color} fillOpacity={0.12}>
                      <animate attributeName="r" values="6;20;6" dur="3s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.75;0.05;0.75" dur="3s" repeatCount="indefinite" />
                    </circle>
                    <circle r={isHq ? 5.5 : 4.5} fill={color} filter="url(#nxSoftGlow)" />
                    <circle r={2} fill="#FFFFFF" />
                    <text
                      x={off.dx}
                      y={off.dy}
                      textAnchor={off.anchor}
                      fill={isSelected ? '#FFFFFF' : 'rgba(255,255,255,0.82)'}
                      fontSize={isHq ? '13' : '12'}
                      fontWeight={isSelected || isHq ? '700' : '500'}
                      style={{
                        fontFamily: 'Thmanyah Sans, sans-serif',
                        textShadow: '0 2px 10px rgba(9,20,38,0.95)',
                      }}
                    >
                      {isHq ? 'أبوظبي' : mkt.nameAr}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/8 text-[11px] text-white/45">
            <span>قنوات توريد حالية + خطط توسع إقليمية مستقبلية</span>
            <span className="tabular-nums">2025 → 2027</span>
          </div>
        </div>
      </div>
    </div>
  );
};
