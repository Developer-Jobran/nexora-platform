import React, { useMemo, useState } from 'react';
import { geoMercator, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';
import { motion, AnimatePresence } from 'motion/react';
import { Building2, MapPin, SunMedium, Users } from 'lucide-react';
import type { OperatingMarket } from '../../types/nexora';
import { cn } from '../../utils/format';

// خريطة جغرافية حقيقية وتفاعلية مبنية من بيانات world-atlas + d3-geo
// تبرز المقر الرئيسي (أبوظبي) ودول الوكلاء والمشاريع (سوريا، اليمن، السودان، إثيوبيا)
export const SolarOperationsMap: React.FC<{ markets: OperatingMarket[] }> = ({ markets }) => {
  const hq = markets.find((m) => m.role === 'hq') ?? markets[0];
  const agentMarkets = markets.filter((m) => m.role === 'agent');
  const [selectedId, setSelectedId] = useState<string>(agentMarkets[0]?.id ?? hq?.id ?? '');

  const width = 760;
  const height = 430;

  const { countries, pathGen, projection } = useMemo(() => {
    const topo = worldAtlas as unknown as Topology<{ countries: GeometryCollection }>;
    const all = feature(topo, topo.objects.countries);

    // تركيز دقيق على الشرق الأوسط والقرن الأفريقي
    const proj = geoMercator()
      .center([42.5, 22.0])
      .scale(820)
      .translate([width / 2, height / 2 + 8]);

    const pg = geoPath().projection(proj);
    return { countries: all.features, pathGen: pg, projection: proj };
  }, []);

  const marketsByIso = useMemo(() => {
    const map = new Map<string, OperatingMarket>();
    for (const m of markets) map.set(m.isoNumeric, m);
    return map;
  }, [markets]);

  const activeMarket = markets.find((m) => m.id === selectedId) ?? agentMarkets[0] ?? hq;

  const totalProjects = agentMarkets.reduce((acc, m) => acc + m.projectsCount, 0);
  const totalAgents = agentMarkets.reduce((acc, m) => acc + m.agentsCount, 0);

  const buildArcPath = (from: [number, number], to: [number, number]) => {
    const p1 = projection(from);
    const p2 = projection(to);
    if (!p1 || !p2) return '';
    const midX = (p1[0] + p2[0]) / 2;
    const midY = (p1[1] + p2[1]) / 2 - Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) * 0.22;
    return `M ${p1[0]} ${p1[1]} Q ${midX} ${midY} ${p2[0]} ${p2[1]}`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* لوحة الخريطة التفاعلية */}
      <div className="lg:col-span-8 rounded-[26px] bg-gradient-to-br from-[#0B172B] via-[#0F1F38] to-[#152A4A] border border-white/10 p-4 sm:p-5 relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <span className="w-2 h-2 rounded-full bg-[#34D399]" />
            <span>خريطة الانتشار والتوريد</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-white/70">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C69C4E]" />
              المقر الرئيسي (أبوظبي)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0F8A65]" />
              دول الوكلاء والمشاريع
            </span>
          </div>
        </div>

        <div className="w-full overflow-hidden mt-2">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="خريطة انتشار نيكسورا في الإمارات وسوريا واليمن والسودان وإثيوبيا"
          >
            {/* الدول */}
            <g>
              {countries.map((geo, idx) => {
                const iso = String(geo.id ?? '').padStart(3, '0');
                const mkt = marketsByIso.get(iso);
                const isSelected = mkt && mkt.id === selectedId;
                const d = pathGen(geo);
                if (!d) return null;

                let fill = 'rgba(255,255,255,0.06)';
                let stroke = 'rgba(255,255,255,0.12)';
                if (mkt?.role === 'hq') {
                  fill = isSelected ? '#DFB565' : 'rgba(198,156,78,0.65)';
                  stroke = '#F5DCA8';
                } else if (mkt?.role === 'agent') {
                  fill = isSelected ? '#14A378' : 'rgba(15,138,101,0.52)';
                  stroke = isSelected ? '#6EE7B7' : 'rgba(110,231,183,0.45)';
                }

                return (
                  <path
                    key={iso + '-' + String((geo.properties as { name?: string } | null)?.name ?? idx)}
                    d={d}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={mkt ? (isSelected ? 1.8 : 1.1) : 0.6}
                    className={cn(mkt && 'cursor-pointer transition-colors duration-200')}
                    onClick={() => mkt && setSelectedId(mkt.id)}
                    onMouseEnter={() => mkt && setSelectedId(mkt.id)}
                  />
                );
              })}
            </g>

            {/* مسارات التوريد المنحنية من أبوظبي إلى كل دولة */}
            {hq && (
              <g pointerEvents="none">
                {agentMarkets.map((mkt) => {
                  const isActive = mkt.id === selectedId;
                  return (
                    <path
                      key={`arc-${mkt.id}`}
                      d={buildArcPath(hq.coordinates, mkt.coordinates)}
                      fill="none"
                      stroke={isActive ? '#E8C984' : 'rgba(198,156,78,0.45)'}
                      strokeWidth={isActive ? 2.2 : 1.25}
                      strokeDasharray={isActive ? 'none' : '4 5'}
                    />
                  );
                })}
              </g>
            )}

            {/* نقاط المدن والتسميات */}
            {markets.map((mkt) => {
              const pt = projection(mkt.coordinates);
              if (!pt) return null;
              const isSelected = mkt.id === selectedId;
              const isHq = mkt.role === 'hq';
              const dotColor = isHq ? '#C69C4E' : '#34D399';
              return (
                <g
                  key={`pin-${mkt.id}`}
                  transform={`translate(${pt[0]}, ${pt[1]})`}
                  className="cursor-pointer"
                  onClick={() => setSelectedId(mkt.id)}
                  onMouseEnter={() => setSelectedId(mkt.id)}
                >
                  {(isSelected || isHq) && (
                    <circle
                      r={isSelected ? 16 : 12}
                      fill={dotColor}
                      fillOpacity={0.22}
                    >
                      <animate attributeName="r" values="8;18;8" dur="2.6s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.7;0.1;0.7" dur="2.6s" repeatCount="indefinite" />
                    </circle>
                  )}
                  <circle r={isHq ? 6.5 : 5.5} fill={dotColor} stroke="#0B172B" strokeWidth={2} />
                  <g transform={`translate(0, ${mkt.id === 'mkt_ethiopia' ? 20 : -14})`}>
                    <rect
                      x={isHq ? -32 : -26}
                      y={-12}
                      width={isHq ? 64 : 52}
                      height={19}
                      rx={9.5}
                      fill="rgba(9,20,38,0.88)"
                      stroke={isSelected ? dotColor : 'rgba(255,255,255,0.2)'}
                      strokeWidth={1}
                    />
                    <text
                      textAnchor="middle"
                      y={1}
                      fill="#FFFFFF"
                      fontSize="10.5"
                      fontWeight="700"
                      style={{ fontFamily: 'Thmanyah Sans, sans-serif' }}
                    >
                      {isHq ? 'أبوظبي' : mkt.nameAr}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>

        {/* شريط اختيار سريع للدول (مثالي للجوال) */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-3 border-t border-white/10">
          {markets.map((mkt) => {
            const active = mkt.id === selectedId;
            return (
              <button
                key={mkt.id}
                type="button"
                onClick={() => setSelectedId(mkt.id)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors',
                  active
                    ? mkt.role === 'hq'
                      ? 'bg-[#C69C4E] text-[#0F1F38]'
                      : 'bg-[#0F8A65] text-white'
                    : 'bg-white/8 text-white/75 hover:bg-white/16'
                )}
              >
                {mkt.role === 'hq' ? 'أبوظبي (المقر)' : mkt.nameAr}
              </button>
            );
          })}
        </div>
      </div>

      {/* بطاقة تفاصيل الدولة المختارة + الإجماليات */}
      <div className="lg:col-span-4 flex flex-col gap-4">
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-[#F7F8FA] border border-[#E6E9EF] p-3.5 text-center">
            <div className="text-xl font-black text-[#0F1F38] tabular-nums">{totalProjects}</div>
            <div className="text-[10px] text-[#6B7280] mt-0.5">مشروع</div>
          </div>
          <div className="rounded-2xl bg-[#F7F8FA] border border-[#E6E9EF] p-3.5 text-center">
            <div className="text-xl font-black text-[#0F8A65] tabular-nums">{totalAgents}</div>
            <div className="text-[10px] text-[#6B7280] mt-0.5">وكيل معتمد</div>
          </div>
          <div className="rounded-2xl bg-[#F7F8FA] border border-[#E6E9EF] p-3.5 text-center">
            <div className="text-xl font-black text-[#C69C4E] tabular-nums">4</div>
            <div className="text-[10px] text-[#6B7280] mt-0.5">دول تشغيل</div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeMarket && (
            <motion.div
              key={activeMarket.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="flex-1 rounded-[24px] bg-white border border-[#E6E9EF] p-6 flex flex-col justify-between gap-5 shadow-xs"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold',
                      activeMarket.role === 'hq'
                        ? 'bg-[#F9F3E6] text-[#8F6B28]'
                        : 'bg-[#E7F5F0] text-[#0C7455]'
                    )}
                  >
                    {activeMarket.role === 'hq' ? (
                      <Building2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                    ) : (
                      <MapPin className="w-3.5 h-3.5" strokeWidth={1.75} />
                    )}
                    {activeMarket.role === 'hq' ? 'المقر الرئيسي' : 'سوق تشغيل نشط'}
                  </span>
                  <span className="text-[11px] font-semibold text-[#6B7280]">
                    {activeMarket.capacityLabel}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-[#0F1F38]">{activeMarket.nameAr}</h3>
                  <p className="text-xs font-medium text-[#0F8A65] mt-0.5">{activeMarket.cityLabel}</p>
                </div>

                <p className="text-xs sm:text-sm text-[#4B5563] leading-7">{activeMarket.summary}</p>
              </div>

              {activeMarket.role === 'agent' ? (
                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#E6E9EF]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#EEF2F7] text-[#0F1F38] flex items-center justify-center shrink-0">
                      <SunMedium className="w-4 h-4" strokeWidth={1.75} />
                    </div>
                    <div>
                      <div className="text-base font-black text-[#0F1F38] tabular-nums">
                        {activeMarket.projectsCount}
                      </div>
                      <div className="text-[10px] text-[#6B7280]">مشروع توريد</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#E7F5F0] text-[#0F8A65] flex items-center justify-center shrink-0">
                      <Users className="w-4 h-4" strokeWidth={1.75} />
                    </div>
                    <div>
                      <div className="text-base font-black text-[#0F8A65] tabular-nums">
                        {activeMarket.agentsCount}
                      </div>
                      <div className="text-[10px] text-[#6B7280]">وكلاء ميدانيون</div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="pt-4 border-t border-[#E6E9EF] text-xs text-[#6B7280]">
                  الانطلاق: <strong className="text-[#0F1F38]">عام 2025</strong> • تنسيق الشحنات والعقود إلى جميع الوكلاء في المنطقة.
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
