import { useState } from 'react';
import type { ClassifiedWard, QuadrantCutoffs } from '../types';
import { QUADRANT_META } from '../types';
import { fmt } from '../lib/format';

interface BenchmarkPlotProps {
  wards: ClassifiedWard[];
  cutoffs: QuadrantCutoffs;
  periodDays: number;
}

export default function BenchmarkPlot({ wards, cutoffs, periodDays }: BenchmarkPlotProps) {
  const [hoveredWard, setHoveredWard] = useState<ClassifiedWard | null>(null);

  if (wards.length === 0) {
    return (
      <div className="panel p-12 text-center text-slate-400">
        داده‌ای برای ترسیم نمودار موجود نیست. لطفاً از پنل بالا داده وارد کنید یا نمونه بارگذاری نمایید.
      </div>
    );
  }

  // SVG dimensions & padding
  const width = 640;
  const height = 480;
  const margin = { top: 40, right: 40, bottom: 60, left: 60 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;

  // Max scale bounds (with safety margins)
  const maxBor = Math.max(120, ...wards.map(w => w.bor * 1.1), cutoffs.borMean * 1.5);
  const maxBto = Math.max(120, ...wards.map(w => w.bto * 1.3), cutoffs.btoMean * 1.5);

  const scaleX = (bor: number) => margin.left + (Math.min(bor, maxBor) / maxBor) * plotWidth;
  const scaleY = (bto: number) => margin.top + plotHeight - (Math.min(bto, maxBto) / maxBto) * plotHeight;

  // Mean cutoff lines coordinates
  const meanX = scaleX(cutoffs.borMean);
  const meanY = scaleY(cutoffs.btoMean);

  return (
    <div className="panel p-6 space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-[var(--color-line)] pb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            نمودار چهارگانه پابن-لاسلو (Pabon Lasso Scatter Plot)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            محور افقی: درصد اشغال تخت (BOR٪) | محور عمودی: نرخ گردش تخت (BTO) | خطوط تقاطع: میانگین کل
          </p>
        </div>
        <div className="text-xs px-3 py-1 rounded bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900">
          دوره ارزیابی: {periodDays} روز
        </div>
      </div>

      <div className="relative w-full overflow-x-auto flex justify-center bg-slate-50/50 dark:bg-slate-900/40 rounded-xl p-4 border border-[var(--color-line)]">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-[640px] h-auto select-none">
          {/* Quadrant Background Fills */}
          {/* Q3: Top-Left (Low BOR, High BTO) */}
          <rect x={margin.left} y={margin.top} width={meanX - margin.left} height={meanY - margin.top} fill="rgba(14, 165, 233, 0.04)" />
          {/* Q4: Top-Right (High BOR, High BTO - Optimal) */}
          <rect x={meanX} y={margin.top} width={width - margin.right - meanX} height={meanY - margin.top} fill="rgba(16, 185, 129, 0.06)" />
          {/* Q1: Bottom-Left (Low BOR, Low BTO) */}
          <rect x={margin.left} y={meanY} width={meanX - margin.left} height={height - margin.bottom - meanY} fill="rgba(239, 68, 68, 0.04)" />
          {/* Q2: Bottom-Right (High BOR, Low BTO) */}
          <rect x={meanX} y={meanY} width={width - margin.right - meanX} height={height - margin.bottom - meanY} fill="rgba(245, 158, 11, 0.04)" />

          {/* Grid lines & Ticks */}
          {[0, 25, 50, 75, 100].map(val => {
            if (val > maxBor) return null;
            const x = scaleX(val);
            return (
              <g key={`xtick-${val}`}>
                <line x1={x} y1={margin.top} x2={x} y2={height - margin.bottom} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" />
                <text x={x} y={height - margin.bottom + 18} textAnchor="middle" className="text-[10px] fill-slate-400 font-mono">
                  {val}%
                </text>
              </g>
            );
          })}

          {[0, Math.round(maxBto * 0.25), Math.round(maxBto * 0.5), Math.round(maxBto * 0.75), Math.round(maxBto)].map(val => {
            const y = scaleY(val);
            return (
              <g key={`ytick-${val}`}>
                <line x1={margin.left} y1={y} x2={width - margin.right} y2={y} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" />
                <text x={margin.left - 10} y={y + 4} textAnchor="end" className="text-[10px] fill-slate-400 font-mono">
                  {val}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line x1={margin.left} y1={height - margin.bottom} x2={width - margin.right} y2={height - margin.bottom} stroke="currentColor" className="text-slate-400" strokeWidth="1.5" />
          <line x1={margin.left} y1={margin.top} x2={margin.left} y2={height - margin.bottom} stroke="currentColor" className="text-slate-400" strokeWidth="1.5" />

          {/* Axis Labels */}
          <text x={margin.left + plotWidth / 2} y={height - 15} textAnchor="middle" className="text-xs font-medium fill-slate-600 dark:text-slate-300">
            درصد اشغال تخت (BOR ٪)
          </text>
          <text transform={`translate(18, ${margin.top + plotHeight / 2}) rotate(-90)`} textAnchor="middle" className="text-xs font-medium fill-slate-600 dark:text-slate-300">
            نرخ گردش تخت (BTO)
          </text>

          {/* Mean Cutoff Reference Lines */}
          <line x1={meanX} y1={margin.top} x2={meanX} y2={height - margin.bottom} stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="5 5" />
          <line x1={margin.left} y1={meanY} x2={width - margin.right} y2={meanY} stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="5 5" />

          {/* Cutoff labels */}
          <text x={meanX + 4} y={margin.top + 12} className="text-[10px] fill-rose-600 dark:fill-rose-400 font-mono font-semibold">
            میانگین BOR: {fmt(cutoffs.borMean)}%
          </text>
          <text x={width - margin.right - 4} y={meanY - 6} textAnchor="end" className="text-[10px] fill-rose-600 dark:fill-rose-400 font-mono font-semibold">
            میانگین BTO: {fmt(cutoffs.btoMean)}
          </text>

          {/* Ward Bubbles */}
          {wards.map(ward => {
            const cx = scaleX(ward.bor);
            const cy = scaleY(ward.bto);
            const isHovered = hoveredWard?.id === ward.id;

            // Quadrant color mapping
            const colorMap = {
              Q1: '#ef4444', // Red
              Q2: '#f59e0b', // Amber
              Q3: '#0ea5e9', // Sky
              Q4: '#10b981', // Emerald
            };
            const fillColor = colorMap[ward.quadrant];

            return (
              <g key={ward.id} className="cursor-pointer transition-transform" onMouseEnter={() => setHoveredWard(ward)} onMouseLeave={() => setHoveredWard(null)}>
                {/* Glow ring on hover */}
                {isHovered && <circle cx={cx} cy={cy} r={14} fill={fillColor} opacity={0.3} className="animate-pulse" />}
                {/* Main Ward Node */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 9 : 7}
                  fill={fillColor}
                  stroke="#ffffff"
                  strokeWidth="2"
                  className="transition-all duration-200 shadow-md"
                />

                {/* Ward label abbreviation / short text */}
                <text x={cx} y={cy - 12} textAnchor="middle" className={`text-[10px] font-bold ${isHovered ? 'fill-slate-900 dark:fill-white font-black scale-110' : 'fill-slate-700 dark:fill-slate-300'}`}>
                  {ward.label.length > 10 ? ward.label.substring(0, 8) + '…' : ward.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Floating Tooltip card */}
        {hoveredWard && (
          <div className="absolute bottom-6 right-6 z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur border border-slate-200 dark:border-slate-700 p-3 rounded-xl shadow-xl max-w-xs text-xs space-y-1 animate-in fade-in zoom-in-95 duration-150">
            <div className="font-bold text-slate-900 dark:text-slate-100 flex items-center justify-between gap-2">
              <span>{hoveredWard.label}</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold text-white bg-slate-700`}>
                {hoveredWard.quadrant} - {QUADRANT_META[hoveredWard.quadrant].titleFa}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-mono">
              <div>BOR: <span className="font-bold text-slate-900 dark:text-slate-100">{fmt(hoveredWard.bor)}%</span></div>
              <div>BTO: <span className="font-bold text-slate-900 dark:text-slate-100">{fmt(hoveredWard.bto)}</span></div>
              <div>ALOS: <span className="font-bold text-slate-900 dark:text-slate-100">{fmt(hoveredWard.alos)} روز</span></div>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
              {QUADRANT_META[hoveredWard.quadrant].interpretationFa}

            </p>
          </div>
        )}
      </div>
    </div>
  );
}
