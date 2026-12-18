import { WorkspaceTab } from '../components/workspace/WorkspaceNav';

/**
 * ============================================================================
 * NEURAL TREE LANDING SECTION — CONFIG & CONTENT (#F0EAD6 / #DBE9FA / #1591EA)
 * ============================================================================
 * Harmonized with the NeuroLens Specimen Plate landing page palette.
 */

export const NEURAL_TREE_CONFIG = {
  /** Warm parchment canvas matching Specimen Plate (#F0EAD6) */
  backgroundColor: '#F0EAD6',

  /** Specimen Plate blue & soft sky palette */
  colors: {
    trunkPrimary: '#1591EA',     // Primary specimen blue
    trunkSecondary: '#6fbbf3',   // Soft sky secondary strand
    branchStroke: '#1591EA',     // Branch stroke
    twigStroke: '#6fbbf3',       // Sub-dendrite sky stroke
    doodleFill: '#FAF6EE',       // Soft cream lobe fill
    doodleShadow: '#DBE9FA',     // Soft sky doodle offset fill
    cerebellumFill: '#DBE9FA',   // Soft pale blue
    nodeHalo: '#DBE9FA',         // Soft sky pulse halo
    nodeCore: '#FFFFFF',         // Node dot center
    nodeRing: '#1591EA',         // Node dot outline
  },

  /**
   * Total scroll track height in viewport-height units (vh).
   */
  scrollTrackVh: 330,

  /** GSAP ScrollTrigger scrub lag in seconds */
  scrubSeconds: 0.55,

  /** Lenis inertial smooth-scroll duration & wheel responsiveness */
  lenisDuration: 0.9,
  wheelMultiplier: 1.45,
};

export interface NeuralBranchItem {
  id: string;
  navLabel: string;
  side: 'left' | 'right';
  drawStart: number;
  drawEnd: number;
  anchorProgress: number;
  nodeY: number;
  trunkY: number;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  targetTab: WorkspaceTab;
}

export const NEURAL_BRAIN_INTRO = {
  badge: 'Neural Discovery Architecture',
  title: 'Full-Brain Transcriptomic & Pathway Network',
  subtitle: 'Scroll to trace the brainstem trunk and explore each analytical branch.',
};

export const NEURAL_BRANCHES: NeuralBranchItem[] = [
  {
    id: 'pipeline',
    navLabel: 'Pipeline',
    side: 'left',
    drawStart: 0.25,
    drawEnd: 0.34,
    anchorProgress: 0.39,
    trunkY: 540,
    nodeY: 570,
    eyebrow: '01 · Linear Discovery Pipeline',
    title: 'GEO Data, XGBoost, SHAP & Docking',
    description:
      "Explore Alzheimer's gene-expression data, train XGBoost models on NCBI GEO cohorts, and dock candidate molecules against 3D protein structures.",
    ctaLabel: 'Run Analysis',
    targetTab: 'analyze',
  },
  {
    id: 'workflow',
    navLabel: 'Workflow',
    side: 'right',
    drawStart: 0.36,
    drawEnd: 0.45,
    anchorProgress: 0.50,
    trunkY: 705,
    nodeY: 735,
    eyebrow: '02 · Step-by-Step Narrative',
    title: 'How NeuroLens Connects ML to Biology',
    description:
      'A continuous, transparent workflow from gene expression profiling and Enrichr pathway mapping to 3D molecular candidate screening.',
    ctaLabel: '10-Step Guide',
    targetTab: 'overview',
  },
  {
    id: 'why-exists',
    navLabel: 'Explainability',
    side: 'left',
    drawStart: 0.47,
    drawEnd: 0.56,
    anchorProgress: 0.61,
    trunkY: 870,
    nodeY: 900,
    eyebrow: '03 · Beyond Black-Box ML',
    title: 'Classification without explanation is incomplete science.',
    description:
      'NeuroLens bridges computational statistics and molecular biology, translating numerical weights into biological pathways and 3D target structures.',
    ctaLabel: 'Inspect SHAP',
    targetTab: 'explain',
  },
  {
    id: 'researchers',
    navLabel: 'Researchers',
    side: 'right',
    drawStart: 0.58,
    drawEnd: 0.67,
    anchorProgress: 0.72,
    trunkY: 1035,
    nodeY: 1065,
    eyebrow: '04 · Built for Researchers',
    title: 'Bench Scientists & Drug Discovery Teams',
    description:
      "You shouldn't need to write custom Python scripts just to understand what a machine-learning model learned from your gene-expression data.",
    ctaLabel: 'Run Analysis',
    targetTab: 'analyze',
  },
  {
    id: 'future-scope',
    navLabel: 'Future Scope',
    side: 'left',
    drawStart: 0.69,
    drawEnd: 0.78,
    anchorProgress: 0.83,
    trunkY: 1200,
    nodeY: 1230,
    eyebrow: '05 · Product Vision Roadmap',
    title: 'Where This Is Headed — Future Scope',
    description:
      "Produces a molecular profile — not a diagnosis — paving the way for early staging, longitudinal multi-omic cohorts, and in-silico hypotheses.",
    ctaLabel: 'Explore Brain Atlas',
    targetTab: 'brain',
  },
];

export const NEURAL_FINAL_CTA = {
  id: 'launch',
  navLabel: 'Launch',
  anchorProgress: 1.0,
  title: "Explore Alzheimer's Molecular Profiles.",
  description:
    'Launch NeuroLens Analytics with real NCBI GEO datasets (GSE63063, GSE1297, GSE5281) or explore the interactive 3D Brain Atlas.',
  buttonLabel: 'Open Workbench →',
};
