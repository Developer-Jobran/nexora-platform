import React, { useEffect, useMemo, useState } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';
import { AnimatePresence, motion } from 'motion/react';
import { Building2, Compass } from 'lucide-react';
import type { OperatingMarket } from '../../types/nexora';
import { cn } from '../../utils/format';

// خريطة عالمية نظيفة بعرض كامل (بدون بطاقات ثابتة فوقها)
// عند تمرير المؤشر أو الضغط على دولة تنبثق بطاقة صغيرة أنيقة وتختفي تلقائياً عند الحركة أو التمرير
export const SolarOperationsMap: React.FC<{ markets: OperatingMarket[] }> = ({ markets }) => {
  const hq = markets.find((m) => m.role === 'hq') ?? markets[0];
  const channels = markets.filter((m) => m.role === 'agent');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const width = 960;
  const height = 460;

  // إخفاء البطاقة المنبثقة فور تحريك الصفحة (Scroll)
  useEffect(() => {
    const onScroll = () => setHoveredId(null);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const { countries, pathGen, projection } = useMemo(() => {
    const topo = worldAtlas as unknown as Topology<{ countries: GeometryCollection }>;
    const all = feature(topo, topo.objects.countries);

    const proj = geoNaturalEarth1()
      .center([44, 21.5])
      .scale(1020)
      .translate([width * 0.5, height * 0.52]);

    const pg = geoPath().projection(proj);
    return { countries: all.features, pathGen: pg, projection: proj };
  }, []);

  const marketsByIso = useMemo(() => {
    const map = new Map<string, OperatingMarket>();
    for (const m of markets) map.set(m.isoNumeric, m);
    return map;
  }, [markets]);

  const activeMarket = hoveredId ? markets.find((m) => m.id === hoveredId) ?? null : null;
  const activePoint = activeMarket ? projection(activeMarket.coordinates) : null;

  const buildArcPath = (from: [number, number], to: [number, number], lift = 0.22) => {
    const p1 = projection(from);
    const p2 = projection(to);
    if (!p1 || !p2) return '';
    const midX = (p1[0] + p2[0]) / 2;
    const midY = (p1[1] + p2[1]) / 2 - Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) * lift;
    return `M ${p1[0]} ${p1[1]} Q ${midX} ${midY} ${p2[0]} ${p2[1]}`;
  };

  const labelOffsets: Record<string, { dx: number; dy: number; anchor: 'start' | 'end' }> = {
    mkt_uae: { dx: 12, dy: -12, anchor: 'start' },
    mkt_yemen: { dx: 12, dy: 14, anchor: 'start' },
    mkt_syria: { dx: -12, dy: -12, anchor: 'end' },
    mkt_sudan: { dx: -14, dy: -10, anchor: 'end' },
    mkt_ethiopia: { dx: 12, dy: 16, anchor: 'start' },
  };

  return (
    <div
      className="rounded-[28px] bg-[#0A1424] border border-white/10 overflow-hidden shadow-[0_30px_80px_-24px_rgba(9,20,38,0.45)] relative"
      onMouseLeave={() => setHoveredId(null)}
    >
      {/* خلفية شبكية دقيقة وإضاءة هادئة */}
      <div
        className="absolute inset-0 pointer-events-none opacity-25"
        style={{
          backgroundImage: 'radial-gradient(rgba(148,163,184,0.35) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_55%_45%,rgba(15,138,101,0.16),transparent_55%),radial-gradient(circle_at_72%_40%,rgba(198,156,78,0.12),transparent_42%)]" />

      <div className="relative z-10 p-4 sm:p-6">
        {/* مفتاح خفيف جداً في الأعلى */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/60 mb-2">
          <span>مرّر المؤشر أو اضغط على أي دولة لعرض بياناتها</span>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#C69C4E]" />
              المقر (أبوظبي)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#34D399]" />
              قنوات حالية
            </span>
          </div>
        </div>

        {/* حاوية الخريطة النقية وحدها */}
        <div className="relative w-full" onClick={(e) => e.target === e.currentTarget && setHoveredId(null)}>
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="خريطة انتشار نيكسورا للطاقة الشمسية من أبوظبي"
            onClick={(e) => {
              if ((e.target as Element).tagName === 'svg') setHoveredId(null);
            }}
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

            <g>
              {countries.map((geo, idx) => {
                const iso = String(geo.id ?? '').padStart(3, '0');
                const mkt = marketsByIso.get(iso);
                const isActive = mkt && mkt.id === hoveredId;
                const d = pathGen(geo);
                if (!d) return null;

                let fill = 'rgba(255,255,255,0.035)';
                let stroke = 'rgba(148,163,184,0.18)';
                if (mkt?.role === 'hq') {
                  fill = isActive ? 'rgba(198,156,78,0.5)' : 'rgba(198,156,78,0.28)';
                  stroke = 'rgba(232,201,132,0.88)';
                } else if (mkt?.role === 'agent') {
                  fill = isActive ? 'rgba(15,138,101,0.48)' : 'rgba(15,138,101,0.22)';
                  stroke = isActive ? 'rgba(110,231,183,0.95)' : 'rgba(52,211,153,0.45)';
                }

                return (
                  <path
                    key={iso + '-' + idx}
                    d={d}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={mkt ? (isActive ? 1.5 : 0.9) : 0.5}
                    className={cn(mkt && 'cursor-pointer transition-colors duration-200')}
                    onMouseEnter={() => mkt && setHoveredId(mkt.id)}
                    onMouseLeave={() => mkt && setHoveredId(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (mkt) setHoveredId((prev) => (prev === mkt.id ? null : mkt.id));
                      else setHoveredId(null);
                    }}
                  />
                );
              })}
            </g>

            {/* أقواس تدفق التوريد المتحركة */}
            {hq && (
              <g pointerEvents="none">
                {channels.map((mkt, i) => {
                  const highlight = mkt.id === hoveredId || hoveredId === hq.id;
                  const d = buildArcPath(hq.coordinates, mkt.coordinates, 0.24 + (i % 2) * 0.05);
                  return (
                    <g key={`arc-${mkt.id}`}>
                      <path
                        d={d}
                        fill="none"
                        stroke={highlight ? 'rgba(232,201,132,0.34)' : 'rgba(148,163,184,0.14)'}
                        strokeWidth={1.2}
                      />
                      <motion.path
                        d={d}
                        fill="none"
                        stroke={highlight ? '#E8C984' : '#34D399'}
                        strokeWidth={highlight ? 2.2 : 1.2}
                        strokeLinecap="round"
                        initial={{ pathLength: 0.22, pathOffset: 0, opacity: 0 }}
                        animate={{ pathOffset: [0, 1], opacity: [0, 1, 1, 0] }}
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

            {/* نقاط الدول والتسميات الطباعية */}
            {markets.map((mkt) => {
              const pt = projection(mkt.coordinates);
              if (!pt) return null;
              const isActive = mkt.id === hoveredId;
              const isHq = mkt.role === 'hq';
              const color = isHq ? '#E8C984' : '#34D399';
              const off = labelOffsets[mkt.id] ?? { dx: 12, dy: -10, anchor: 'start' as const };

              return (
                <g
                  key={`pin-${mkt.id}`}
                  transform={`translate(${pt[0]}, ${pt[1]})`}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredId(mkt.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setHoveredId((prev) => (prev === mkt.id ? null : mkt.id));
                  }}
                >
                  <circle r={12} fill={color} fillOpacity={0.14}>
                    <animate attributeName="r" values="6;20;6" dur="3s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.75;0.05;0.75" dur="3s" repeatCount="indefinite" />
                  </circle>
                  <circle r={isHq ? 6 : 5} fill={color} filter="url(#nxSoftGlow)" />
                  <circle r={2} fill="#FFFFFF" />
                  <text
                    x={off.dx}
                    y={off.dy}
                    textAnchor={off.anchor}
                    fill={isActive ? '#FFFFFF' : 'rgba(255,255,255,0.85)'}
                    fontSize={isHq ? '13.5' : '12.5'}
                    fontWeight={isActive || isHq ? '700' : '500'}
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

          {/* البطاقة المنبثقة الصغيرة الذكية — تظهر فقط عند التمرير/الضغط وتختفي تلقائياً */}
          <AnimatePresence>
            {activeMarket && activePoint && (
              <motion.div
                key={activeMarket.id}
                initial={{ opacity: 0, scale: 0.88, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 6 }}
                transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                style={{
                  left: `${Math.min(78, Math.max(22, (activePoint[0] / width) * 100))}%`,
                  top: `${Math.min(72, Math.max(18, (activePoint[1] / height) * 100))}%`,
                  transform: 'translate(-50%, -115%)',
                }}
                className="pointer-events-none absolute z-20 w-[210px] sm:w-[235px] rounded-2xl bg-[#0F1F38]/92 backdrop-blur-xl border border-white/18 p-3.5 shadow-[0_20px_48px_-10px_rgba(0,0,0,0.6)] text-white space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 font-bold',
                      activeMarket.role === 'hq' ? 'text-[#E8C984]' : 'text-[#34D399]'
                    )}
                  >
                    {activeMarket.role === 'hq' ? (
                      <Building2 className="w-3 h-3" strokeWidth={1.8} />
                    ) : (
                      <Compass className="w-3 h-3" strokeWidth={1.8} />
                    )}
                    {activeMarket.role === 'hq' ? 'المقر الرئيسي' : 'قناة توريد مفتوحة'}
                  </span>
                </div>
                <div className="text-xs sm:text-sm font-bold leading-snug">
                  {activeMarket.role === 'hq' ? 'أبوظبي — الإمارات' : activeMarket.nameAr}
                </div>
                <p className="text-[10.5px] text-white/70 leading-5">
                  {activeMarket.role === 'hq'
                    ? 'مركز الإدارة وتنسيق شحنات التوريد منذ 2025.'
                    : activeMarket.cityLabel}
                </p>
                {activeMarket.role === 'agent' && (
                  <div className="flex items-center gap-4 pt-1.5 border-t border-white/12 text-[10.5px]">
                    <span>
                      المشاريع: <strong className="tabular-nums">{activeMarket.projectsCount}</strong>
                    </span>
                    <span>
                      الوكلاء: <strong className="text-[#34D399] tabular-nums">{activeMarket.agentsCount}</strong>
                    </span>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
