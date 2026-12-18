import { THERAPEUTIC_COMPOUNDS, TherapeuticCompound } from './therapeuticSimulatorData';

export type BrainRegionGroup = 'limbic' | 'cortical' | 'subcortical';

export interface BrainRegion {
  id: string;
  name: string;
  shortName: string;
  group: BrainRegionGroup;
  adFlag: boolean;
  /** Dot & accent color matching reference Allen Atlas palette */
  color: string;
  emissiveColor: string;
  /** Camera position [x, y, z] when GSAP focuses on this region */
  cameraOffset: [number, number, number];
  /** Orbit target [x, y, z] for GSAP focus */
  targetOffset: [number, number, number];
  anatomySummary: string;
  adPathology: string;
  braakStage: string;
  amyloidBurden: number;
  tauBurden: number;
  neuroinflammation: number;
  synapticLoss: number;
  bbbAccessibility: number;
  targetExpression: Record<string, number>;
  keyGenes: string[];
  clinicalCorrelates: string[];
}

export interface RegionDrugAnalysis {
  compoundId: string;
  compoundName: string;
  drugClass: string;
  regionId: string;
  regionName: string;
  bbbPenetrationPct: number;
  targetEngagementPct: number;
  efficacyScore: number;
  adverseRiskScore: number;
  riskLabel: 'Low' | 'Moderate' | 'Elevated';
  primaryAction: string;
  mechanisticRationale: string;
  engagedTargets: string[];
}

export const BRAIN_REGIONS: BrainRegion[] = [
  // ── LIMBIC & MEMORY SYSTEMS ───────────────────────────────────────────────
  {
    id: 'hippocampus',
    name: 'Hippocampus',
    shortName: 'Hippocampus',
    group: 'limbic',
    adFlag: true,
    color: '#7c74c9',
    emissiveColor: '#a5b4fc',
    cameraOffset: [1.55, 0.25, 2.05],
    targetOffset: [0, -0.1, 0.05],
    anatomySummary:
      'Bilateral medial temporal arch (CA1–CA3, dentate gyrus, subiculum) governing episodic memory consolidation and spatial navigation.',
    adPathology:
      'Earliest site of severe neurofibrillary tangle (NFT) accumulation and CA1 pyramidal neuron loss in Alzheimer’s disease.',
    braakStage: 'Braak Stage II–IV',
    amyloidBurden: 74,
    tauBurden: 95,
    neuroinflammation: 78,
    synapticLoss: 92,
    bbbAccessibility: 0.92,
    targetExpression: { APP: 0.82, BACE1: 0.88, GSK3B: 0.94, TREM2: 0.72, ACHE: 0.91, APOE: 0.84, CDK5: 0.85 },
    keyGenes: ['MAPT', 'GSK3B', 'BDNF', 'ACHE', 'BACE1', 'SNAP25'],
    clinicalCorrelates: ['Episodic memory loss', 'Delayed recall failure', 'Spatial disorientation'],
  },
  {
    id: 'amygdala',
    name: 'Amygdala',
    shortName: 'Amygdala',
    group: 'limbic',
    adFlag: true,
    color: '#b57cc7',
    emissiveColor: '#d8b4fe',
    cameraOffset: [1.45, -0.1, 1.95],
    targetOffset: [0, -0.15, 0.22],
    anatomySummary:
      'Deep medial temporal nuclear complex (basolateral, central, cortical nuclei) coordinating emotional salience and affective memory.',
    adPathology:
      'Marked volumetric atrophy, early tau tangles, and frequent Lewy/TDP-43 co-pathology driving neuropsychiatric symptoms.',
    braakStage: 'Braak Stage II–IV',
    amyloidBurden: 76,
    tauBurden: 87,
    neuroinflammation: 79,
    synapticLoss: 81,
    bbbAccessibility: 0.86,
    targetExpression: { APP: 0.79, BACE1: 0.81, GSK3B: 0.86, TREM2: 0.74, ACHE: 0.84, APOE: 0.80, CDK5: 0.80 },
    keyGenes: ['MAPT', 'GSK3B', 'ACHE', 'SNCA'],
    clinicalCorrelates: ['Apathy & anxiety', 'Emotional memory blunting', 'Agitation'],
  },
  {
    id: 'parahippocampal',
    name: 'Parahippocampal',
    shortName: 'Parahippocampal',
    group: 'limbic',
    adFlag: true,
    color: '#8f8bc9',
    emissiveColor: '#c4b5fd',
    cameraOffset: [1.5, -0.32, 1.95],
    targetOffset: [0, -0.25, 0.12],
    anatomySummary:
      'Parahippocampal, entorhinal, and perirhinal cortical ribbon forming the primary gateway feeding neocortical input into the hippocampus.',
    adPathology:
      'Ground zero of Braak Stage I–II tau pathology; layer II entorhinal stellate neurons degenerate before clinical memory decline.',
    braakStage: 'Braak Stage I–II',
    amyloidBurden: 78,
    tauBurden: 98,
    neuroinflammation: 76,
    synapticLoss: 94,
    bbbAccessibility: 0.88,
    targetExpression: { APP: 0.86, BACE1: 0.92, GSK3B: 0.96, TREM2: 0.75, ACHE: 0.74, APOE: 0.89, CDK5: 0.88 },
    keyGenes: ['MAPT', 'APOE', 'BACE1', 'GSK3B', 'RELN'],
    clinicalCorrelates: ['Prodromal MCI conversion', 'Perforant path disconnection'],
  },
  {
    id: 'cingulate',
    name: 'Cingulate',
    shortName: 'Cingulate',
    group: 'limbic',
    adFlag: true,
    color: '#5b6ec9',
    emissiveColor: '#93c5fd',
    cameraOffset: [1.95, 0.65, 1.45],
    targetOffset: [0, 0.25, 0],
    anatomySummary:
      'Medial cingulate gyrus (anterior, posterior, retrosplenial, subcallosal) linking limbic emotion circuits to cognitive control and the DMN.',
    adPathology:
      'Posterior cingulate & retrosplenial cortex show early FDG-PET hypometabolism and prominent amyloid PET retention.',
    braakStage: 'Braak Stage III–V',
    amyloidBurden: 91,
    tauBurden: 76,
    neuroinflammation: 84,
    synapticLoss: 81,
    bbbAccessibility: 0.93,
    targetExpression: { APP: 0.90, BACE1: 0.86, GSK3B: 0.78, TREM2: 0.87, ACHE: 0.79, APOE: 0.88, CDK5: 0.74 },
    keyGenes: ['APP', 'APOE', 'TREM2', 'BACE1', 'BDNF'],
    clinicalCorrelates: ['Default Mode Network decoupling', 'Executive & attention decline'],
  },

  // ── CEREBRAL CORTEX LOBES ─────────────────────────────────────────────────
  {
    id: 'frontal-lobe',
    name: 'Frontal Lobe',
    shortName: 'Frontal Lobe',
    group: 'cortical',
    adFlag: false,
    color: '#c9788b',
    emissiveColor: '#fbcfe8',
    cameraOffset: [1.45, 0.68, 2.65],
    targetOffset: [0, 0.2, 0.55],
    anatomySummary:
      'Superior, middle, inferior frontal gyri, precentral gyrus, and orbitofrontal cortex governing executive control, planning, and motor output.',
    adPathology:
      'Extensive diffuse and neuritic Aβ plaque burden early in the amyloid cascade with later spread of neurofibrillary pathology.',
    braakStage: 'Braak Stage IV–V',
    amyloidBurden: 92,
    tauBurden: 72,
    neuroinflammation: 84,
    synapticLoss: 79,
    bbbAccessibility: 0.96,
    targetExpression: { APP: 0.93, BACE1: 0.89, GSK3B: 0.76, TREM2: 0.88, ACHE: 0.78, APOE: 0.86, CDK5: 0.72 },
    keyGenes: ['APP', 'BACE1', 'TREM2', 'APOE', 'IL1B'],
    clinicalCorrelates: ['Executive dysfunction', 'Working memory decline', 'Judgment impairment'],
  },
  {
    id: 'temporal-lobe',
    name: 'Temporal Lobe',
    shortName: 'Temporal Lobe',
    group: 'cortical',
    adFlag: true,
    color: '#5ec2b6',
    emissiveColor: '#99f6e4',
    cameraOffset: [2.65, 0.15, 1.35],
    targetOffset: [0.25, -0.05, 0],
    anatomySummary:
      'Superior, middle, inferior temporal gyri, fusiform gyrus, and temporal pole supporting semantic memory, naming, and auditory processing.',
    adPathology:
      'High neuritic plaque density and pronounced temporal hypometabolism as tau spreads outward from medial temporal structures.',
    braakStage: 'Braak Stage III–V',
    amyloidBurden: 89,
    tauBurden: 86,
    neuroinflammation: 83,
    synapticLoss: 84,
    bbbAccessibility: 0.95,
    targetExpression: { APP: 0.90, BACE1: 0.91, GSK3B: 0.84, TREM2: 0.86, ACHE: 0.80, APOE: 0.85, CDK5: 0.78 },
    keyGenes: ['APP', 'BACE1', 'MAPT', 'TREM2', 'CLU'],
    clinicalCorrelates: ['Anomia / word-finding loss', 'Semantic memory degradation'],
  },
  {
    id: 'parietal-lobe',
    name: 'Parietal Lobe',
    shortName: 'Parietal Lobe',
    group: 'cortical',
    adFlag: false,
    color: '#a382c9',
    emissiveColor: '#ddd6fe',
    cameraOffset: [1.85, 1.35, -1.95],
    targetOffset: [0, 0.35, -0.35],
    anatomySummary:
      'Postcentral gyrus, superior/inferior parietal lobules, angular gyrus, and precuneus integrating visuospatial attention and sensory perception.',
    adPathology:
      'Peak precuneus & posterior parietal amyloid PET retention coupled with strong microglial TREM2 activation.',
    braakStage: 'Braak Stage IV–V',
    amyloidBurden: 96,
    tauBurden: 78,
    neuroinflammation: 89,
    synapticLoss: 82,
    bbbAccessibility: 0.94,
    targetExpression: { APP: 0.95, BACE1: 0.87, GSK3B: 0.79, TREM2: 0.92, ACHE: 0.72, APOE: 0.90, CDK5: 0.74 },
    keyGenes: ['APP', 'TREM2', 'APOE', 'CSF1R', 'BDNF'],
    clinicalCorrelates: ['Visuospatial disorientation', 'Constructional apraxia'],
  },
  {
    id: 'occipital-lobe',
    name: 'Occipital Lobe',
    shortName: 'Occipital Lobe',
    group: 'cortical',
    adFlag: false,
    color: '#6e62b5',
    emissiveColor: '#c7d2fe',
    cameraOffset: [1.35, 0.35, -2.75],
    targetOffset: [0, 0.05, -0.6],
    anatomySummary:
      'Cuneus, lingual gyrus, occipital pole, and lateral occipital gyri responsible for primary and associative visual processing.',
    adPathology:
      'Relatively spared in early typical AD (affected in Braak Stage V–VI and posterior cortical atrophy variant), though cerebral amyloid angiopathy is frequent.',
    braakStage: 'Braak Stage V–VI',
    amyloidBurden: 64,
    tauBurden: 42,
    neuroinflammation: 58,
    synapticLoss: 46,
    bbbAccessibility: 0.92,
    targetExpression: { APP: 0.74, BACE1: 0.65, GSK3B: 0.54, TREM2: 0.64, ACHE: 0.62, APOE: 0.76, CDK5: 0.55 },
    keyGenes: ['APP', 'APOE', 'CLU', 'BIN1'],
    clinicalCorrelates: ['Visuoperceptual slowing in late AD', 'Occipital CAA microbleed vigilance'],
  },

  // ── SUBCORTICAL & HINDBRAIN ───────────────────────────────────────────────
  {
    id: 'thalamus',
    name: 'Thalamus',
    shortName: 'Thalamus',
    group: 'subcortical',
    adFlag: false,
    color: '#73b38c',
    emissiveColor: '#bbf7d0',
    cameraOffset: [1.65, 0.35, 1.65],
    targetOffset: [0, 0.02, -0.05],
    anatomySummary:
      'Deep diencephalic relay nuclei (anterior, mediodorsal, pulvinar, ventral) routing sensory and Papez-circuit memory signals.',
    adPathology:
      'Moderate amyloid plaque accumulation in anterior thalamic nuclei connected to the Papez memory loop.',
    braakStage: 'Braak Stage III–V',
    amyloidBurden: 68,
    tauBurden: 54,
    neuroinflammation: 62,
    synapticLoss: 60,
    bbbAccessibility: 0.91,
    targetExpression: { APP: 0.72, BACE1: 0.70, GSK3B: 0.61, TREM2: 0.68, ACHE: 0.74, APOE: 0.71, CDK5: 0.62 },
    keyGenes: ['APP', 'APOE', 'ACHE', 'SLC17A6'],
    clinicalCorrelates: ['Sleep-wake fragmentation', 'Papez circuit relay slowing'],
  },
  {
    id: 'basal-ganglia',
    name: 'Basal Ganglia',
    shortName: 'Basal Ganglia',
    group: 'subcortical',
    adFlag: false,
    color: '#7d56b8',
    emissiveColor: '#ddd6fe',
    cameraOffset: [1.55, 0.12, 1.75],
    targetOffset: [0, 0, 0.1],
    anatomySummary:
      'Caudate, putamen, globus pallidus, nucleus accumbens, and basal forebrain cholinergic complex (Nucleus Basalis of Meynert).',
    adPathology:
      'Selective degeneration of basal forebrain cholinergic neurons drives severe cortical acetylcholine loss; striatum accumulates late-stage amyloid.',
    braakStage: 'Braak Stage II–IV',
    amyloidBurden: 64,
    tauBurden: 78,
    neuroinflammation: 70,
    synapticLoss: 89,
    bbbAccessibility: 0.90,
    targetExpression: { APP: 0.68, BACE1: 0.72, GSK3B: 0.80, TREM2: 0.69, ACHE: 0.98, APOE: 0.74, CDK5: 0.76 },
    keyGenes: ['ACHE', 'CHAT', 'CHRNA7', 'NGFR', 'MAPT'],
    clinicalCorrelates: ['Attention deficits', 'Cholinergic tone collapse', 'Donepezil primary site'],
  },
  {
    id: 'cerebellum',
    name: 'Cerebellum',
    shortName: 'Cerebellum',
    group: 'subcortical',
    adFlag: false,
    color: '#7ea2d6',
    emissiveColor: '#bfdbfe',
    cameraOffset: [1.85, -0.42, -2.15],
    targetOffset: [0, -0.48, -0.52],
    anatomySummary:
      'Posterior fossa vermis, paravermis, and cerebellar hemispheres coordinating motor timing, posture, and cerebro-cerebellar cognition.',
    adPathology:
      'Largely spared from neurofibrillary tangles and classic neuritic plaques — routinely used as the PET SUVR reference region.',
    braakStage: 'Spared (Reference)',
    amyloidBurden: 18,
    tauBurden: 14,
    neuroinflammation: 26,
    synapticLoss: 22,
    bbbAccessibility: 0.89,
    targetExpression: { APP: 0.32, BACE1: 0.35, GSK3B: 0.42, TREM2: 0.34, ACHE: 0.38, APOE: 0.40, CDK5: 0.44 },
    keyGenes: ['PSEN1', 'APP', 'SOD2'],
    clinicalCorrelates: ['Preserved motor coordination', 'SUVR PET normalization baseline'],
  },
  {
    id: 'brainstem',
    name: 'Brainstem',
    shortName: 'Brainstem',
    group: 'subcortical',
    adFlag: false,
    color: '#64748b',
    emissiveColor: '#cbd5e1',
    cameraOffset: [1.55, -0.78, 1.75],
    targetOffset: [0, -0.68, -0.1],
    anatomySummary:
      'Midbrain, pons, and medulla housing noradrenergic (Locus Coeruleus) and serotonergic (Raphe) neuromodulatory nuclei.',
    adPathology:
      'Early subcortical hyperphosphorylated tau emerges in the Locus Coeruleus, eroding noradrenergic anti-inflammatory protection.',
    braakStage: 'Pre-cortical / Stage a–c',
    amyloidBurden: 28,
    tauBurden: 64,
    neuroinflammation: 58,
    synapticLoss: 55,
    bbbAccessibility: 0.84,
    targetExpression: { APP: 0.38, BACE1: 0.44, GSK3B: 0.66, TREM2: 0.52, ACHE: 0.58, APOE: 0.48, CDK5: 0.60 },
    keyGenes: ['MAPT', 'GSK3B', 'DBH', 'SOD2'],
    clinicalCorrelates: ['Arousal & sleep regulation', 'Loss of LC noradrenergic tone'],
  },
];

/**
 * Classifies any of the 283 Allen Reference Atlas (HRA v1.2/v2.0) mesh names
 * into one of the 12 anatomical regions + hemisphere + cortical/deep flag
 * + exact pastel gyri color matching the Allen Reference Atlas appearance.
 */
export function classifyAllenMesh(rawName: string): {
  regionId: string;
  hemisphere: 'L' | 'R' | 'C';
  isCorticalShell: boolean;
  pastelColor: string;
  displayName: string;
} {
  const n = rawName.toLowerCase();
  const hemisphere: 'L' | 'R' | 'C' = rawName.endsWith('_L')
    ? 'L'
    : rawName.endsWith('_R')
      ? 'R'
      : 'C';

  const displayName = rawName
    .replace(/^Allen_/, '')
    .replace(/^VH_M_/, '')
    .replace(/_L$/, ' (Left)')
    .replace(/_R$/, ' (Right)')
    .replace(/_/g, ' ');

  // 1. Hippocampus
  if (n.includes('hippocampus') || n.includes('fornix') || n.includes('amygdalohippocampal')) {
    return { regionId: 'hippocampus', hemisphere, isCorticalShell: false, pastelColor: '#c7b8ea', displayName };
  }

  // 2. Amygdala
  if (
    n.includes('amygdal') ||
    n.includes('stria_terminalis')
  ) {
    return { regionId: 'amygdala', hemisphere, isCorticalShell: false, pastelColor: '#e6b8dc', displayName };
  }

  // 3. Parahippocampal / Entorhinal / Perirhinal
  if (
    n.includes('parahippocampal') ||
    n.includes('perirhinal') ||
    n.includes('piriform') ||
    n.includes('gyrus_ambiens')
  ) {
    return { regionId: 'parahippocampal', hemisphere, isCorticalShell: false, pastelColor: '#d0c6ee', displayName };
  }

  // 4. Cingulate
  if (n.includes('cingulate') || n.includes('paracingulate') || n.includes('subcallosal')) {
    return { regionId: 'cingulate', hemisphere, isCorticalShell: false, pastelColor: '#c5d6f5', displayName };
  }

  // 5. Cerebellum
  if (n.includes('cerebell') || n.includes('paravermis') || n.includes('hindbrain')) {
    return { regionId: 'cerebellum', hemisphere, isCorticalShell: false, pastelColor: '#b7cde8', displayName };
  }

  // 6. Brainstem
  if (
    n.includes('pons') ||
    n.includes('pontine') ||
    n.includes('medulla') ||
    n.includes('midbrain') ||
    n.includes('colliculus') ||
    n.includes('substantia_nigra') ||
    n.includes('red_nucleus') ||
    n.includes('olive') ||
    n.includes('cerebral_peduncle') ||
    n.includes('cerebral_aqueduct') ||
    n.includes('fourth_ventricle') ||
    n.includes('pretectal')
  ) {
    return { regionId: 'brainstem', hemisphere, isCorticalShell: false, pastelColor: '#d8c9d4', displayName };
  }

  // 7. Thalamus & Hypothalamus
  if (
    n.includes('thalam') ||
    n.includes('geniculate') ||
    n.includes('habenular') ||
    n.includes('pineal') ||
    n.includes('zona_incerta') ||
    n.includes('hth') ||
    n.includes('mammill') ||
    n.includes('third_ventricle')
  ) {
    return { regionId: 'thalamus', hemisphere, isCorticalShell: false, pastelColor: '#b9dec3', displayName };
  }

  // 8. Basal Ganglia & Basal Forebrain & Internal White Matter / Ventricles
  if (
    n.includes('caudate') ||
    n.includes('putamen') ||
    n.includes('globus_pallidus') ||
    n.includes('accumbens') ||
    n.includes('claustrum') ||
    n.includes('basal_forebrain') ||
    n.includes('septal') ||
    n.includes('corpus_callosum') ||
    n.includes('commissure') ||
    n.includes('white_matter') ||
    n.includes('ventricle') ||
    n.includes('optic_')
  ) {
    return { regionId: 'basal-ganglia', hemisphere, isCorticalShell: false, pastelColor: '#d7c4ee', displayName };
  }

  // 9. Occipital Lobe
  if (
    n.includes('occipital') ||
    n.includes('cuneus') ||
    n.includes('lingual_gyrus')
  ) {
    const color = n.includes('cuneus') || n.includes('superior_occipital') ? '#c6c9eb' : '#d8d2f2';
    return { regionId: 'occipital-lobe', hemisphere, isCorticalShell: true, pastelColor: color, displayName };
  }

  // 10. Parietal Lobe
  if (
    n.includes('parietal') ||
    n.includes('postcentral') ||
    n.includes('supramarginal') ||
    n.includes('angular_gyrus') ||
    n.includes('precuneus') ||
    n.includes('paracentral_lobule_caudal')
  ) {
    const color =
      n.includes('postcentral')
        ? '#f2efd8'
        : n.includes('supramarginal')
          ? '#d2e6f5'
          : '#dfd2ef';
    return { regionId: 'parietal-lobe', hemisphere, isCorticalShell: true, pastelColor: color, displayName };
  }

  // 11. Temporal Lobe (includes insula & fusiform)
  if (
    n.includes('temporal') ||
    n.includes('fusiform') ||
    n.includes('heschls') ||
    n.includes('planum') ||
    n.includes('insular') ||
    n.includes('insula')
  ) {
    const color = n.includes('superior_temporal')
      ? '#dcd4f2'
      : n.includes('middle_temporal')
        ? '#e9cfe6'
        : '#cce7e8';
    return { regionId: 'temporal-lobe', hemisphere, isCorticalShell: true, pastelColor: color, displayName };
  }

  // 12. Frontal Lobe (default for frontal, precentral, orbital, gyrus rectus, olfactory)
  let frontalColor = '#f7c1d3'; // Soft pastel pink (middle frontal gyrus)
  if (n.includes('superior_frontal') || n.includes('paracentral')) {
    frontalColor = '#c5e8c8'; // Soft pastel mint green (just like the reference top midline!)
  } else if (n.includes('precentral')) {
    frontalColor = '#f3eed8'; // Warm cream
  } else if (n.includes('orbital') || n.includes('gyrus_rectus') || n.includes('olfactory') || n.includes('frontomarginal')) {
    frontalColor = '#f5dcbe'; // Soft peach-cream
  } else if (n.includes('inferior_frontal') || n.includes('frontal_pole') || n.includes('operculum')) {
    frontalColor = '#f9b3dc'; // Soft magenta-pink
  }

  return { regionId: 'frontal-lobe', hemisphere, isCorticalShell: true, pastelColor: frontalColor, displayName };
}

/**
 * Computes detailed pharmacokinetic, target-engagement, efficacy, and risk
 * metrics for a given BrainRegion + TherapeuticCompound.
 */
export function analyzeDrugInRegion(
  region: BrainRegion,
  compound: TherapeuticCompound
): RegionDrugAnalysis {
  const isAntibody = compound.molecularWeight > 50000;

  const basePenetration = isAntibody
    ? 44 + region.neuroinflammation * 0.22
    : Math.min(96, 78 + (3.5 - Math.abs(compound.logP - 2.6)) * 4.5);

  const bbbPenetrationPct = Math.round(
    Math.max(18, Math.min(98, basePenetration * region.bbbAccessibility))
  );

  const matchedTargets: string[] = [];
  let weightedExpression = 0;

  const targetCandidates = [...compound.primaryTargets, ...compound.secondaryTargets];
  targetCandidates.forEach((rawTarget, idx) => {
    const clean = rawTarget.split(' ')[0].toUpperCase();
    const mapped =
      clean === 'Aβ' || clean === 'AΒ' || clean === 'AΒ42'
        ? 'APP'
        : clean === 'NF-ΚB'
          ? 'TREM2'
          : clean;
    const expr = region.targetExpression[mapped];
    if (typeof expr === 'number') {
      matchedTargets.push(rawTarget);
      const weight = idx < compound.primaryTargets.length ? 1.0 : 0.45;
      weightedExpression += expr * weight;
    }
  });

  const normExpr =
    matchedTargets.length > 0
      ? Math.min(1, weightedExpression / Math.max(1, compound.primaryTargets.length * 0.85))
      : 0.4;

  let pathologyAlignment = 0.65;
  let primaryAction = 'Neuroprotective modulation';
  let mechanisticRationale = '';

  switch (compound.id) {
    case 'tc-lecanemab':
      pathologyAlignment = region.amyloidBurden / 100;
      primaryAction = 'Soluble Aβ protofibril & plaque clearance';
      mechanisticRationale =
        region.amyloidBurden >= 80
          ? `High cortical Aβ plaque burden (${region.amyloidBurden}%) in ${region.shortName} maximizes FcγR-mediated microglial protofibril clearance, though perivascular amyloid raises local ARIA vigilance.`
          : `Lower baseline amyloid burden (${region.amyloidBurden}%) in ${region.shortName} limits incremental plaque clearance compared with association cortices.`;
      break;

    case 'tc-verubecestat':
      pathologyAlignment = (region.amyloidBurden * 0.6 + (region.targetExpression.BACE1 ?? 0.6) * 40) / 100;
      primaryAction = 'BACE1 β-secretase inhibition (blocks de novo Aβ)';
      mechanisticRationale = `Strong small-molecule BBB permeation (${bbbPenetrationPct}%) combined with ${(region.targetExpression.BACE1 * 100).toFixed(0)}% regional BACE1 density suppresses new Aβ40/42 generation in ${region.shortName}.`;
      break;

    case 'tc-tideglusib':
      pathologyAlignment = (region.tauBurden * 0.7 + (region.targetExpression.GSK3B ?? 0.6) * 30) / 100;
      primaryAction = 'GSK3β kinase inhibition (reduces tau hyperphosphorylation)';
      mechanisticRationale =
        region.tauBurden >= 80
          ? `${region.shortName} harbors severe tau NFT burden (${region.tauBurden}%) and high GSK3β expression; Tideglusib attenuates Ser202/Thr181 phosphorylation along vulnerable pathways.`
          : `Moderate tau burden (${region.tauBurden}%) in ${region.shortName} yields steady kinase stabilization without heavy tangle clearance demand.`;
      break;

    case 'tc-al002':
      pathologyAlignment = (region.neuroinflammation * 0.55 + region.amyloidBurden * 0.45) / 100;
      primaryAction = 'TREM2 microglial activation & plaque barrier restoration';
      mechanisticRationale = `Engages TREM2-expressing microglia in ${region.shortName} (neuroinflammation ${region.neuroinflammation}%), shifting disease-associated microglia toward phagocytic plaque compaction.`;
      break;

    case 'tc-donepezil':
      pathologyAlignment = ((region.targetExpression.ACHE ?? 0.6) * 65 + region.synapticLoss * 0.35) / 100;
      primaryAction = 'AChE inhibition & cholinergic synaptic amplification';
      mechanisticRationale =
        (region.targetExpression.ACHE ?? 0) >= 0.85
          ? `Peak cholinergic receptor & AChE density (${(region.targetExpression.ACHE * 100).toFixed(0)}%) in ${region.shortName} delivers rapid symptomatic synaptic acetylcholine rescue.`
          : `Provides supportive cholinergic tone in ${region.shortName}, secondary to primary Basal Ganglia / Forebrain and Hippocampal projection hubs.`;
      break;

    default:
      pathologyAlignment = (region.neuroinflammation + region.tauBurden + region.amyloidBurden) / 300;
      primaryAction = 'Multi-target anti-amyloid, anti-tau & ROS scavenging';
      mechanisticRationale = `Nanoformulated lipophilic delivery (${bbbPenetrationPct}% regional BBB entry) simultaneously dampens NF-κB cytokines, GSK3β activity, and oxidative stress in ${region.shortName}.`;
      break;
  }

  const targetEngagementPct = Math.round(
    Math.max(15, Math.min(97, (normExpr * 0.55 + pathologyAlignment * 0.45) * 100 * (0.72 + bbbPenetrationPct / 360)))
  );

  const efficacyScore = Math.round(
    Math.max(14, Math.min(96, targetEngagementPct * 0.62 + bbbPenetrationPct * 0.22 + compound.screeningScore * 0.16))
  );

  let rawRisk = 16;
  if (compound.id === 'tc-lecanemab') {
    rawRisk = 12 + region.amyloidBurden * 0.38;
  } else if (compound.id === 'tc-verubecestat') {
    rawRisk = 18 + region.synapticLoss * 0.24;
  } else if (compound.id === 'tc-al002') {
    rawRisk = 15 + region.neuroinflammation * 0.25;
  } else if (compound.id === 'tc-tideglusib') {
    rawRisk = 14 + (region.targetExpression.GSK3B ?? 0.5) * 18;
  } else if (compound.id === 'tc-donepezil') {
    rawRisk = 12 + (region.targetExpression.ACHE ?? 0.5) * 14;
  } else {
    rawRisk = 10 + region.neuroinflammation * 0.12;
  }

  const adverseRiskScore = Math.round(Math.max(8, Math.min(62, rawRisk)));
  const riskLabel: 'Low' | 'Moderate' | 'Elevated' =
    adverseRiskScore >= 40 ? 'Elevated' : adverseRiskScore >= 25 ? 'Moderate' : 'Low';

  return {
    compoundId: compound.id,
    compoundName: compound.name,
    drugClass: compound.class,
    regionId: region.id,
    regionName: region.name,
    bbbPenetrationPct,
    targetEngagementPct,
    efficacyScore,
    adverseRiskScore,
    riskLabel,
    primaryAction,
    mechanisticRationale,
    engagedTargets: matchedTargets.length > 0 ? matchedTargets : compound.primaryTargets,
  };
}

export function getAllDrugAnalysesForRegion(region: BrainRegion): RegionDrugAnalysis[] {
  return THERAPEUTIC_COMPOUNDS.map((compound) => analyzeDrugInRegion(region, compound)).sort(
    (a, b) => b.efficacyScore - a.efficacyScore
  );
}

export function getAllRegionAnalysesForDrug(compound: TherapeuticCompound): RegionDrugAnalysis[] {
  return BRAIN_REGIONS.map((region) => analyzeDrugInRegion(region, compound)).sort(
    (a, b) => b.efficacyScore - a.efficacyScore
  );
}
