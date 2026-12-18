import React, { useState, useRef } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { WorkspaceTab } from './workspace/WorkspaceNav';

interface SpecimenHeroSectionProps {
  onOpenWorkbench: (tab?: WorkspaceTab) => void;
}

const MATRIX_ROWS: Array<{ gene: string; cells: string[] }> = [
  {
    gene: 'APOE',
    cells: ['#6fbbf3', '#0b5a9a', '#0b5a9a', '#0b5a9a', '#1591EA', '#DBE9FA', '#e3ddd0', '#e3ddd0', '#e3ddd0', '#6fbbf3', '#0b5a9a', '#0b5a9a', '#0b5a9a', '#1591EA', '#DBE9FA', '#e3ddd0', '#e3ddd0', '#e3ddd0', '#6fbbf3', '#0b5a9a', '#0b5a9a', '#0b5a9a'],
  },
  {
    gene: 'TREM2',
    cells: ['#1591EA', '#1591EA', '#6fbbf3', '#6fbbf3', '#DBE9FA', '#DBE9FA', '#6fbbf3', '#6fbbf3', '#6fbbf3', '#6fbbf3', '#6fbbf3', '#6fbbf3', '#6fbbf3', '#6fbbf3', '#6fbbf3', '#6fbbf3', '#6fbbf3', '#6fbbf3', '#DBE9FA', '#DBE9FA', '#6fbbf3', '#6fbbf3'],
  },
  {
    gene: 'BIN1',
    cells: ['#DBE9FA', '#6fbbf3', '#1591EA', '#0b5a9a', '#1591EA', '#6fbbf3', '#DBE9FA', '#e3ddd0', '#e3ddd0', '#DBE9FA', '#6fbbf3', '#0b5a9a', '#0b5a9a', '#0b5a9a', '#6fbbf3', '#DBE9FA', '#e3ddd0', '#e3ddd0', '#DBE9FA', '#6fbbf3', '#1591EA', '#1591EA'],
  },
  {
    gene: 'CLU',
    cells: ['#0b5a9a', '#0b5a9a', '#0b5a9a', '#1591EA', '#DBE9FA', '#e3ddd0', '#e3ddd0', '#DBE9FA', '#6fbbf3', '#1591EA', '#1591EA', '#6fbbf3', '#6fbbf3', '#6fbbf3', '#1591EA', '#1591EA', '#1591EA', '#6fbbf3', '#DBE9FA', '#e3ddd0', '#e3ddd0', '#DBE9FA'],
  },
  {
    gene: 'PICALM',
    cells: ['#1591EA', '#6fbbf3', '#6fbbf3', '#6fbbf3', '#6fbbf3', '#6fbbf3', '#6fbbf3', '#DBE9FA', '#e3ddd0', '#e3ddd0', '#DBE9FA', '#1591EA', '#0b5a9a', '#0b5a9a', '#1591EA', '#6fbbf3', '#DBE9FA', '#DBE9FA', '#DBE9FA', '#6fbbf3', '#6fbbf3', '#DBE9FA'],
  },
  {
    gene: 'CD33',
    cells: ['#6fbbf3', '#1591EA', '#0b5a9a', '#0b5a9a', '#6fbbf3', '#DBE9FA', '#e3ddd0', '#e3ddd0', '#DBE9FA', '#6fbbf3', '#1591EA', '#6fbbf3', '#6fbbf3', '#6fbbf3', '#1591EA', '#0b5a9a', '#0b5a9a', '#1591EA', '#DBE9FA', '#e3ddd0', '#e3ddd0', '#DBE9FA'],
  },
  {
    gene: 'ABCA7',
    cells: ['#0b5a9a', '#0b5a9a', '#1591EA', '#DBE9FA', '#DBE9FA', '#DBE9FA', '#6fbbf3', '#6fbbf3', '#DBE9FA', '#e3ddd0', '#e3ddd0', '#DBE9FA', '#1591EA', '#0b5a9a', '#0b5a9a', '#1591EA', '#6fbbf3', '#6fbbf3', '#1591EA', '#1591EA', '#6fbbf3', '#DBE9FA'],
  },
  {
    gene: 'SORL1',
    cells: ['#1591EA', '#6fbbf3', '#6fbbf3', '#6fbbf3', '#1591EA', '#6fbbf3', '#e3ddd0', '#e3ddd0', '#e3ddd0', '#DBE9FA', '#6fbbf3', '#6fbbf3', '#6fbbf3', '#DBE9FA', '#6fbbf3', '#0b5a9a', '#0b5a9a', '#0b5a9a', '#1591EA', '#6fbbf3', '#6fbbf3', '#1591EA'],
  },
  {
    gene: 'MS4A6A',
    cells: ['#6fbbf3', '#1591EA', '#1591EA', '#6fbbf3', '#DBE9FA', '#e3ddd0', '#DBE9FA', '#6fbbf3', '#6fbbf3', '#DBE9FA', '#e3ddd0', '#e3ddd0', '#6fbbf3', '#1591EA', '#1591EA', '#6fbbf3', '#6fbbf3', '#6fbbf3', '#0b5a9a', '#0b5a9a', '#0b5a9a', '#6fbbf3'],
  },
];

const SHAP_BARS: Array<{ gene: string; side: 'right' | 'left'; leftPct: number; widthPct: number }> = [
  { gene: 'APOE', side: 'right', leftPct: 50, widthPct: 48.0 },
  { gene: 'TREM2', side: 'right', leftPct: 50, widthPct: 37.0 },
  { gene: 'BIN1', side: 'right', leftPct: 50, widthPct: 26.0 },
  { gene: 'ABCA7', side: 'right', leftPct: 50, widthPct: 15.5 },
  { gene: 'CD33', side: 'right', leftPct: 50, widthPct: 6.0 },
  { gene: 'SORL1', side: 'left', leftPct: 43.0, widthPct: 7.0 },
  { gene: 'CLU', side: 'left', leftPct: 33.5, widthPct: 16.5 },
  { gene: 'PICALM', side: 'left', leftPct: 21.0, widthPct: 29.0 },
];

const PLATES: Array<{ roman: string; label: string; tab: WorkspaceTab }> = [
  { roman: 'PLATE I', label: 'Expression', tab: 'analyze' },
  { roman: 'PLATE II', label: 'XGBoost', tab: 'analyze' },
  { roman: 'PLATE III', label: 'SHAP', tab: 'explain' },
  { roman: 'PLATE IV', label: 'Pathways', tab: 'pathways' },
  { roman: 'PLATE V', label: 'Docking', tab: 'docking' },
];

export const SpecimenHeroSection: React.FC<SpecimenHeroSectionProps> = ({ onOpenWorkbench }) => {
  const [hoveredGene, setHoveredGene] = useState<string | null>(null);
  const [activePlate, setActivePlate] = useState<number>(2); // Plate III (SHAP) active by default like B.dc.html
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: -400, y: -400 });
  const sectionRef = useRef<HTMLElement | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setMousePos({ x: -400, y: -400 })}
      className="relative w-full overflow-hidden border-b border-[#14120f]"
      style={{
        backgroundColor: '#F0EAD6',
        color: '#14120f',
        fontFamily: "'Fraunces', Georgia, serif",
      }}
    >
      {/* Subtle Cursor Specimen Lens Highlight (#DBE9FA soft sky tint following cursor) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle 280px at ${mousePos.x}px ${mousePos.y}px, rgba(219, 233, 250, 0.72), rgba(21, 145, 234, 0.06) 55%, transparent 80%)`,
        }}
      />

      <div className="relative z-10 max-w-[1280px] mx-auto px-5 sm:px-10 lg:px-14 pt-7 pb-10 space-y-8">
        {/* Top Specimen Header Rule */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#14120f] text-[11px] sm:text-xs tracking-wide"
          style={{ fontFamily: "'IBM Plex Mono', 'JetBrains Mono', monospace" }}
        >
          <span>NEUROLENS — A SPECIMEN PLATE</span>
          <span className="hidden sm:inline">EXPRESSION → ATTRIBUTION → TARGET</span>
          <span>{PLATES[activePlate].roman} OF V</span>
        </div>

        {/* Main Specimen Grid (Left: Headline + Matrix + Tree | Right: SHAP Attribution Card) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 9 Columns */}
          <div className="lg:col-span-9 space-y-7">
            {/* Giant Editorial Headline + Blue Squiggle */}
            <div className="space-y-4">
              <div className="relative inline-block">
                <h1 className="text-5xl sm:text-7xl xl:text-[104px] font-normal leading-[0.92] tracking-[-0.04em] text-[#14120f]">
                  Every prediction, <br className="hidden sm:block" />
                  <i className="italic" style={{ color: '#1591EA' }}>
                    dissected.
                  </i>
                </h1>
                <svg
                  className="w-56 sm:w-80 h-4 mt-2 sm:ml-4"
                  viewBox="0 0 360 18"
                  aria-hidden="true"
                >
                  <path
                    d="M2 12C60 2 120 16 180 8S300 4 358 10"
                    fill="none"
                    stroke="#1591EA"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <p className="text-base sm:text-xl leading-relaxed max-w-xl text-[#14120f]/90">
                A gene-expression matrix, read the way a naturalist reads a specimen: every column labelled, every feature accounted for.
              </p>
            </div>

            {/* FIG. 1 (Expression Matrix) + FIG. 2 (XGBoost Decision Tree) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-7 items-start pt-2">
              {/* FIG. 1 — Expression Matrix */}
              <div className="md:col-span-8 space-y-2.5 overflow-x-auto">
                <svg
                  viewBox="0 0 570 245"
                  className="w-full max-w-[570px] h-auto"
                  style={{ fontFamily: "'IBM Plex Mono', 'JetBrains Mono', monospace" }}
                  role="img"
                  aria-label="Gene by sample expression heatmap, illustrative"
                >
                  <defs>
                    <linearGradient id="specimen-lg">
                      <stop offset="0%" stopColor="#e3ddd0" />
                      <stop offset="50%" stopColor="#6fbbf3" />
                      <stop offset="100%" stopColor="#0b5a9a" />
                    </linearGradient>
                  </defs>

                  {MATRIX_ROWS.map((row, rowIdx) => {
                    const y = rowIdx * 22;
                    const isHovered = hoveredGene === row.gene;
                    const isDimmed = hoveredGene !== null && !isHovered;
                    return (
                      <g
                        key={row.gene}
                        onMouseEnter={() => setHoveredGene(row.gene)}
                        onMouseLeave={() => setHoveredGene(null)}
                        style={{
                          opacity: isDimmed ? 0.38 : 1,
                          transition: 'opacity 180ms ease',
                          cursor: 'pointer',
                        }}
                      >
                        <text
                          x="0"
                          y={y + 15}
                          fontSize="11"
                          fontWeight={isHovered ? '700' : '400'}
                          fill={isHovered ? '#1591EA' : '#14120f'}
                        >
                          {row.gene}
                        </text>
                        {row.cells.map((fill, colIdx) => (
                          <rect
                            key={`${row.gene}-${colIdx}`}
                            x={72 + colIdx * 22}
                            y={y}
                            width="20"
                            height="20"
                            fill={fill}
                            stroke={isHovered ? '#14120f' : 'none'}
                            strokeWidth={isHovered ? 0.75 : 0}
                          />
                        ))}
                      </g>
                    );
                  })}

                  <text x="72" y="224" fontSize="11" fill="#14120f">
                    low
                  </text>
                  <rect x="102" y="214" width="60" height="10" fill="url(#specimen-lg)" />
                  <text x="168" y="224" fontSize="11" fill="#14120f">
                    high expression · samples →
                  </text>
                </svg>

                <div
                  className="text-[11px] text-[#14120f]"
                  style={{ fontFamily: "'IBM Plex Mono', 'JetBrains Mono', monospace" }}
                >
                  FIG. 1 — Expression matrix (illustrative)
                </div>
              </div>

              {/* FIG. 2 — XGBoost Decision Tree */}
              <div className="md:col-span-4 space-y-2.5">
                <svg
                  viewBox="0 0 280 230"
                  className="w-full max-w-[280px] h-auto"
                  role="img"
                  aria-label="Boosted decision tree sketch"
                >
                  <line x1="140" y1="22" x2="70" y2="80" stroke="#14120f" strokeWidth="1.2" />
                  <line x1="140" y1="22" x2="210" y2="80" stroke="#14120f" strokeWidth="1.2" />
                  <line x1="70" y1="80" x2="35" y2="145" stroke="#14120f" strokeWidth="1.2" />
                  <line x1="70" y1="80" x2="105" y2="145" stroke="#14120f" strokeWidth="1.2" />
                  <line x1="210" y1="80" x2="175" y2="145" stroke="#14120f" strokeWidth="1.2" />
                  <line x1="210" y1="80" x2="245" y2="145" stroke="#14120f" strokeWidth="1.2" />
                  <circle cx="140" cy="22" r="7" fill="#1591EA" stroke="#14120f" />
                  <circle cx="70" cy="80" r="6" fill="#fff" stroke="#14120f" />
                  <circle cx="210" cy="80" r="6" fill="#1591EA" stroke="#14120f" />
                  <circle cx="35" cy="145" r="7.5" fill="#fff" stroke="#14120f" />
                  <circle cx="105" cy="145" r="7.5" fill="#1591EA" stroke="#14120f" />
                  <circle cx="175" cy="145" r="7.5" fill="#fff" stroke="#14120f" />
                  <circle cx="245" cy="145" r="7.5" fill="#1591EA" stroke="#14120f" />
                  <rect x="27" y="185" width="16" height="10" fill="#1591EA" />
                  <rect x="97" y="185" width="16" height="28" fill="#1591EA" />
                  <rect x="167" y="185" width="16" height="18" fill="#1591EA" />
                  <rect x="237" y="185" width="16" height="36" fill="#1591EA" />
                </svg>

                <div
                  className="text-[11px] text-[#14120f]"
                  style={{ fontFamily: "'IBM Plex Mono', 'JetBrains Mono', monospace" }}
                >
                  FIG. 2 — XGBoost: one tree of many, leaf weights in blue
                </div>

                <p className="text-[15px] italic leading-snug text-[#14120f]/90">
                  Scroll, and the matrix folds column by column into the neural tree below.
                </p>
              </div>
            </div>
          </div>

          {/* Right 3 Columns — FIG. 3 SHAP Attribution Box */}
          <aside className="lg:col-span-3 border border-[#14120f] p-4 sm:p-5 flex flex-col gap-1.5 min-h-[420px] lg:min-h-[540px] bg-[#F0EAD6]/80">
            <div
              className="text-xs font-bold tracking-wide"
              style={{ fontFamily: "'IBM Plex Mono', 'JetBrains Mono', monospace" }}
            >
              FIG. 3 — SHAP ATTRIBUTION
            </div>

            <div
              className="text-[11px] flex justify-between my-2 text-[#14120f]/80"
              style={{ fontFamily: "'IBM Plex Mono', 'JetBrains Mono', monospace" }}
            >
              <span>← lowers risk</span>
              <span>raises →</span>
            </div>

            <div className="space-y-1.5">
              {SHAP_BARS.map((bar) => {
                const isHovered = hoveredGene === bar.gene;
                const isDimmed = hoveredGene !== null && !isHovered;
                return (
                  <div
                    key={bar.gene}
                    onMouseEnter={() => setHoveredGene(bar.gene)}
                    onMouseLeave={() => setHoveredGene(null)}
                    className="flex items-center h-6 text-[11px] cursor-pointer transition-opacity"
                    style={{
                      fontFamily: "'IBM Plex Mono', 'JetBrains Mono', monospace",
                      opacity: isDimmed ? 0.35 : 1,
                    }}
                  >
                    <span
                      className="w-[54px] shrink-0"
                      style={{
                        color: isHovered ? '#1591EA' : '#14120f',
                        fontWeight: isHovered ? 700 : 400,
                      }}
                    >
                      {bar.gene}
                    </span>
                    <span className="relative flex-1 h-3.5 bg-[#14120f]/[0.05]">
                      <span
                        className="absolute top-0 h-3.5 transition-all duration-150"
                        style={{
                          backgroundColor: bar.side === 'right' ? '#1591EA' : '#14120f',
                          left: `${bar.leftPct}%`,
                          width: `${bar.widthPct}%`,
                          outline: isHovered ? '1.5px solid #14120f' : 'none',
                        }}
                      />
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-auto pt-6 text-[15px] italic leading-snug text-[#14120f]">
              Illustrative values. Hover a gene to trace it back through the matrix.
              <span
                className="inline-block w-2 h-2 rounded-full ml-2 animate-pulse"
                style={{ backgroundColor: '#1591EA' }}
              />
            </div>
          </aside>
        </div>

        {/* Bottom 5-Plate Strip (PLATE I – V) */}
        <div className="grid grid-cols-2 sm:grid-cols-5 border-t border-r border-b border-[#14120f]">
          {PLATES.map((plate, idx) => {
            const isActive = activePlate === idx;
            return (
              <button
                key={plate.roman}
                onMouseEnter={() => setActivePlate(idx)}
                onClick={() => onOpenWorkbench(plate.tab)}
                className="text-left px-4 py-3.5 border-l border-[#14120f] transition-colors cursor-pointer group"
                style={{
                  backgroundColor: isActive ? '#1591EA' : 'transparent',
                  color: isActive ? '#FFFFFF' : '#14120f',
                }}
              >
                <div
                  className="text-[11px]"
                  style={{ fontFamily: "'IBM Plex Mono', 'JetBrains Mono', monospace" }}
                >
                  {plate.roman}
                </div>
                <div className="text-xl sm:text-2xl italic flex items-center justify-between gap-2">
                  <span>{plate.label}</span>
                  <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer RUO + Smooth Scroll Hint into the Neural Tree */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span
            className="text-[11px] text-[#14120f]/80"
            style={{ fontFamily: "'IBM Plex Mono', 'JetBrains Mono', monospace" }}
          >
            Research use only. Docking results are exploratory.
          </span>

          <span
            className="inline-flex items-center gap-2 text-xs font-medium text-[#1591EA]"
            style={{ fontFamily: "'IBM Plex Mono', 'JetBrains Mono', monospace" }}
          >
            <span>Scroll to dissect the neural tree</span>
            <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
          </span>
        </div>
      </div>
    </section>
  );
};
