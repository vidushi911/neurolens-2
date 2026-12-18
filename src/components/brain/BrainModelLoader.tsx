import { useEffect, useMemo, useRef } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import {
  BRAIN_REGIONS,
  BrainRegion,
  analyzeDrugInRegion,
  classifyAllenMesh,
} from '../../data/brainRegions';
import { TherapeuticCompound } from '../../data/therapeuticSimulatorData';

export type CutawayMode = 'full' | 'left-cutaway' | 'right-cutaway' | 'deep';

const ALLEN_GLB_PATH = '/models/3d-vh-m-allen-brain.glb';

interface BrainModelLoaderProps {
  onRegionClick: (region: BrainRegion | null, meshName?: string) => void;
  onRegionHover: (regionId: string | null, meshName?: string | null) => void;
  selectedRegion: BrainRegion | null;
  hoveredRegion: string | null;
  cutawayMode: CutawayMode;
  hiddenRegions: Set<string>;
  selectedCompound: TherapeuticCompound;
  drugOverlayEnabled: boolean;
  onModelStatus: (status: {
    state: 'loading' | 'ready' | 'error';
    meshCount?: number;
    errorMessage?: string;
  }) => void;
}

function getDrugEfficacyColor(score: number): string {
  if (score >= 80) return '#1591EA';
  if (score >= 68) return '#38bdf8';
  if (score >= 54) return '#6fbbf3';
  if (score >= 40) return '#DBE9FA';
  return '#e2ddd0';
}

interface MeshEntry {
  mesh: THREE.Mesh;
  regionId: string;
  hemisphere: 'L' | 'R' | 'C';
  isCorticalShell: boolean;
  pastelColor: string;
  displayName: string;
  material: THREE.MeshStandardMaterial;
}

export default function BrainModelLoader({
  onRegionClick,
  onRegionHover,
  selectedRegion,
  hoveredRegion,
  cutawayMode,
  hiddenRegions,
  selectedCompound,
  drugOverlayEnabled,
  onModelStatus,
}: BrainModelLoaderProps) {
  const rootGroupRef = useRef<THREE.Group>(null!);
  const gltf = useGLTF(ALLEN_GLB_PATH);

  const regionMap = useMemo(() => {
    const map: Record<string, BrainRegion> = {};
    BRAIN_REGIONS.forEach((r) => {
      map[r.id] = r;
    });
    return map;
  }, []);

  // Clone scene once, center & normalize to 2.25-unit span, and create per-mesh materials
  const { clonedScene, meshEntries, normScale, centerOffset } = useMemo(() => {
    const clone = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 2.25 / maxDim;

    const entries: MeshEntry[] = [];
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        const info = classifyAllenMesh(mesh.name || '');
        const mat = new THREE.MeshStandardMaterial({
          color: info.pastelColor,
          roughness: 0.48,
          metalness: 0.04,
        });
        mesh.material = mat;
        mesh.userData = {
          regionId: info.regionId,
          displayName: info.displayName,
        };

        entries.push({
          mesh,
          ...info,
          material: mat,
        });
      }
    });

    return {
      clonedScene: clone,
      meshEntries: entries,
      normScale: scale,
      centerOffset: center,
    };
  }, [gltf]);

  useEffect(() => {
    onModelStatus({ state: 'ready', meshCount: meshEntries.length });
  }, [meshEntries.length, onModelStatus]);

  // Precompute drug efficacy colors when Drug Map is enabled
  const drugColorsByRegion = useMemo(() => {
    if (!drugOverlayEnabled) return null;
    const map: Record<string, string> = {};
    BRAIN_REGIONS.forEach((r) => {
      const analysis = analyzeDrugInRegion(r, selectedCompound);
      map[r.id] = getDrugEfficacyColor(analysis.efficacyScore);
    });
    return map;
  }, [selectedCompound, drugOverlayEnabled]);

  // Update mesh visibility, colors, emissive highlights, and cutaway mode reactively
  useEffect(() => {
    meshEntries.forEach((entry) => {
      const { mesh, regionId, hemisphere, isCorticalShell, pastelColor, material } = entry;
      const isHiddenByList = hiddenRegions.has(regionId);

      // Cutaway rules matching reference controls
      let visible = !isHiddenByList;
      if (visible && cutawayMode === 'left-cutaway' && hemisphere === 'L' && isCorticalShell) {
        visible = false;
      } else if (visible && cutawayMode === 'right-cutaway' && hemisphere === 'R' && isCorticalShell) {
        visible = false;
      } else if (visible && cutawayMode === 'deep' && isCorticalShell) {
        visible = false;
      }

      mesh.visible = visible;
      if (!visible) return;

      const isSelected = selectedRegion?.id === regionId;
      const isHovered = hoveredRegion === regionId;

      const targetHex =
        drugColorsByRegion && drugColorsByRegion[regionId]
          ? drugColorsByRegion[regionId]
          : pastelColor;

      material.color.set(targetHex);

      if (isSelected) {
        material.emissive.set('#1591EA');
        material.emissiveIntensity = 0.28;
      } else if (isHovered) {
        material.emissive.set('#38bdf8');
        material.emissiveIntensity = 0.22;
      } else {
        material.emissive.set('#000000');
        material.emissiveIntensity = 0;
      }

      const dimmed = selectedRegion && !isSelected;
      material.transparent = Boolean(dimmed);
      material.opacity = dimmed ? 0.45 : 1.0;
      material.needsUpdate = true;
    });
  }, [meshEntries, hiddenRegions, cutawayMode, selectedRegion, hoveredRegion, drugColorsByRegion]);

  // Gentle organic float
  useFrame(({ clock }) => {
    if (!rootGroupRef.current) return;
    rootGroupRef.current.position.y = Math.sin(clock.getElapsedTime() * 1.0) * 0.015;
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const { regionId, displayName } = e.object.userData || {};
    if (regionId) {
      onRegionHover(regionId, displayName || null);
    }
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onRegionHover(null, null);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const { regionId, displayName } = e.object.userData || {};
    if (regionId && regionMap[regionId]) {
      onRegionClick(regionMap[regionId], displayName);
    }
  };

  return (
    <group ref={rootGroupRef}>
      <group
        scale={normScale}
        position={[
          -centerOffset.x * normScale,
          -centerOffset.y * normScale,
          -centerOffset.z * normScale,
        ]}
      >
        <primitive
          object={clonedScene}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
          onClick={handleClick}
        />
      </group>
    </group>
  );
}

useGLTF.preload(ALLEN_GLB_PATH);
