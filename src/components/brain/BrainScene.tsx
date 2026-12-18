import React, { Component, Suspense, useRef, useState, useCallback, useEffect, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import gsap from 'gsap';
import BrainModelLoader, { type CutawayMode } from './BrainModelLoader';
import { BrainUI } from './BrainUI';
import { BrainFallback3D } from './BrainFallback3D';
import {
  BRAIN_REGIONS,
  BrainRegion,
  analyzeDrugInRegion,
  getAllRegionAnalysesForDrug,
} from '../../data/brainRegions';
import {
  THERAPEUTIC_COMPOUNDS,
  TherapeuticCompound,
} from '../../data/therapeuticSimulatorData';
import { Pill, Activity, Sparkles, RotateCw, RotateCcw } from 'lucide-react';

// 3/4 anterior-lateral angle matching the Allen Reference Atlas screenshot
const DEFAULT_CAMERA_POS: [number, number, number] = [-1.95, 0.55, 2.35];

function checkWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const ctx =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('experimental-webgl', { failIfMajorPerformanceCaveat: false });
    return Boolean(ctx);
  } catch {
    return false;
  }
}

/* ───────── Error Boundary falling back seamlessly to Decimated Allen Canvas3D ───────── */
class CanvasErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/* ───────── Warm Anatomical Studio Lighting Rig (Matches Reference Screenshot) ───────── */
function LightingRig() {
  const keyRef = useRef<THREE.DirectionalLight>(null!);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 0.08;
    if (keyRef.current) {
      keyRef.current.position.x = Math.sin(t) * 0.35 + 3.5;
      keyRef.current.position.y = Math.cos(t * 0.6) * 0.25 + 4.0;
    }
  });

  return (
    <>
      <directionalLight ref={keyRef} position={[3.5, 4, 2.5]} intensity={1.95} color="#fff7eb" />
      <directionalLight position={[-3.2, 1.5, 1.2]} intensity={0.9} color="#e2b4ae" />
      <directionalLight position={[0, 0.8, -4.0]} intensity={1.0} color="#cfe2f7" />
      <ambientLight intensity={0.85} color="#faf8f4" />
      <pointLight position={[0, -3, 0]} intensity={0.45} color="#f5e6c8" distance={8} decay={2} />
      <hemisphereLight args={['#faf8f4', '#7a5c4a', 0.5]} />
    </>
  );
}

/* ───────── Camera Controller (GSAP focus + zoom + reset) ───────── */
function CameraController({
  controlsRef,
  selectedRegion,
  zoomLevel,
  resetSignal,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  selectedRegion: BrainRegion | null;
  zoomLevel: number;
  resetSignal: number;
}) {
  const { camera } = useThree();

  useEffect(() => {
    if (!selectedRegion) return;
    const [cx, cy, cz] = selectedRegion.cameraOffset;
    const [tx, ty, tz] = selectedRegion.targetOffset;
    gsap.to(camera.position, {
      x: cx,
      y: cy,
      z: cz,
      duration: 1.05,
      ease: 'power3.out',
    });
    if (controlsRef.current) {
      gsap.to(controlsRef.current.target, {
        x: tx,
        y: ty,
        z: tz,
        duration: 1.05,
        ease: 'power3.out',
        onUpdate: () => controlsRef.current?.update(),
      });
    }
  }, [selectedRegion, camera, controlsRef]);

  useEffect(() => {
    if (resetSignal === 0) return;
    gsap.to(camera.position, {
      x: DEFAULT_CAMERA_POS[0],
      y: DEFAULT_CAMERA_POS[1],
      z: DEFAULT_CAMERA_POS[2],
      duration: 0.95,
      ease: 'power3.out',
    });
    if (controlsRef.current) {
      gsap.to(controlsRef.current.target, {
        x: 0,
        y: 0,
        z: 0,
        duration: 0.95,
        ease: 'power3.out',
        onUpdate: () => controlsRef.current?.update(),
      });
    }
  }, [resetSignal, camera, controlsRef]);

  // Apply +/- zoom button changes smoothly
  useEffect(() => {
    const baseDist = Math.hypot(...DEFAULT_CAMERA_POS);
    const targetDist = baseDist / zoomLevel;
    const dir = camera.position.clone().normalize();
    if (dir.lengthSq() > 0) {
      gsap.to(camera.position, {
        x: dir.x * targetDist,
        y: dir.y * targetDist,
        z: dir.z * targetDist,
        duration: 0.35,
        ease: 'power2.out',
      });
    }
  }, [zoomLevel, camera]);

  return null;
}

interface BrainSceneProps {
  onOpenGeneModal?: (symbol: string) => void;
}

/* ───────── BrainScene Root (Allen Reference Atlas + Drug Analysis) ───────── */
export const BrainScene: React.FC<BrainSceneProps> = ({ onOpenGeneModal }) => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const webglSupported = useMemo(() => checkWebGLSupport(), []);

  const [selectedRegion, setSelectedRegion] = useState<BrainRegion | null>(null);
  const [selectedMeshName, setSelectedMeshName] = useState<string | null>(null);
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);
  const [hoveredMeshName, setHoveredMeshName] = useState<string | null>(null);
  const [cutawayMode, setCutawayMode] = useState<CutawayMode>('full');
  const [hiddenRegions, setHiddenRegions] = useState<Set<string>>(new Set());
  const [autoRotate, setAutoRotate] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(1.0);
  const [resetSignal, setResetSignal] = useState(0);
  const [selectedCompound, setSelectedCompound] = useState<TherapeuticCompound>(
    THERAPEUTIC_COMPOUNDS[0]
  );
  // Default to authentic Allen pastel gyri colors from the reference screenshot; user can toggle Drug Map ON anytime
  const [drugOverlayEnabled, setDrugOverlayEnabled] = useState(false);
  const [modelStatus, setModelStatus] = useState<{
    state: 'loading' | 'ready' | 'error';
    meshCount?: number;
    errorMessage?: string;
  }>({ state: 'loading', meshCount: 283 });

  const handleRegionClick = useCallback((region: BrainRegion | null, meshName?: string) => {
    setSelectedRegion(region);
    setSelectedMeshName(meshName ?? null);
  }, []);

  const handleRegionHover = useCallback(
    (regionId: string | null, meshName?: string | null) => {
      setHoveredRegion(regionId);
      setHoveredMeshName(meshName ?? null);
      document.body.style.cursor = regionId ? 'pointer' : 'auto';
    },
    []
  );

  const handleToggleVisibility = useCallback((regionId: string) => {
    setHiddenRegions((prev) => {
      const next = new Set(prev);
      if (next.has(regionId)) next.delete(regionId);
      else next.add(regionId);
      return next;
    });
  }, []);

  const handleShowAll = useCallback(() => {
    setHiddenRegions(new Set());
  }, []);

  const handleResetCamera = useCallback(() => {
    setSelectedRegion(null);
    setSelectedMeshName(null);
    setZoomLevel(1.0);
    setResetSignal((n) => n + 1);
  }, []);

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  const rankedRegionAnalyses = getAllRegionAnalysesForDrug(selectedCompound);
  const activeRegion = selectedRegion ?? BRAIN_REGIONS[0];
  const activeMobileAnalysis = analyzeDrugInRegion(activeRegion, selectedCompound);

  const software3DBrain = (
    <BrainFallback3D
      selectedRegion={selectedRegion}
      hoveredRegion={hoveredRegion}
      cutawayMode={cutawayMode}
      hiddenRegions={hiddenRegions}
      autoRotate={autoRotate}
      zoomLevel={zoomLevel}
      selectedCompound={selectedCompound}
      drugOverlayEnabled={drugOverlayEnabled}
      resetSignal={resetSignal}
      onRegionClick={handleRegionClick}
      onRegionHover={handleRegionHover}
      onMeshCountReady={(c) => setModelStatus({ state: 'ready', meshCount: c })}
    />
  );

  return (
    <div className="max-w-7xl mx-auto pb-12 space-y-5 font-sans">
      {/* ── TOP ATLAS HEADER + CONTROLS (Matches Reference Screenshot) ── */}
      <div className="bg-[#FAF6EE] px-5 py-4 rounded-2xl border border-[#14120f]/15 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-bold text-[#14120f] tracking-tight">
                Interactive 3D Brain Atlas
              </h1>
              <span className="px-2 py-0.5 rounded bg-[#F0EAD6] border border-[#14120f]/20 text-[10px] font-mono font-bold text-[#14120f]/80 uppercase">
                ALLEN REFERENCE (HRA V1.2)
              </span>
            </div>
            <p className="text-xs text-[#14120f]/65 mt-0.5">
              General neuroanatomy &amp; Alzheimer&apos;s vulnerability mapping · {modelStatus.meshCount || 283} segmented structures
            </p>
          </div>

          {/* Cutaway + Zoom + Rotate + Reset Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* 4 Dissection Buttons */}
            <div className="inline-flex items-center bg-[#F0EAD6] p-1 rounded-xl border border-[#14120f]/15">
              {(
                [
                  { id: 'full', label: 'Full Brain' },
                  { id: 'left-cutaway', label: 'Left Cutaway' },
                  { id: 'right-cutaway', label: 'Right Cutaway' },
                  { id: 'deep', label: 'Deep Structures' },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => setCutawayMode(mode.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                    cutawayMode === mode.id
                      ? 'bg-[#2a211b] text-white shadow-2xs'
                      : 'text-[#14120f]/75 hover:text-[#14120f]'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            {/* - Zoom + */}
            <div className="inline-flex items-center bg-[#F0EAD6] rounded-xl border border-[#14120f]/15 px-1.5 py-1 text-[11px] font-mono text-[#14120f]">
              <button
                onClick={() => setZoomLevel((z) => Math.max(0.7, +(z - 0.15).toFixed(2)))}
                className="px-2 py-0.5 hover:bg-white rounded cursor-pointer font-bold"
                title="Zoom Out"
              >
                −
              </button>
              <span className="px-1.5 text-[10px] font-semibold">Zoom</span>
              <button
                onClick={() => setZoomLevel((z) => Math.min(1.8, +(z + 0.15).toFixed(2)))}
                className="px-2 py-0.5 hover:bg-white rounded cursor-pointer font-bold"
                title="Zoom In"
              >
                +
              </button>
            </div>

            {/* Rotating Toggle */}
            <button
              onClick={() => setAutoRotate((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F0EAD6] border border-[#14120f]/15 text-[11px] font-semibold text-[#14120f] hover:bg-white cursor-pointer"
            >
              <RotateCw className={`w-3 h-3 ${autoRotate ? 'animate-spin' : ''}`} />
              <span>{autoRotate ? 'Rotating' : 'Paused'}</span>
            </button>

            {/* Reset View */}
            <button
              onClick={handleResetCamera}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#F0EAD6] border border-[#14120f]/15 text-[11px] font-semibold text-[#14120f] hover:bg-white cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset View</span>
            </button>
          </div>
        </div>

        {/* Drug Overlay & Compound Selector Bar */}
        <div className="pt-2 border-t border-[#14120f]/10 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-mono font-bold uppercase text-[#14120f]/55 flex items-center gap-1 mr-1">
              <Pill className="w-3 h-3 text-[#1591EA]" />
              Drug Analysis:
            </span>
            {THERAPEUTIC_COMPOUNDS.map((compound) => {
              const isSelected = compound.id === selectedCompound.id;
              return (
                <button
                  key={compound.id}
                  onClick={() => setSelectedCompound(compound)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#DBE9FA] border-[#1591EA] text-[#14120f]'
                      : 'bg-white border-[#14120f]/15 text-[#14120f]/75 hover:bg-[#F0EAD6]'
                  }`}
                >
                  {compound.name}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setDrugOverlayEnabled((v) => !v)}
            className={`px-3 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer transition-colors ${
              drugOverlayEnabled
                ? 'bg-[#1591EA] border-[#1591EA] text-white'
                : 'bg-[#DBE9FA] border-[#1591EA]/40 text-[#14120f]'
            }`}
          >
            {drugOverlayEnabled ? 'Color Mode: Drug Efficacy Heatmap' : 'Color Mode: Allen Atlas Pastel'}
          </button>
        </div>
      </div>

      {/* ── MAIN 3D ALLEN REFERENCE BRAIN VIEWPORT (Matches Reference Screenshot Background) ── */}
      <div
        className="relative h-[580px] sm:h-[630px] w-full rounded-2xl border border-[#14120f]/15 overflow-hidden shadow-sm"
        style={{
          background: 'radial-gradient(circle at 50% 45%, #faf8f4 0%, #F0EAD6 100%)',
        }}
      >
        {webglSupported ? (
          <CanvasErrorBoundary fallback={software3DBrain}>
            <Canvas
              dpr={[1, 1.5]}
              camera={{ position: DEFAULT_CAMERA_POS, fov: 36, near: 0.1, far: 100 }}
              gl={{
                antialias: true,
                alpha: true,
                powerPreference: 'default',
                failIfMajorPerformanceCaveat: false,
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.05,
                outputColorSpace: THREE.SRGBColorSpace,
              }}
              onPointerMissed={() => {
                setSelectedRegion(null);
                setSelectedMeshName(null);
              }}
            >
              <LightingRig />

              <Suspense fallback={null}>
                <BrainModelLoader
                  onRegionClick={handleRegionClick}
                  onRegionHover={handleRegionHover}
                  selectedRegion={selectedRegion}
                  hoveredRegion={hoveredRegion}
                  cutawayMode={cutawayMode}
                  hiddenRegions={hiddenRegions}
                  selectedCompound={selectedCompound}
                  drugOverlayEnabled={drugOverlayEnabled}
                  onModelStatus={setModelStatus}
                />

                {/* Soft ground shadow directly under the Allen brain */}
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.32, 0]}>
                  <circleGeometry args={[1.65, 48]} />
                  <meshBasicMaterial color="#7a5c4a" transparent opacity={0.10} />
                </mesh>
              </Suspense>

              <OrbitControls
                ref={controlsRef}
                enablePan={true}
                enableZoom={true}
                minDistance={1.8}
                maxDistance={7.5}
                minPolarAngle={Math.PI * 0.08}
                maxPolarAngle={Math.PI * 0.92}
                rotateSpeed={0.65}
                zoomSpeed={0.85}
                panSpeed={0.7}
                dampingFactor={0.07}
                enableDamping
                autoRotate={autoRotate && !selectedRegion}
                autoRotateSpeed={0.45}
              />

              <CameraController
                controlsRef={controlsRef}
                selectedRegion={selectedRegion}
                zoomLevel={zoomLevel}
                resetSignal={resetSignal}
              />
            </Canvas>
          </CanvasErrorBoundary>
        ) : (
          software3DBrain
        )}

        <BrainUI
          selectedRegion={selectedRegion}
          selectedMeshName={selectedMeshName}
          hoveredRegion={hoveredRegion}
          hoveredMeshName={hoveredMeshName}
          hiddenRegions={hiddenRegions}
          selectedCompound={selectedCompound}
          drugOverlayEnabled={drugOverlayEnabled}
          onSelectRegion={(r) => {
            setSelectedRegion(r);
            setSelectedMeshName(null);
          }}
          onToggleRegionVisibility={handleToggleVisibility}
          onShowAllRegions={handleShowAll}
          onOpenGeneModal={onOpenGeneModal}
        />
      </div>

      {/* Mobile Inspector Fallback (visible < md) */}
      <div className="md:hidden bg-[#FAF6EE] p-4 rounded-2xl border border-[#14120f]/15 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#14120f]">{activeRegion.name}</h2>
          <span className="text-[10px] font-mono font-bold bg-[#DBE9FA] text-[#14120f] px-2 py-0.5 rounded-full">
            {activeRegion.braakStage}
          </span>
        </div>
        <p className="text-xs text-[#14120f]/75">{activeRegion.anatomySummary}</p>
        <div className="p-3 rounded-xl bg-[#DBE9FA]/60 border border-[#1591EA]/30 space-y-1.5">
          <div className="text-xs font-bold text-[#1591EA] flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {selectedCompound.name}: {activeMobileAnalysis.efficacyScore}% Efficacy ·{' '}
              {activeMobileAnalysis.bbbPenetrationPct}% BBB
            </span>
          </div>
          <p className="text-[11px] text-[#14120f]/80">{activeMobileAnalysis.mechanisticRationale}</p>
        </div>
      </div>

      {/* ── REGIONAL DRUG ANALYSIS BREAKDOWN TABLE (All 12 Anatomical Regions) ── */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-[#1591EA]" />
              <span>
                Regional Pharmacological Breakdown — {selectedCompound.name}
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Click any brain region row to focus the 3D Allen Reference Brain camera and inspect target engagement, BBB delivery, and regional risk.
            </p>
          </div>
          <span className="text-[11px] font-mono font-semibold text-[#14120f] bg-[#DBE9FA] border border-[#1591EA]/30 px-2.5 py-1 rounded-lg self-start sm:self-auto">
            Primary Targets: {selectedCompound.primaryTargets.join(', ')}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] font-mono uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Brain Region</th>
                <th className="py-3 px-3">Braak / Stage</th>
                <th className="py-3 px-3">BBB Uptake</th>
                <th className="py-3 px-3">Target Engagement</th>
                <th className="py-3 px-3">Predicted Efficacy</th>
                <th className="py-3 px-3">Regional Risk</th>
                <th className="py-3 px-4">Primary Action in Region</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rankedRegionAnalyses.map((row) => {
                const regionObj = BRAIN_REGIONS.find((r) => r.id === row.regionId)!;
                const isSelected = selectedRegion?.id === row.regionId;
                return (
                  <tr
                    key={row.regionId}
                    onClick={() => {
                      setSelectedRegion(regionObj);
                      setSelectedMeshName(null);
                    }}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#DBE9FA]/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: regionObj.color }}
                        />
                        <span>{regionObj.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                      {regionObj.braakStage}
                    </td>
                    <td className="py-3 px-3 font-mono font-semibold text-slate-800">
                      {row.bbbPenetrationPct}%
                    </td>
                    <td className="py-3 px-3 font-mono font-semibold text-[#1591EA]">
                      {row.targetEngagementPct}%
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#1591EA]"
                            style={{ width: `${row.efficacyScore}%` }}
                          />
                        </div>
                        <span className="font-mono font-bold text-slate-900">
                          {row.efficacyScore}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                          row.riskLabel === 'Elevated'
                            ? 'bg-amber-100 text-amber-800'
                            : row.riskLabel === 'Moderate'
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {row.riskLabel} ({row.adverseRiskScore}%)
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 max-w-xs">
                      {row.primaryAction}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BrainScene;
