import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pill,
  ShieldAlert,
  Activity,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import {
  BRAIN_REGIONS,
  BrainRegion,
  analyzeDrugInRegion,
  getAllDrugAnalysesForRegion,
} from '../../data/brainRegions';
import { TherapeuticCompound } from '../../data/therapeuticSimulatorData';

interface BrainUIProps {
  selectedRegion: BrainRegion | null;
  selectedMeshName: string | null;
  hoveredRegion: string | null;
  hoveredMeshName: string | null;
  hiddenRegions: Set<string>;
  selectedCompound: TherapeuticCompound;
  drugOverlayEnabled: boolean;
  onSelectRegion: (region: BrainRegion | null) => void;
  onToggleRegionVisibility: (regionId: string) => void;
  onShowAllRegions: () => void;
  onOpenGeneModal?: (symbol: string) => void;
}

export const BrainUI: React.FC<BrainUIProps> = ({
  selectedRegion,
  selectedMeshName,
  hoveredRegion,
  hoveredMeshName,
  hiddenRegions,
  selectedCompound,
  drugOverlayEnabled,
  onSelectRegion,
  onToggleRegionVisibility,
  onShowAllRegions,
  onOpenGeneModal,
}) => {
  const [regionsCollapsed, setRegionsCollapsed] = useState(false);

  const hoveredObj = hoveredRegion
    ? BRAIN_REGIONS.find((r) => r.id === hoveredRegion) ?? null
    : null;
  const hoveredAnalysis = hoveredObj
    ? analyzeDrugInRegion(hoveredObj, selectedCompound)
    : null;

  const activeRegion = selectedRegion;
  const activeAnalysis = activeRegion
    ? analyzeDrugInRegion(activeRegion, selectedCompound)
    : null;
  const allDrugComparisons = activeRegion
    ? getAllDrugAnalysesForRegion(activeRegion)
    : [];

  const groups: Array<{ key: BrainRegion['group']; label: string }> = [
    { key: 'limbic', label: 'LIMBIC & MEMORY SYSTEMS' },
    { key: 'cortical', label: 'CEREBRAL CORTEX LOBES' },
    { key: 'subcortical', label: 'SUBCORTICAL & HINDBRAIN' },
  ];

  return (
    <>
      {/* ── LEFT FLOATING PANEL: ANATOMICAL REGIONS (Matches Reference Screenshot) ── */}
      {regionsCollapsed ? (
        <button
          onClick={() => setRegionsCollapsed(false)}
          className="hidden md:inline-flex items-center gap-1.5 absolute top-4 left-4 z-20 px-3 py-2 rounded-xl bg-[#FAF6EE]/95 border border-[#14120f]/15 text-[11px] font-mono font-semibold text-[#14120f] shadow-sm cursor-pointer hover:bg-white"
        >
          <ChevronRight className="w-3.5 h-3.5" />
          <span>ANATOMICAL REGIONS</span>
        </button>
      ) : (
        <aside className="hidden md:flex flex-col absolute top-4 left-4 bottom-4 w-[240px] z-20 bg-[#FAF6EE]/94 backdrop-blur-md border border-[#14120f]/15 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-3.5 py-2.5 border-b border-[#14120f]/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setRegionsCollapsed(true)}
                className="w-5 h-5 rounded-md border border-[#14120f]/15 bg-white flex items-center justify-center text-[#14120f]/70 hover:text-[#14120f] cursor-pointer"
                title="Collapse regions panel"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-[#14120f]/80">
                ANATOMICAL REGIONS
              </span>
            </div>
            {hiddenRegions.size > 0 && (
              <button
                onClick={onShowAllRegions}
                className="text-[10px] font-mono font-semibold text-[#1591EA] hover:underline cursor-pointer"
              >
                Show All
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-4">
            {groups.map((grp) => {
              const items = BRAIN_REGIONS.filter((r) => r.group === grp.key);
              return (
                <div key={grp.key} className="space-y-1.5">
                  <div className="text-[9.5px] font-mono font-bold tracking-wider text-[#14120f]/45 uppercase px-1">
                    {grp.label}
                  </div>
                  <div className="space-y-0.5">
                    {items.map((region) => {
                      const isSelected = selectedRegion?.id === region.id;
                      const isHidden = hiddenRegions.has(region.id);
                      return (
                        <div
                          key={region.id}
                          className={`flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-lg text-xs transition-colors ${
                            isSelected
                              ? 'bg-[#DBE9FA] text-[#14120f] font-semibold'
                              : 'hover:bg-[#F0EAD6]/70 text-[#14120f]/85'
                          }`}
                        >
                          <button
                            onClick={() => onSelectRegion(region)}
                            className="flex items-center gap-2 flex-1 min-w-0 text-left cursor-pointer"
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: region.color }}
                            />
                            <span className="truncate">{region.name}</span>
                            {region.adFlag && (
                              <span className="px-1 py-0.2 rounded bg-[#F0EAD6] border border-[#14120f]/15 text-[8.5px] font-mono font-bold text-[#7a5c4a] shrink-0">
                                AD
                              </span>
                            )}
                          </button>

                          <button
                            onClick={() => onToggleRegionVisibility(region.id)}
                            className={`text-[10px] font-mono shrink-0 cursor-pointer transition-colors ${
                              isHidden
                                ? 'text-[#1591EA] font-bold'
                                : 'text-[#14120f]/40 hover:text-[#14120f]'
                            }`}
                          >
                            {isHidden ? 'Show' : 'Hide'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      )}

      {/* ── DRUG HEATMAP LEGEND (Bottom-Center when Drug Map enabled) ── */}
      {drugOverlayEnabled && (
        <div className="hidden sm:flex items-center gap-3 absolute bottom-4 left-1/2 -translate-x-1/2 z-20 bg-[#FAF6EE]/95 backdrop-blur-md border border-[#14120f]/15 rounded-full px-3.5 py-1.5 shadow-xs text-[10px] font-mono text-[#14120f]/80">
          <span className="font-bold text-[#1591EA]">{selectedCompound.name} Efficacy:</span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#1591EA]" /> ≥80%
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#38bdf8]" /> 68–79%
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#6fbbf3]" /> 54–67%
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#DBE9FA] border border-slate-300" /> Low
          </span>
        </div>
      )}

      {/* ── FLOATING HOVER TOOLTIP ── */}
      {hoveredObj && hoveredAnalysis && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none bg-[#14120f]/90 text-[#F0EAD6] px-3.5 py-2 rounded-xl text-xs shadow-lg flex items-center gap-3 backdrop-blur-md">
          <div>
            <div className="font-bold">{hoveredMeshName || hoveredObj.name}</div>
            <div className="text-[10px] text-[#6fbbf3] font-mono">
              {hoveredObj.braakStage} · Click to inspect
            </div>
          </div>
          <div className="pl-3 border-l border-white/20 text-right">
            <div className="text-[10px] text-white/70">{selectedCompound.name}</div>
            <div className="font-mono font-bold text-[#38bdf8]">
              {hoveredAnalysis.efficacyScore}% Efficacy
            </div>
          </div>
        </div>
      )}

      {/* ── RIGHT FLOATING INSPECTOR CARD (Matches Reference Screenshot + Drug Pharmacology) ── */}
      <aside className="hidden md:flex flex-col gap-3 absolute top-4 right-4 max-h-[calc(100%-32px)] w-[305px] z-20 bg-[#FAF6EE]/95 backdrop-blur-md border border-[#14120f]/15 rounded-2xl p-4 shadow-sm overflow-y-auto">
        {!activeRegion ? (
          <>
            <div className="space-y-2">
              <h2 className="text-sm font-bold text-[#14120f]">
                General Anatomy &amp; AD Atlas
              </h2>
              <p className="text-xs text-[#14120f]/75 leading-relaxed">
                Click any cortical gyrus or deep subcortical structure on the 3D brain—or pick a region on the left—to view its physiology alongside Alzheimer&apos;s neurodegeneration &amp; drug pharmacology.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#F0EAD6]/80 border border-[#14120f]/12 text-[11px] text-[#14120f]/80 leading-relaxed">
              Use <strong className="text-[#14120f]">Left Cutaway</strong> or{' '}
              <strong className="text-[#14120f]">Deep Structures</strong> above to inspect the hippocampus and amygdala.
            </div>

            <div className="p-3 rounded-xl bg-[#DBE9FA]/65 border border-[#1591EA]/30 space-y-1.5">
              <div className="text-[10px] font-mono font-bold uppercase text-[#1591EA] flex items-center gap-1">
                <Pill className="w-3 h-3" />
                <span>Active Drug Focus: {selectedCompound.name}</span>
              </div>
              <p className="text-[11px] text-[#14120f]/80 leading-relaxed">
                {selectedCompound.tagline}
              </p>
            </div>
          </>
        ) : (
          <>
            {/* Selected Region Header */}
            <div className="border-b border-[#14120f]/10 pb-2.5 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#DBE9FA] text-[#14120f] border border-[#1591EA]/30">
                  {activeRegion.braakStage}
                </span>
                <button
                  onClick={() => onSelectRegion(null)}
                  className="text-[10px] font-mono text-[#1591EA] hover:underline cursor-pointer"
                >
                  Overview
                </button>
              </div>
              <h2 className="text-sm font-bold text-[#14120f] leading-snug">
                {selectedMeshName || activeRegion.name}
              </h2>
              <p className="text-[11px] text-[#14120f]/75 leading-relaxed">
                {activeRegion.anatomySummary}
              </p>
            </div>

            {/* Drug Impact in This Brain Part */}
            {activeAnalysis && (
              <div className="p-3 rounded-xl bg-[#DBE9FA]/55 border border-[#1591EA]/30 space-y-2">
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Pill className="w-3.5 h-3.5 text-[#1591EA] shrink-0" />
                    <span className="text-xs font-bold text-[#14120f] truncate">
                      {selectedCompound.name}
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9.5px] font-mono font-bold shrink-0 ${
                      activeAnalysis.riskLabel === 'Elevated'
                        ? 'bg-amber-100 text-amber-800'
                        : activeAnalysis.riskLabel === 'Moderate'
                          ? 'bg-sky-100 text-sky-900'
                          : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {activeAnalysis.riskLabel} Risk
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1.5 text-center">
                  <div className="bg-white/90 rounded-lg p-1.5 border border-[#14120f]/10">
                    <div className="text-[8.5px] font-mono text-[#14120f]/55 uppercase">BBB</div>
                    <div className="text-xs font-mono font-bold text-[#14120f]">
                      {activeAnalysis.bbbPenetrationPct}%
                    </div>
                  </div>
                  <div className="bg-white/90 rounded-lg p-1.5 border border-[#14120f]/10">
                    <div className="text-[8.5px] font-mono text-[#14120f]/55 uppercase">Target</div>
                    <div className="text-xs font-mono font-bold text-[#1591EA]">
                      {activeAnalysis.targetEngagementPct}%
                    </div>
                  </div>
                  <div className="bg-white/90 rounded-lg p-1.5 border border-[#14120f]/10">
                    <div className="text-[8.5px] font-mono text-[#14120f]/55 uppercase">Efficacy</div>
                    <div className="text-xs font-mono font-bold text-emerald-700">
                      {activeAnalysis.efficacyScore}%
                    </div>
                  </div>
                </div>

                <div className="text-[11px] leading-relaxed space-y-1">
                  <div className="font-semibold text-[#1591EA] flex items-center gap-1">
                    <Sparkles className="w-3 h-3 shrink-0" />
                    <span>{activeAnalysis.primaryAction}</span>
                  </div>
                  <p className="text-[#14120f]/75">{activeAnalysis.mechanisticRationale}</p>
                </div>
              </div>
            )}

            {/* AD Regional Pathology */}
            <div className="space-y-1.5">
              <div className="text-[10px] font-mono font-bold uppercase text-[#14120f]/60 flex items-center gap-1">
                <Activity className="w-3 h-3 text-[#1591EA]" />
                AD Vulnerability Profile
              </div>
              <p className="text-[11px] text-[#14120f]/75 leading-relaxed">
                {activeRegion.adPathology}
              </p>
              <div className="space-y-1 pt-0.5">
                {[
                  { label: 'Amyloid Burden', val: activeRegion.amyloidBurden, color: 'bg-[#1591EA]' },
                  { label: 'Tau Tangle Burden', val: activeRegion.tauBurden, color: 'bg-[#3B5DBF]' },
                  { label: 'Neuroinflammation', val: activeRegion.neuroinflammation, color: 'bg-[#6366f1]' },
                  { label: 'Synaptic Loss', val: activeRegion.synapticLoss, color: 'bg-[#7a5c4a]' },
                ].map((bar) => (
                  <div key={bar.label} className="space-y-0.5">
                    <div className="flex justify-between text-[10px] font-mono text-[#14120f]/75">
                      <span>{bar.label}</span>
                      <span className="font-bold">{bar.val}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#14120f]/10 overflow-hidden">
                      <div className={`h-full rounded-full ${bar.color}`} style={{ width: `${bar.val}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dominant Genes */}
            <div className="space-y-1.5">
              <div className="text-[10px] font-mono font-bold uppercase text-[#14120f]/60">
                Regional Target Genes
              </div>
              <div className="flex flex-wrap gap-1">
                {activeRegion.keyGenes.map((g) => (
                  <button
                    key={g}
                    onClick={() => onOpenGeneModal?.(g)}
                    className="px-2 py-0.5 rounded-md bg-[#DBE9FA] hover:bg-[#1591EA] hover:text-white text-[#14120f] border border-[#1591EA]/30 text-[10px] font-mono font-semibold cursor-pointer transition-colors"
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Best Drugs for This Region */}
            <div className="space-y-1 pt-2 border-t border-[#14120f]/10">
              <div className="text-[10px] font-mono font-bold uppercase text-[#14120f]/60 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                Best Drugs for {activeRegion.shortName}
              </div>
              <div className="space-y-1">
                {allDrugComparisons.map((item) => {
                  const isCurrent = item.compoundId === selectedCompound.id;
                  return (
                    <div
                      key={item.compoundId}
                      className={`flex items-center justify-between px-2 py-1 rounded-lg text-[10.5px] border ${
                        isCurrent
                          ? 'bg-[#DBE9FA] border-[#1591EA]/40 font-bold text-[#14120f]'
                          : 'bg-white/70 border-[#14120f]/10 text-[#14120f]/75'
                      }`}
                    >
                      <span className="truncate">{item.compoundName}</span>
                      <span className="font-mono font-bold text-[#1591EA] shrink-0">
                        {item.efficacyScore}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-1 flex items-start gap-1.5 text-[9.5px] text-[#14120f]/50">
              <ShieldAlert className="w-3 h-3 shrink-0 mt-0.5" />
              <span>Research estimate combining regional target density &amp; BBB profile.</span>
            </div>
          </>
        )}
      </aside>
    </>
  );
};
