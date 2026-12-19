import React, { useEffect, useMemo, useRef, useState } from 'react';
import { geoGraticule10, geoOrthographic, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';
import { AnimatePresence, motion } from 'motion/react';
import { Building2, Compass, RotateCcw } from 'lucide-react';
import type { OperatingMarket } from '../../types/nexora';
import { cn } from '../../utils/format';

// حدود المنطقة الافتراضية: من تركيا شمالاً (42°N) إلى جزر القمر جنوباً (-13°S)
// ومن ليبيا غرباً (9°E) إلى الإمارات/عُمان شرقاً (60°E)
const DEFAULT_ROTATION: [number, number, number] = [-36.5, -14.5, 0];
const DEFAULT_SCALE = 680;
const MIN_LNG_ROT = -62; // شرقاً
const MAX_LNG_ROT = -12; // غرباً (ليبيا)
const MIN_LAT_ROT = -38; // شمالاً (تركيا)
const MAX_LAT_ROT = 12; // جنوباً (جزر القمر)

// نقطة مرجعية لجزر القمر (غير ظاهرة بوضوح في countries-110m لصغرها)
const COMOROS_COORDS: [number, number] = [43.33, -11.65];

export const SolarOperationsMap: React.FC<{ markets: OperatingMarket[] }> = ({ markets }) => {
  const hq = markets.find((m) => m.role === 'hq') ?? markets[0];
  const channels = markets.filter((m) => m.role === 'agent');

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [rotation, setRotation] = useState<[number, number, number]>(DEFAULT_ROTATION);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; rot: [number, number, number] } | null>(null);

  const width = 920;
  const height = 560;

  useEffect(() => {
    const onScroll = () => setHoveredId(null);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const countries = useMemo(() => {
    const topo = worldAtlas as unknown as Topology<{ countries: GeometryCollection }>;
    return feature(topo, topo.objects.countries).features;
  }, []);

  const graticule = useMemo(() => geoGraticule10(), []);

  const { projection, pathGen } = useMemo(() => {
    const proj = geoOrthographic()
      .rotate(rotation)
      .scale(DEFAULT_SCALE)
      .translate([width / 2, height / 2 + 12])
      .clipAngle(90);
    return { projection: proj, pathGen: geoPath().projection(proj) };
  }, [rotation]);

  const marketsByIso = useMemo(() => {
    const map = new Map<string, OperatingMarket>();
    for (const m of markets) map.set(m.isoNumeric, m);
    return map;
  }, [markets]);

  // التحقق أن النقطة على الوجه المرئي من الكرة الأرضية
  const isVisibleOnGlobe = (coords: [number, number]) => {
    const centerLng = -rotation[0];
    const centerLat = -rotation[1];
    const dLng = ((coords[0] - centerLng) * Math.PI) / 180;
    const lat1 = (centerLat * Math.PI) / 180;
    const lat2 = (coords[1] * Math.PI) / 180;
    const cosAngle = Math.sin(lat1) * Math.sin(lat2) + Math.cos(lat1) * Math.cos(lat2) * Math.cos(dLng);
    return cosAngle > 0.05;
  };

  const activeMarket = hoveredId ? markets.find((m) => m.id === hoveredId) ?? null : null;
  const activePoint =
    activeMarket && isVisibleOnGlobe(activeMarket.coordinates)
      ? projection(activeMarket.coordinates)
      : null;

  const comorosPoint = isVisibleOnGlobe(COMOROS_COORDS) ? projection(COMOROS_COORDS) : null;

  const buildArcPath = (from: [number, number], to: [number, number]) => {
    const geoLine = {
      type: 'LineString' as const,
      coordinates: [from, to],
    };
    return pathGen(geoLine) ?? '';
  };

  const labelOffsets: Record<string, { dx: number; dy: number; anchor: 'start' | 'end' }> = {
    mkt_uae: { dx: 12, dy: -10, anchor: 'start' },
    mkt_yemen: { dx: 12, dy: 14, anchor: 'start' },
    mkt_syria: { dx: -12, dy: -10, anchor: 'end' },
    mkt_sudan: { dx: -12, dy: -8, anchor: 'end' },
    mkt_ethiopia: { dx: 12, dy: 15, anchor: 'start' },
  };

  // تدوير الكرة الأرضية بالسحب ضمن نطاق مريح (تركيا ↔ جزر القمر، ليبيا ↔ الإمارات/عُمان)
  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    setIsDragging(true);
    setHoveredId(null);
    dragStartRef.current = { x: e.clientX, y: e.clientY, rot: [...rotation] as [number, number, number] };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const nextLng = Math.max(MIN_LNG_ROT, Math.min(MAX_LNG_ROT, dragStartRef.current.rot[0] + dx * 0.22));
    const nextLat = Math.max(MIN_LAT_ROT, Math.min(MAX_LAT_ROT, dragStartRef.current.rot[1] - dy * 0.22));
    setRotation([nextLng, nextLat, 0]);
  };

  const onPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    setIsDragging(false);
    dragStartRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // صامت
    }
  };

  const isMoved =
    Math.abs(rotation[0] - DEFAULT_ROTATION[0]) > 1 ||
    Math.abs(rotation[1] - DEFAULT_ROTATION[1]) > 1;

  return (
    <div
      className="rounded-[28px] bg-[#0A1424] border border-white/10 overflow-hidden shadow-[0_30px_80px_-24px_rgba(9,20,38,0.5)] relative"
      onMouseLeave={() => setHoveredId(null)}
    >
      {/* إضاءة محيطية ناعمة */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_45%,rgba(15,138,101,0.18),transparent_55%),radial-gradient(circle_at_75%_30%,rgba(198,156,78,0.14),transparent_42%)]" />

      <div className="relative z-10 p-4 sm:p-6">
        {/* شريط علوي رفيع وهادئ */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/60 mb-2">
          <span>اسحب الكرة الأرضية للدوران حول المنطقة • اضغط على دولة لعرض بياناتها</span>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#C69C4E]" />
              أبوظبي (المقر)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#34D399]" />
              قنوات حالية
            </span>
            {isMoved && (
              <button
                type="button"
                onClick={() => setRotation(DEFAULT_ROTATION)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white text-[10px] font-semibold transition-colors"
              >
                <RotateCcw className="w-3 h-3" strokeWidth={1.8} />
                إعادة ضبط
              </button>
            )}
          </div>
        </div>

        {/* الكرة الأرضية التفاعلية */}
        <div className="relative w-full">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className={cn(
              'w-full h-auto block select-none touch-none',
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            )}
            role="img"
            aria-label="كرة أرضية تفاعلية لانتشار نيكسورا من تركيا شمالاً حتى جزر القمر جنوباً ومن ليبيا غرباً حتى أبوظبي شرقاً"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <defs>
              <radialGradient id="nxGlobeOcean" cx="42%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#162D52" />
                <stop offset="65%" stopColor="#0C1B33" />
                <stop offset="100%" stopColor="#071020" />
              </radialGradient>
              <filter id="nxSoftGlow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* جسم الكرة الأرضية */}
            <path
              d={pathGen({ type: 'Sphere' }) ?? ''}
              fill="url(#nxGlobeOcean)"
              stroke="rgba(148,163,184,0.28)"
              strokeWidth={1.2}
            />

            {/* خطوط الطول والعرض الخافتة */}
            <path
              d={pathGen(graticule) ?? ''}
              fill="none"
              stroke="rgba(148,163,184,0.08)"
              strokeWidth={0.6}
            />

            {/* الدول (غير مقتصة — كل الحدود بين تركيا وجزر القمر وليبيا والإمارات ظاهرة) */}
            <g>
              {countries.map((geo, idx) => {
                const iso = String(geo.id ?? '').padStart(3, '0');
                const mkt = marketsByIso.get(iso);
                const isActive = mkt && mkt.id === hoveredId;
                const d = pathGen(geo);
                if (!d) return null;

                let fill = 'rgba(255,255,255,0.05)';
                let stroke = 'rgba(148,163,184,0.2)';
                if (mkt?.role === 'hq') {
                  fill = isActive ? 'rgba(198,156,78,0.58)' : 'rgba(198,156,78,0.34)';
                  stroke = 'rgba(232,201,132,0.92)';
                } else if (mkt?.role === 'agent') {
                  fill = isActive ? 'rgba(15,138,101,0.54)' : 'rgba(15,138,101,0.28)';
                  stroke = isActive ? 'rgba(110,231,183,0.95)' : 'rgba(52,211,153,0.55)';
                } else if (['792', '434', '818', '682', '512', '400', '368', '404', '706', '834', '262', '232'].includes(iso)) {
                  // إبراز خافت للدول الإقليمية المجاورة (تركيا، ليبيا، مصر، السعودية، عُمان، كينيا...)
                  fill = 'rgba(255,255,255,0.085)';
                  stroke = 'rgba(148,163,184,0.26)';
                }

                return (
                  <path
                    key={iso + '-' + idx}
                    d={d}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={mkt ? (isActive ? 1.5 : 1) : 0.55}
                    className={cn(mkt && 'cursor-pointer transition-colors duration-200')}
                    onMouseEnter={() => !isDragging && mkt && setHoveredId(mkt.id)}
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

            {/* علامة خفيفة لجزر القمر (الحد الجنوبي للنطاق) */}
            {comorosPoint && (
              <g transform={`translate(${comorosPoint[0]}, ${comorosPoint[1]})`} pointerEvents="none">
                <circle r={2.5} fill="rgba(255,255,255,0.45)" />
                <text
                  x={8}
                  y={3}
                  fill="rgba(255,255,255,0.45)"
                  fontSize="9.5"
                  style={{ fontFamily: 'Thmanyah Sans, sans-serif' }}
                >
                  جزر القمر
                </text>
              </g>
            )}

            {/* أقواس التوريد الجيوديسية الحقيقية على سطح الكرة */}
            {hq && (
              <g pointerEvents="none">
                {channels.map((mkt, i) => {
                  const d = buildArcPath(hq.coordinates, mkt.coordinates);
                  if (!d) return null;
                  const highlight = mkt.id === hoveredId || hoveredId === hq.id;
                  return (
                    <g key={`arc-${mkt.id}`}>
                      <path
                        d={d}
                        fill="none"
                        stroke={highlight ? 'rgba(232,201,132,0.45)' : 'rgba(52,211,153,0.22)'}
                        strokeWidth={highlight ? 2 : 1.3}
                      />
                      <motion.path
                        d={d}
                        fill="none"
                        stroke={highlight ? '#E8C984' : '#34D399'}
                        strokeWidth={highlight ? 2.4 : 1.5}
                        strokeLinecap="round"
                        initial={{ pathLength: 0.28, pathOffset: 0, opacity: 0 }}
                        animate={{ pathOffset: [0, 1], opacity: [0, 1, 1, 0] }}
                        transition={{
                          duration: 2.6 + i * 0.4,
                          repeat: Infinity,
                          ease: 'easeInOut',
                          delay: i * 0.5,
                        }}
                      />
                    </g>
                  );
                })}
              </g>
            )}

            {/* نقاط المقر والقنوات الأربع */}
            {markets.map((mkt) => {
              if (!isVisibleOnGlobe(mkt.coordinates)) return null;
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
                  onMouseEnter={() => !isDragging && setHoveredId(mkt.id)}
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
                    fill={isActive ? '#FFFFFF' : 'rgba(255,255,255,0.9)'}
                    fontSize={isHq ? '13.5' : '12.5'}
                    fontWeight={isActive || isHq ? '700' : '600'}
                    style={{
                      fontFamily: 'Thmanyah Sans, sans-serif',
                      textShadow: '0 2px 10px rgba(7,16,32,0.98)',
                    }}
                  >
                    {isHq ? 'أبوظبي' : mkt.nameAr}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* البطاقة المنبثقة الصغيرة عند التمرير/الضغط */}
          <AnimatePresence>
            {activeMarket && activePoint && !isDragging && (
              <motion.div
                key={activeMarket.id}
                initial={{ opacity: 0, scale: 0.88, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 6 }}
                transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                style={{
                  left: `${Math.min(78, Math.max(22, (activePoint[0] / width) * 100))}%`,
                  top: `${Math.min(74, Math.max(18, (activePoint[1] / height) * 100))}%`,
                  transform: 'translate(-50%, -118%)',
                }}
                className="pointer-events-none absolute z-20 w-[210px] sm:w-[235px] rounded-2xl bg-[#0F1F38]/92 backdrop-blur-xl border border-white/18 p-3.5 shadow-[0_20px_48px_-10px_rgba(0,0,0,0.6)] text-white space-y-1.5"
              >
                <div className="flex items-center gap-1 text-[10px] font-bold">
                  {activeMarket.role === 'hq' ? (
                    <span className="inline-flex items-center gap-1 text-[#E8C984]">
                      <Building2 className="w-3 h-3" strokeWidth={1.8} />
                      المقر الرئيسي
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[#34D399]">
                      <Compass className="w-3 h-3" strokeWidth={1.8} />
                      قناة توريد مفتوحة
                    </span>
                  )}
                </div>
                <div className="text-xs sm:text-sm font-bold">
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
