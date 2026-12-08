import { useState } from 'react';

/**
 * Lightweight interactive SVG Bar Chart with hover tooltip.
 */
export function BarChartCard({ title, subtitle, data = [], valueSuffix = '', barColor = 'url(#purpleBar)' }) {
  const [hovered, setHovered] = useState(null);
  const maxVal = Math.max(1, ...data.map((d) => Number(d.value) || 0));

  return (
    <div className="glass-card p-5">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-white">{title}</h3>
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
        {hovered !== null && data[hovered] && (
          <div className="rounded-lg bg-navy-800 border border-purple-500/40 px-2.5 py-1 text-xs text-purple-200 font-medium">
            {data[hovered].label}: {data[hovered].value}
            {valueSuffix}
          </div>
        )}
      </div>

      {data.length === 0 ? (
        <p className="text-sm text-slate-500 py-8 text-center">No chart data available.</p>
      ) : (
        <div className="w-full overflow-x-auto">
          <svg viewBox={`0 0 ${Math.max(360, data.length * 68)} 190`} className="w-full h-48 min-w-[320px]">
            <defs>
              <linearGradient id="purpleBar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a855f7" />
                <stop offset="100%" stopColor="#4f46e5" />
              </linearGradient>
              <linearGradient id="emeraldBar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#34d399" />
                <stop offset="100%" stopColor="#059669" />
              </linearGradient>
            </defs>

            {/* Horizontal grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((step) => {
              const y = 20 + (1 - step) * 125;
              return (
                <line
                  key={step}
                  x1="12"
                  x2={Math.max(348, data.length * 68 - 12)}
                  y1={y}
                  y2={y}
                  stroke="#1e293b"
                  strokeDasharray="3 3"
                />
              );
            })}

            {data.map((item, idx) => {
              const val = Number(item.value) || 0;
              const barHeight = Math.max(4, (val / maxVal) * 125);
              const slotWidth = Math.max(58, (Math.max(360, data.length * 68) - 24) / data.length);
              const barWidth = Math.min(34, slotWidth * 0.55);
              const x = 12 + idx * slotWidth + (slotWidth - barWidth) / 2;
              const y = 145 - barHeight;

              return (
                <g
                  key={item.label + idx}
                  onMouseEnter={() => setHovered(idx)}
                  onMouseLeave={() => setHovered(null)}
                  className="cursor-pointer"
                >
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barHeight}
                    rx="6"
                    fill={barColor}
                    opacity={hovered === null || hovered === idx ? 1 : 0.55}
                    className="transition-opacity duration-150"
                  />
                  <text
                    x={x + barWidth / 2}
                    y={y - 6}
                    textAnchor="middle"
                    className="fill-slate-300 text-[10px] font-medium"
                  >
                    {val}
                    {valueSuffix}
                  </text>
                  <text
                    x={x + barWidth / 2}
                    y={168}
                    textAnchor="middle"
                    className="fill-slate-400 text-[10px]"
                  >
                    {String(item.label).slice(0, 10)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
}

/**
 * Lightweight SVG Donut Chart for distributions.
 */
export function DonutChartCard({ title, subtitle, segments = [] }) {
  const total = segments.reduce((acc, s) => acc + (Number(s.value) || 0), 0);
  const colors = ['#8b5cf6', '#38bdf8', '#34d399', '#f59e0b', '#f43f5e'];
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  let offset = 0;

  return (
    <div className="glass-card p-5">
      <h3 className="text-base font-semibold text-white">{title}</h3>
      {subtitle && <p className="text-xs text-slate-400 mt-0.5 mb-4">{subtitle}</p>}

      <div className="flex flex-col sm:flex-row items-center gap-6 mt-3">
        <div className="relative flex items-center justify-center shrink-0">
          <svg width="136" height="136" viewBox="0 0 136 136" className="-rotate-90">
            <circle cx="68" cy="68" r={radius} fill="none" stroke="#18244d" strokeWidth="16" />
            {total > 0 &&
              segments.map((seg, idx) => {
                const val = Number(seg.value) || 0;
                const dash = (val / total) * circumference;
                const el = (
                  <circle
                    key={seg.label}
                    cx="68"
                    cy="68"
                    r={radius}
                    fill="none"
                    stroke={seg.color || colors[idx % colors.length]}
                    strokeWidth="16"
                    strokeDasharray={`${dash} ${circumference - dash}`}
                    strokeDashoffset={-offset}
                    strokeLinecap="butt"
                  />
                );
                offset += dash;
                return el;
              })}
          </svg>
          <div className="absolute text-center">
            <p className="text-xl font-bold text-white">{total}</p>
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Total</p>
          </div>
        </div>

        <div className="flex-1 w-full space-y-2">
          {segments.map((seg, idx) => {
            const pct = total > 0 ? Math.round(((Number(seg.value) || 0) / total) * 100) : 0;
            return (
              <div key={seg.label} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: seg.color || colors[idx % colors.length] }}
                  />
                  <span className="text-slate-300">{seg.label}</span>
                </div>
                <span className="font-semibold text-white">
                  {seg.value} <span className="text-slate-500">({pct}%)</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * Minimalist SVG Line & Area Trend Chart for Weekly / Monthly assessment performance.
 */
export function TrendLineChartCard({
  title,
  subtitle,
  data = [],
  valueSuffix = '%',
  headerRight = null
}) {
  const [hovered, setHovered] = useState(null);
  const width = 560;
  const height = 210;
  const padLeft = 38;
  const padRight = 18;
  const padTop = 20;
  const padBottom = 34;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const points = data.map((d, idx) => {
    const x =
      data.length === 1
        ? padLeft + innerW / 2
        : padLeft + (idx / (data.length - 1)) * innerW;
    const val = Math.min(100, Math.max(0, Number(d.value) || 0));
    const secVal =
      d.secondaryValue !== undefined
        ? Math.min(100, Math.max(0, Number(d.secondaryValue) || 0))
        : null;
    const y = padTop + (1 - val / 100) * innerH;
    const ySec = secVal !== null ? padTop + (1 - secVal / 100) * innerH : null;
    return { x, y, ySec, val, secVal, label: d.label, meta: d.meta };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} Z`
      : '';

  const secLinePath =
    points.length > 1 && points.every((p) => p.ySec !== null)
      ? points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.ySec.toFixed(1)}`).join(' ')
      : '';

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">{title}</h3>
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-3">
          {hovered !== null && points[hovered] && (
            <div className="rounded-lg border border-blue-500/30 bg-[#111a2e] px-2.5 py-1 text-xs font-mono text-blue-200">
              {points[hovered].meta ? `${points[hovered].meta}: ` : ''}
              {points[hovered].val}
              {valueSuffix}
              {points[hovered].secVal !== null ? ` • Acc ${points[hovered].secVal}%` : ''}
            </div>
          )}
          {headerRight}
        </div>
      </div>

      {data.length === 0 ? (
        <p className="text-sm text-slate-500 py-10 text-center">No assessment attempts recorded for this period.</p>
      ) : (
        <div className="w-full overflow-x-auto">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-52 min-w-[360px]">
            <defs>
              <linearGradient id="assessmentAreaBlue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {[0, 25, 50, 75, 100].map((tick) => {
              const y = padTop + (1 - tick / 100) * innerH;
              return (
                <g key={tick}>
                  <line
                    x1={padLeft}
                    x2={width - padRight}
                    y1={y}
                    y2={y}
                    stroke="#1e293b"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 3}
                    textAnchor="end"
                    className="fill-slate-500 text-[10px] font-mono"
                  >
                    {tick}%
                  </text>
                </g>
              );
            })}

            {points.length > 1 && (
              <path d={areaPath} fill="url(#assessmentAreaBlue)" />
            )}

            {secLinePath && (
              <path
                d={secLinePath}
                fill="none"
                stroke="#64748b"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
            )}

            {points.length > 1 && (
              <path
                d={linePath}
                fill="none"
                stroke="#3b82f6"
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {points.map((pt, idx) => (
              <g
                key={`${pt.label}-${idx}`}
                onMouseEnter={() => setHovered(idx)}
                onMouseLeave={() => setHovered(null)}
                className="cursor-pointer"
              >
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={hovered === idx ? 5.5 : 4}
                  fill="#0b1220"
                  stroke="#60a5fa"
                  strokeWidth="2"
                />
                {(points.length <= 7 ||
                  idx === 0 ||
                  idx === points.length - 1 ||
                  idx % Math.ceil(points.length / 6) === 0) && (
                  <text
                    x={pt.x}
                    y={height - 10}
                    textAnchor="middle"
                    className="fill-slate-400 text-[10px] font-mono"
                  >
                    {pt.label}
                  </text>
                )}
              </g>
            ))}
          </svg>
        </div>
      )}

      {data.length > 0 && (
        <div className="mt-2 flex items-center gap-5 text-[11px] text-slate-400 border-t border-slate-800/70 pt-2.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            Score (%)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-3 bg-slate-500" />
            Accuracy (%)
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * Clean Horizontal Subject Accuracy Visualization for Academic Analytics.
 */
export function SubjectAccuracyChartCard({ title, subtitle, items = [], benchmark = 65 }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-5">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">{title}</h3>
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
        <span className="text-[11px] font-mono text-slate-400">Benchmark: {benchmark}%</span>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-slate-500 py-8 text-center">No subject assessment data recorded yet.</p>
      ) : (
        <div className="space-y-3.5">
          {items.map((item) => {
            const pct = Math.min(100, Math.max(0, Number(item.value) || 0));
            const isBelow = pct < benchmark;
            return (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-200">{item.label}</span>
                  <div className="flex items-center gap-2 font-mono">
                    {item.meta && <span className="text-slate-500">{item.meta}</span>}
                    <span className={isBelow ? 'text-amber-300 font-semibold' : 'text-blue-300 font-semibold'}>
                      {pct}%
                    </span>
                  </div>
                </div>
                <div className="relative h-2 w-full rounded-full bg-slate-800/90 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isBelow ? 'bg-amber-500/80' : 'bg-blue-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
