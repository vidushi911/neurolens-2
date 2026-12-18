import React from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { AnalysisState } from '../../types';
import { WorkspaceTab } from './WorkspaceNav';

interface OverviewTabProps {
  state: AnalysisState;
  setActiveTab: (tab: WorkspaceTab) => void;
  onOpenGeneModal: (symbol: string) => void;
}

interface GuideStep {
  num: string;
  title: string;
  summary: string;
  tabId?: WorkspaceTab;
  actionLabel?: string;
  geneSymbol?: string;
  image?: string;
  illustration: React.ReactNode;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  setActiveTab,
  onOpenGeneModal,
}) => {
  const steps: GuideStep[] = [
    {
      num: '01',
      title: 'Pick a Cohort or Search a Gene',
      summary:
        'Use the top bar dropdown to switch between NCBI GEO datasets (GSE63063, GSE1297, GSE5281) or search any gene symbol like APOE or BACE1.',
      geneSymbol: 'APOE',
      actionLabel: 'Inspect APOE',
      illustration: (
        <svg viewBox="0 0 260 110" className="w-full h-28" aria-hidden="true">
          <rect x="12" y="16" width="236" height="34" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <circle cx="30" cy="33" r="6" fill="none" stroke="#0284c7" strokeWidth="2" />
          <line x1="34" y1="37" x2="39" y2="42" stroke="#0284c7" strokeWidth="2" strokeLinecap="round" />
          <text x="48" y="37" fontSize="9.5" fill="#64748b" fontFamily="JetBrains Mono, monospace">
            Search APOE, BACE1, APP...
          </text>
          <rect x="14" y="64" width="70" height="24" rx="7" fill="#e0f2fe" stroke="#7dd3fc" />
          <text x="24" y="79" fontSize="9" fill="#0369a1" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            GSE63063
          </text>
          <rect x="94" y="64" width="64" height="24" rx="7" fill="#f1f5f9" stroke="#cbd5e1" />
          <text x="105" y="79" fontSize="9" fill="#475569" fontWeight="600" fontFamily="JetBrains Mono, monospace">
            GSE1297
          </text>
          <rect x="168" y="64" width="76" height="24" rx="7" fill="#f1f5f9" stroke="#cbd5e1" />
          <text x="180" y="79" fontSize="9" fill="#475569" fontWeight="600" fontFamily="JetBrains Mono, monospace">
            GSE5281
          </text>
        </svg>
      ),
    },
    {
      num: '02',
      title: 'Verify Cohort Balance & Features',
      summary:
        'Check active sample counts (AD vs. Healthy Control), tissue source, and gene coverage in the Analyze workspace.',
      tabId: 'analyze',
      actionLabel: 'Analyze Tab',
      image: '/assets/gene_dna_background.jpg',
      illustration: (
        <svg viewBox="0 0 260 110" className="w-full h-28" aria-hidden="true">
          <rect x="20" y="18" width="220" height="74" rx="10" fill="#ffffff" fillOpacity="0.95" stroke="#cbd5e1" strokeWidth="1.5" />
          <text x="36" y="38" fontSize="9.5" fill="#0f172a" fontWeight="700" fontFamily="Inter, sans-serif">
            AD Cases (50)
          </text>
          <rect x="36" y="44" width="132" height="10" rx="5" fill="#e2e8f0" />
          <rect x="36" y="44" width="110" height="10" rx="5" fill="#3b5dbf" />
          <text x="36" y="70" fontSize="9.5" fill="#0f172a" fontWeight="700" fontFamily="Inter, sans-serif">
            Healthy Controls (50)
          </text>
          <rect x="36" y="75" width="132" height="10" rx="5" fill="#e2e8f0" />
          <rect x="36" y="75" width="110" height="10" rx="5" fill="#0ea5e9" />
          <circle cx="206" cy="56" r="20" fill="#f0f9ff" stroke="#38bdf8" strokeWidth="2" />
          <text x="193" y="59" fontSize="10" fill="#0369a1" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            50/50
          </text>
        </svg>
      ),
    },
    {
      num: '03',
      title: 'Train the XGBoost Classifier',
      summary:
        'Head to the Analyze tab and click Run Classification to train the gradient-boosted tree model across all gene features.',
      tabId: 'analyze',
      actionLabel: 'Run Model',
      illustration: (
        <svg viewBox="0 0 260 110" className="w-full h-28" aria-hidden="true">
          <path d="M130 18 L82 52 M130 18 L178 52 M82 52 L54 84 M82 52 L106 84 M178 52 L154 84 M178 52 L206 84" stroke="#94a3b8" strokeWidth="2" fill="none" />
          <circle cx="130" cy="18" r="10" fill="#3b5dbf" />
          <circle cx="82" cy="52" r="9" fill="#0284c7" />
          <circle cx="178" cy="52" r="9" fill="#6366f1" />
          <circle cx="54" cy="84" r="7" fill="#0ea5e9" />
          <circle cx="106" cy="84" r="7" fill="#38bdf8" />
          <circle cx="154" cy="84" r="7" fill="#818cf8" />
          <circle cx="206" cy="84" r="7" fill="#a855f7" />
          <text x="124" y="21" fontSize="8" fill="#ffffff" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            ML
          </text>
        </svg>
      ),
    },
    {
      num: '04',
      title: 'Evaluate ROC-AUC & Compare Samples',
      summary:
        'Review classification accuracy, sensitivity, specificity, confusion matrix, and compare any two samples side-by-side.',
      tabId: 'analyze',
      actionLabel: 'Check Metrics',
      illustration: (
        <svg viewBox="0 0 260 110" className="w-full h-28" aria-hidden="true">
          <rect x="20" y="14" width="102" height="82" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <line x1="34" y1="82" x2="110" y2="82" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="34" y1="26" x2="34" y2="82" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="34" y1="82" x2="110" y2="26" stroke="#cbd5e1" strokeDasharray="3 3" />
          <path d="M34 82 Q 42 28, 110 26" fill="none" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" />
          <rect x="136" y="14" width="104" height="82" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="148" y="26" width="36" height="26" rx="4" fill="#d1fae5" stroke="#34d399" />
          <rect x="190" y="26" width="36" height="26" rx="4" fill="#ffe4e6" stroke="#fda4af" />
          <rect x="148" y="58" width="36" height="26" rx="4" fill="#ffe4e6" stroke="#fda4af" />
          <rect x="190" y="58" width="36" height="26" rx="4" fill="#e0f2fe" stroke="#38bdf8" />
          <text x="159" y="42" fontSize="9.5" fill="#065f46" fontWeight="700" fontFamily="JetBrains Mono, monospace">TP</text>
          <text x="201" y="74" fontSize="9.5" fill="#075985" fontWeight="700" fontFamily="JetBrains Mono, monospace">TN</text>
        </svg>
      ),
    },
    {
      num: '05',
      title: 'Reveal Driver Genes with SHAP',
      summary:
        'Open the Explain tab to rank biomarkers by TreeSHAP impact and click any gene bar to inspect its expression profile.',
      tabId: 'explain',
      actionLabel: 'Explain Tab',
      illustration: (
        <svg viewBox="0 0 260 110" className="w-full h-28" aria-hidden="true">
          <line x1="130" y1="12" x2="130" y2="98" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 3" />
          <text x="30" y="30" fontSize="9" fill="#334155" fontWeight="700" fontFamily="JetBrains Mono, monospace">BACE1</text>
          <rect x="130" y="21" width="84" height="12" rx="4" fill="#e11d48" />
          <text x="30" y="52" fontSize="9" fill="#334155" fontWeight="700" fontFamily="JetBrains Mono, monospace">APOE</text>
          <rect x="130" y="43" width="66" height="12" rx="4" fill="#f43f5e" />
          <text x="30" y="74" fontSize="9" fill="#334155" fontWeight="700" fontFamily="JetBrains Mono, monospace">TREM2</text>
          <rect x="74" y="65" width="56" height="12" rx="4" fill="#0284c7" />
          <text x="30" y="94" fontSize="9" fill="#334155" fontWeight="700" fontFamily="JetBrains Mono, monospace">BDNF</text>
          <rect x="88" y="85" width="42" height="12" rx="4" fill="#38bdf8" />
        </svg>
      ),
    },
    {
      num: '06',
      title: 'Curate Your Custom Gene Panel',
      summary:
        'Shortlist high-SHAP driver genes inside the Explain tab and send them directly into downstream pathway enrichment.',
      tabId: 'explain',
      actionLabel: 'Build Panel',
      illustration: (
        <svg viewBox="0 0 260 110" className="w-full h-28" aria-hidden="true">
          <rect x="22" y="20" width="56" height="24" rx="12" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" />
          <text x="34" y="35" fontSize="9" fill="#0369a1" fontWeight="700" fontFamily="JetBrains Mono, monospace">APP +</text>
          <rect x="22" y="54" width="62" height="24" rx="12" fill="#ede9fe" stroke="#7c3aed" strokeWidth="1.5" />
          <text x="31" y="69" fontSize="9" fill="#5b21b6" fontWeight="700" fontFamily="JetBrains Mono, monospace">PSEN1 +</text>
          <path d="M92 32 C 122 32, 122 55, 146 55 M92 66 C 122 66, 122 55, 146 55" fill="none" stroke="#64748b" strokeWidth="2" />
          <rect x="150" y="22" width="90" height="66" rx="10" fill="#ffffff" stroke="#3b5dbf" strokeWidth="2" />
          <text x="163" y="42" fontSize="8.5" fill="#3b5dbf" fontWeight="700" fontFamily="JetBrains Mono, monospace">MY PANEL</text>
          <rect x="162" y="50" width="66" height="12" rx="4" fill="#dbeafe" />
          <rect x="162" y="67" width="52" height="12" rx="4" fill="#ede9fe" />
        </svg>
      ),
    },
    {
      num: '07',
      title: 'Map Biological Pathways (Enrichr)',
      summary:
        'Switch to Pathways to query KEGG, Reactome, and GO Biological Process and visualize amyloid, tau, and microglial networks.',
      tabId: 'pathways',
      actionLabel: 'Pathways Tab',
      image: '/assets/brain_network_background.jpg',
      illustration: (
        <svg viewBox="0 0 260 110" className="w-full h-28" aria-hidden="true">
          <line x1="65" y1="30" x2="130" y2="55" stroke="#38bdf8" strokeWidth="2" />
          <line x1="65" y1="82" x2="130" y2="55" stroke="#a855f7" strokeWidth="2" />
          <line x1="130" y1="55" x2="195" y2="30" stroke="#38bdf8" strokeWidth="2" />
          <line x1="130" y1="55" x2="195" y2="82" stroke="#a855f7" strokeWidth="2" />
          <circle cx="130" cy="55" r="16" fill="#0f172a" fillOpacity="0.9" stroke="#38bdf8" strokeWidth="2.5" />
          <circle cx="65" cy="30" r="10" fill="#0284c7" stroke="#ffffff" strokeWidth="2" />
          <circle cx="65" cy="82" r="10" fill="#7c3aed" stroke="#ffffff" strokeWidth="2" />
          <circle cx="195" cy="30" r="10" fill="#0ea5e9" stroke="#ffffff" strokeWidth="2" />
          <circle cx="195" cy="82" r="10" fill="#a855f7" stroke="#ffffff" strokeWidth="2" />
          <text x="115" y="58" fontSize="8" fill="#ffffff" fontWeight="700" fontFamily="JetBrains Mono, monospace">KEGG</text>
        </svg>
      ),
    },
    {
      num: '08',
      title: 'Simulate Therapy & 3D Docking',
      summary:
        'Open Docking to pick a patient profile, run the therapeutic response simulator, and inspect 3D target structures and binding scores.',
      tabId: 'docking',
      actionLabel: 'Docking Tab',
      illustration: (
        <svg viewBox="0 0 260 110" className="w-full h-28" aria-hidden="true">
          <path d="M52 24 C 30 24, 24 56, 44 74 C 60 88, 92 88, 108 70 C 122 54, 114 26, 92 24 C 82 24, 78 44, 68 44 C 58 44, 60 24, 52 24 Z" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
          <polygon points="70,32 82,39 82,53 70,60 58,53 58,39" fill="#7c3aed" fillOpacity="0.85" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="176" cy="56" r="24" fill="none" stroke="#e2e8f0" strokeWidth="6" />
          <circle cx="176" cy="56" r="24" fill="none" stroke="#059669" strokeWidth="6" strokeDasharray="110 160" strokeLinecap="round" transform="rotate(-120 176 56)" />
          <text x="163" y="59" fontSize="10" fill="#065f46" fontWeight="700" fontFamily="JetBrains Mono, monospace">82%</text>
          <text x="150" y="95" fontSize="8" fill="#475569" fontFamily="JetBrains Mono, monospace">BINDING FIT</text>
        </svg>
      ),
    },
    {
      num: '09',
      title: 'Explore 3D Brain & Drug Regions',
      summary:
        'Open Brain Atlas after Docking to inspect the interactive 3D physical brain, toggle sagittal/X-ray views, and evaluate regional drug efficacy.',
      tabId: 'brain',
      actionLabel: 'Brain Atlas',
      illustration: (
        <svg viewBox="0 0 260 110" className="w-full h-28" aria-hidden="true">
          <path d="M130 20 C 102 14, 76 28, 72 52 C 66 72, 82 92, 108 90 C 118 96, 126 92, 130 84 C 134 92, 142 96, 152 90 C 178 92, 194 72, 188 52 C 184 28, 158 14, 130 20 Z" fill="#e0f2fe" stroke="#3b5dbf" strokeWidth="2" />
          <circle cx="105" cy="58" r="10" fill="#3b5dbf" fillOpacity="0.85" />
          <circle cx="154" cy="48" r="8" fill="#0284c7" fillOpacity="0.85" />
          <circle cx="130" cy="68" r="6" fill="#0ea5e9" />
          <text x="100" y="106" fontSize="8" fill="#3b5dbf" fontWeight="700" fontFamily="JetBrains Mono, monospace">3D REGION MAP</text>
        </svg>
      ),
    },
    {
      num: '10',
      title: 'Review Summary & Export Reports',
      summary:
        'Check your synthesized molecular findings in Results, then download CSV tables and Markdown lab reports from the Download tab.',
      tabId: 'download',
      actionLabel: 'Download Tab',
      illustration: (
        <svg viewBox="0 0 260 110" className="w-full h-28" aria-hidden="true">
          <rect x="44" y="16" width="84" height="78" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="56" y="28" width="46" height="7" rx="3" fill="#3b5dbf" />
          <rect x="56" y="42" width="60" height="5" rx="2" fill="#cbd5e1" />
          <rect x="56" y="52" width="54" height="5" rx="2" fill="#cbd5e1" />
          <rect x="56" y="62" width="58" height="5" rx="2" fill="#cbd5e1" />
          <rect x="56" y="74" width="38" height="10" rx="4" fill="#d1fae5" />
          <rect x="148" y="30" width="70" height="50" rx="10" fill="#3b5dbf" />
          <path d="M183 42 V62 M175 55 L183 63 L191 55" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <text x="162" y="73" fontSize="8" fill="#e0f2fe" fontFamily="JetBrains Mono, monospace">MD / CSV</text>
        </svg>
      ),
    },
  ];

  return (
    <div className="max-w-5xl mx-auto pb-12 space-y-6 font-sans">
      {/* Compact Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-sky-700 font-mono text-[11px] uppercase tracking-wider font-bold">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Quick Start Guide</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            How to Use NeuroLens in 10 Steps
          </h1>
          <p className="text-xs text-slate-600">
            Follow this step-by-step visual walkthrough from gene-expression selection to pathway mapping, 3D docking, and report export.
          </p>
        </div>

        <button
          onClick={() => setActiveTab('analyze')}
          className="px-4 py-2.5 bg-[#3B5DBF] hover:opacity-95 text-white rounded-xl text-xs font-bold flex items-center gap-2 shrink-0 cursor-pointer transition-opacity"
        >
          <span>Start at Step 02</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 10-Step Illustrated Guide Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {steps.map((step) => (
          <article
            key={step.num}
            className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col justify-between hover:border-sky-300 transition-colors"
          >
            {/* Visual Illustration / Image Header */}
            <div className="relative bg-slate-50 border-b border-slate-100 px-4 py-3 flex items-center justify-center overflow-hidden">
              {step.image && (
                <img
                  src={step.image}
                  alt={step.title}
                  className="absolute inset-0 w-full h-full object-cover opacity-25"
                />
              )}
              <span className="absolute top-2.5 left-3 px-2 py-0.5 rounded-md bg-white/95 border border-slate-200 text-[10px] font-mono font-bold text-sky-800 shadow-2xs z-10">
                STEP {step.num}
              </span>
              <div className="relative z-10 w-full">{step.illustration}</div>
            </div>

            {/* Brief Text + Action */}
            <div className="p-4 flex items-end justify-between gap-3 flex-1">
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-slate-900">{step.title}</h2>
                <p className="text-xs text-slate-600 leading-relaxed">{step.summary}</p>
              </div>

              {(step.tabId || step.geneSymbol) && (
                <button
                  onClick={() => {
                    if (step.geneSymbol) {
                      onOpenGeneModal(step.geneSymbol);
                    } else if (step.tabId) {
                      setActiveTab(step.tabId);
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-[11px] font-semibold shrink-0 cursor-pointer transition-colors"
                >
                  {step.actionLabel} →
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
