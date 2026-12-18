import React, { useEffect, useRef, useState } from 'react';
import {
  BRAIN_REGIONS,
  BrainRegion,
  analyzeDrugInRegion,
  classifyAllenMesh,
} from '../../data/brainRegions';
import { TherapeuticCompound } from '../../data/therapeuticSimulatorData';
import type { CutawayMode } from './BrainModelLoader';

interface RawLiteMesh {
  n: string;
  v: number[];
  t: number[];
}

interface ParsedLiteMesh {
  name: string;
  displayName: string;
  regionId: string;
  hemisphere: 'L' | 'R' | 'C';
  isCorticalShell: boolean;
  pastelColor: string;
  verts: Float32Array;
  tris: Uint16Array;
}

interface BrainFallback3DProps {
  selectedRegion: BrainRegion | null;
  hoveredRegion: string | null;
  cutawayMode: CutawayMode;
  hiddenRegions: Set<string>;
  autoRotate: boolean;
  zoomLevel: number;
  selectedCompound: TherapeuticCompound;
  drugOverlayEnabled: boolean;
  resetSignal: number;
  onRegionClick: (region: BrainRegion | null, meshName?: string) => void;
  onRegionHover: (regionId: string | null, meshName?: string | null) => void;
  onMeshCountReady?: (count: number) => void;
}

function getDrugColor(score: number): string {
  if (score >= 80) return '#1591EA';
  if (score >= 68) return '#38bdf8';
  if (score >= 54) return '#6fbbf3';
  if (score >= 40) return '#DBE9FA';
  return '#e2ddd0';
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export const BrainFallback3D: React.FC<BrainFallback3DProps> = ({
  selectedRegion,
  hoveredRegion,
  cutawayMode,
  hiddenRegions,
  autoRotate,
  zoomLevel,
  selectedCompound,
  drugOverlayEnabled,
  resetSignal,
  onRegionClick,
  onRegionHover,
  onMeshCountReady,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [meshes, setMeshes] = useState<ParsedLiteMesh[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  // Start at the exact 3/4 anterior-left view from the Allen Reference Atlas screenshot
  const rotRef = useRef({ yaw: -0.68, pitch: 0.16, zoom: 1.0 });
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0, moved: false });
  const triHitsRef = useRef<
    Array<{
      x0: number; y0: number; x1: number; y1: number; x2: number; y2: number;
      regionId: string; displayName: string;
    }>
  >([]);

  // Fetch the decimated real Allen Reference Atlas 3D mesh JSON
  useEffect(() => {
    let mounted = true;
    fetch('/models/allen-brain-lite.json')
      .then((res) => res.json())
      .then((raw: RawLiteMesh[]) => {
        if (!mounted) return;
        const parsed = raw.map((item) => {
          const info = classifyAllenMesh(item.n);
          return {
            name: item.n,
            ...info,
            verts: new Float32Array(item.v),
            tris: new Uint16Array(item.t),
          };
        });
        setMeshes(parsed);
        setLoading(false);
        onMeshCountReady?.(283);
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [onMeshCountReady]);

  useEffect(() => {
    rotRef.current.zoom = zoomLevel;
  }, [zoomLevel]);

  useEffect(() => {
    if (resetSignal > 0) {
      rotRef.current = { yaw: -0.68, pitch: 0.16, zoom: 1.0 };
    }
  }, [resetSignal]);

  useEffect(() => {
    if (!selectedRegion) return;
    const [cx, cy, cz] = selectedRegion.cameraOffset;
    rotRef.current.yaw = Math.atan2(cx, cz);
    rotRef.current.pitch = Math.max(-0.55, Math.min(0.65, cy * 0.35));
  }, [selectedRegion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || meshes.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    const regionMap: Record<string, BrainRegion> = {};
    BRAIN_REGIONS.forEach((r) => {
      regionMap[r.id] = r;
    });

    // Normalized light vector (upper-front-right warm studio key light)
    const lx = 0.45;
    const ly = 0.72;
    const lz = 0.53;

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (autoRotate && !selectedRegion && !dragRef.current.active) {
        rotRef.current.yaw += dt * 0.34;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(300, rect.width);
      const h = Math.max(300, rect.height);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const centerX = w * 0.5;
      const centerY = h * 0.48;

      // Soft contact shadow directly underneath brain (matching reference screenshot)
      const shadowGrad = ctx.createRadialGradient(centerX, h * 0.80, 12, centerX, h * 0.80, 180);
      shadowGrad.addColorStop(0, 'rgba(122, 92, 74, 0.20)');
      shadowGrad.addColorStop(0.55, 'rgba(122, 92, 74, 0.08)');
      shadowGrad.addColorStop(1, 'rgba(122, 92, 74, 0)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.ellipse(centerX, h * 0.80, 185, 34, 0, 0, Math.PI * 2);
      ctx.fill();

      const { yaw, pitch, zoom } = rotRef.current;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);
      const camDist = 4.4 / zoom;
      const fovScale = Math.min(w, h) * 0.78;

      // Precompute drug colors per region
      const drugRgbMap: Record<string, [number, number, number]> = {};
      if (drugOverlayEnabled) {
        BRAIN_REGIONS.forEach((r) => {
          const eff = analyzeDrugInRegion(r, selectedCompound).efficacyScore;
          drugRgbMap[r.id] = hexToRgb(getDrugColor(eff));
        });
      }

      // Collect visible, front-facing triangles for painter's-algorithm Z-sort
      const drawTris: Array<{
        z: number;
        x0: number; y0: number; x1: number; y1: number; x2: number; y2: number;
        fill: string;
        stroke: string;
        regionId: string;
        displayName: string;
      }> = [];

      for (let mIdx = 0; mIdx < meshes.length; mIdx++) {
        const m = meshes[mIdx];
        if (hiddenRegions.has(m.regionId)) continue;
        if (cutawayMode === 'left-cutaway' && m.hemisphere === 'L' && m.isCorticalShell) continue;
        if (cutawayMode === 'right-cutaway' && m.hemisphere === 'R' && m.isCorticalShell) continue;
        if (cutawayMode === 'deep' && m.isCorticalShell) continue;

        const isSelected = selectedRegion?.id === m.regionId;
        const isHovered = hoveredRegion === m.regionId;
        const dimmed = selectedRegion && !isSelected;

        const baseRgb = drugOverlayEnabled
          ? drugRgbMap[m.regionId] || hexToRgb(m.pastelColor)
          : hexToRgb(m.pastelColor);

        const verts = m.verts;
        const vCount = verts.length / 3;
        const px = new Float32Array(vCount);
        const py = new Float32Array(vCount);
        const pz = new Float32Array(vCount);
        const rxArr = new Float32Array(vCount);
        const ryArr = new Float32Array(vCount);
        const rzArr = new Float32Array(vCount);

        for (let i = 0; i < vCount; i++) {
          const vx = verts[i * 3];
          const vy = verts[i * 3 + 1];
          const vz = verts[i * 3 + 2];

          const x1 = vx * cosY - vz * sinY;
          const z1 = vx * sinY + vz * cosY;
          const y2 = vy * cosP - z1 * sinP;
          const z2 = vy * sinP + z1 * cosP;

          rxArr[i] = x1;
          ryArr[i] = y2;
          rzArr[i] = z2;

          const s = fovScale / Math.max(0.5, camDist - z2);
          px[i] = centerX + x1 * s;
          py[i] = centerY - y2 * s;
          pz[i] = z2;
        }

        const tris = m.tris;
        for (let t = 0; t < tris.length; t += 3) {
          const i0 = tris[t];
          const i1 = tris[t + 1];
          const i2 = tris[t + 2];

          const sx0 = px[i0], sy0 = py[i0];
          const sx1 = px[i1], sy1 = py[i1];
          const sx2 = px[i2], sy2 = py[i2];

          // Screen-space backface culling
          const cross2d = (sx1 - sx0) * (sy2 - sy0) - (sy1 - sy0) * (sx2 - sx0);
          if (cross2d >= 0) continue;

          // Compute 3D face normal for smooth anatomical shading
          const ux = rxArr[i1] - rxArr[i0];
          const uy = ryArr[i1] - ryArr[i0];
          const uz = rzArr[i1] - rzArr[i0];
          const vx = rxArr[i2] - rxArr[i0];
          const vy = ryArr[i2] - ryArr[i0];
          const vz = rzArr[i2] - rzArr[i0];

          let nx = uy * vz - uz * vy;
          let ny = uz * vx - ux * vz;
          let nz = ux * vy - uy * vx;
          const nLen = Math.hypot(nx, ny, nz) || 1;
          nx /= nLen;
          ny /= nLen;
          nz /= nLen;

          const dot = Math.max(0, nx * lx + ny * ly + nz * lz);
          // Warm ambient + soft directional shading + subtle rim highlight
          const rim = Math.pow(Math.max(0, 1 - Math.abs(nz)), 2) * 0.14;
          let shade = 0.66 + dot * 0.36 + rim;
          if (isSelected) shade += 0.08;
          if (isHovered) shade += 0.06;

          const r = Math.min(255, Math.round(baseRgb[0] * shade + (isSelected ? 10 : 0)));
          const g = Math.min(255, Math.round(baseRgb[1] * shade + (isSelected ? 22 : 0)));
          const b = Math.min(255, Math.round(baseRgb[2] * shade + (isSelected ? 36 : 0)));
          const alpha = dimmed ? 0.38 : 1;

          drawTris.push({
            z: (pz[i0] + pz[i1] + pz[i2]) / 3,
            x0: sx0, y0: sy0, x1: sx1, y1: sy1, x2: sx2, y2: sy2,
            fill: `rgba(${r},${g},${b},${alpha})`,
            stroke: `rgba(${Math.max(0, r - 14)},${Math.max(0, g - 14)},${Math.max(0, b - 14)},${alpha * 0.45})`,
            regionId: m.regionId,
            displayName: m.displayName,
          });
        }
      }

      drawTris.sort((a, b) => a.z - b.z);

      for (let i = 0; i < drawTris.length; i++) {
        const tri = drawTris[i];
        ctx.beginPath();
        ctx.moveTo(tri.x0, tri.y0);
        ctx.lineTo(tri.x1, tri.y1);
        ctx.lineTo(tri.x2, tri.y2);
        ctx.closePath();
        ctx.fillStyle = tri.fill;
        ctx.fill();
        ctx.strokeStyle = tri.stroke;
        ctx.lineWidth = 0.4;
        ctx.stroke();
      }

      triHitsRef.current = drawTris;
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [
    meshes,
    selectedRegion,
    hoveredRegion,
    cutawayMode,
    hiddenRegions,
    autoRotate,
    selectedCompound,
    drugOverlayEnabled,
  ]);

  const pointInTri = (px: number, py: number, t: { x0: number; y0: number; x1: number; y1: number; x2: number; y2: number }) => {
    const d1 = (px - t.x1) * (t.y0 - t.y1) - (t.x0 - t.x1) * (py - t.y1);
    const d2 = (px - t.x2) * (t.y1 - t.y2) - (t.x1 - t.x2) * (py - t.y2);
    const d3 = (px - t.x0) * (t.y2 - t.y0) - (t.x2 - t.x0) * (py - t.y0);
    const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
    const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(hasNeg && hasPos);
  };

  const findHit = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const hits = triHitsRef.current;
    for (let i = hits.length - 1; i >= 0; i--) {
      if (pointInTri(x, y, hits[i])) {
        return hits[i];
      }
    }
    return null;
  };

  return (
    <div className="relative h-full w-full select-none">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center text-xs font-mono text-[#14120f]/70">
          Loading Allen Reference 3D Brain Atlas (283 structures)...
        </div>
      )}
      <canvas
        ref={canvasRef}
        className="h-full w-full block cursor-grab active:cursor-grabbing"
        onPointerDown={(e) => {
          dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY, moved: false };
        }}
        onPointerMove={(e) => {
          if (dragRef.current.active) {
            const dx = e.clientX - dragRef.current.lastX;
            const dy = e.clientY - dragRef.current.lastY;
            if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragRef.current.moved = true;
            rotRef.current.yaw += dx * 0.008;
            rotRef.current.pitch = Math.max(-0.9, Math.min(0.9, rotRef.current.pitch + dy * 0.008));
            dragRef.current.lastX = e.clientX;
            dragRef.current.lastY = e.clientY;
            return;
          }
          const hit = findHit(e.clientX, e.clientY);
          onRegionHover(hit?.regionId ?? null, hit?.displayName ?? null);
        }}
        onPointerUp={(e) => {
          const wasClick = dragRef.current.active && !dragRef.current.moved;
          dragRef.current.active = false;
          if (wasClick) {
            const hit = findHit(e.clientX, e.clientY);
            if (hit) {
              const reg = BRAIN_REGIONS.find((r) => r.id === hit.regionId) ?? null;
              onRegionClick(reg, hit.displayName);
            } else {
              onRegionClick(null);
            }
          }
        }}
        onPointerLeave={() => {
          dragRef.current.active = false;
          onRegionHover(null, null);
        }}
        onWheel={(e) => {
          e.preventDefault();
          rotRef.current.zoom = Math.max(0.65, Math.min(1.9, rotRef.current.zoom - e.deltaY * 0.001));
        }}
      />
    </div>
  );
};
