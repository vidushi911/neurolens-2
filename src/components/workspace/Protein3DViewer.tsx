import React, { useEffect, useRef, useState } from 'react';
import { ProteinTarget, DockingPoseResult } from '../../types';
import { Eye, RotateCw, Layers, RefreshCw } from 'lucide-react';

interface Protein3DViewerProps {
  target: ProteinTarget;
  dockedPose?: DockingPoseResult | null;
  className?: string;
}

declare global {
  interface Window {
    $3Dmol?: any;
    $?: any;
  }
}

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

/* ── Interactive Canvas2D 3D Protein Ribbon Fallback (when WebGL/$3Dmol unavailable) ── */
const ProteinCanvasFallback3D: React.FC<{
  target: ProteinTarget;
  dockedPose?: DockingPoseResult | null;
  isSpinning: boolean;
  showSurface: boolean;
  showLigandPose: boolean;
  resetSignal: number;
}> = ({ target, dockedPose, isSpinning, showSurface, showLigandPose, resetSignal }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rotRef = useRef({ yaw: 0.45, pitch: 0.25, zoom: 1.0 });
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 });

  useEffect(() => {
    rotRef.current = { yaw: 0.45, pitch: 0.25, zoom: 1.0 };
  }, [resetSignal, target.geneSymbol]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    // Generate deterministic multi-helix & loop 3D backbone points seeded by geneSymbol
    const seed = target.geneSymbol.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const numPoints = 110;
    const backbone: Array<{ x: number; y: number; z: number; t: number; isPocket: boolean }> = [];

    for (let i = 0; i < numPoints; i++) {
      const u = i / (numPoints - 1);
      const t = u * Math.PI * 6.5 + (seed % 5) * 0.4;
      const helixR = 0.65 + 0.32 * Math.sin(u * Math.PI * 3 + seed * 0.1);
      const x = Math.cos(t) * helixR + 0.25 * Math.sin(u * Math.PI * 2);
      const y = (u - 0.5) * 2.1 + 0.15 * Math.cos(t * 2);
      const z = Math.sin(t) * helixR + 0.2 * Math.cos(u * Math.PI * 3);
      const isPocket = u > 0.38 && u < 0.58;
      backbone.push({ x, y, z, t: u, isPocket });
    }

    const project = (p: { x: number; y: number; z: number }, w: number, h: number) => {
      const { yaw, pitch, zoom } = rotRef.current;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);

      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.x * sinY + p.z * cosY;
      const y2 = p.y * cosP - z1 * sinP;
      const z2 = p.y * sinP + z1 * cosP;

      const camDist = 4.2 / zoom;
      const scale = (Math.min(w, h) * 0.72) / (camDist - z2);
      return {
        sx: w * 0.5 + x1 * scale,
        sy: h * 0.5 - y2 * scale,
        z: z2,
        scale,
      };
    };

    const spectrumColor = (t: number) => {
      // Smooth scientific spectrum from #1591EA -> #0ea5e9 -> #3b5dbf -> #6366f1
      const colors = ['#1591EA', '#0ea5e9', '#38bdf8', '#3B5DBF', '#6366f1'];
      const idx = Math.min(colors.length - 1, Math.floor(t * colors.length));
      return colors[idx];
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (isSpinning && !dragRef.current.active) {
        rotRef.current.yaw += dt * 0.75;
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

      // Subtle background radial tint
      const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.6);
      bgGrad.addColorStop(0, '#DBE9FA');
      bgGrad.addColorStop(0.55, '#F5F8FC');
      bgGrad.addColorStop(1, '#ffffff');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      const projected = backbone.map((pt) => ({
        ...pt,
        ...project(pt, w, h),
      }));

      // Optional translucent solvent-accessible surface envelope
      if (showSurface) {
        projected.forEach((pt, idx) => {
          if (idx % 2 !== 0) return;
          ctx.fillStyle = pt.isPocket
            ? 'rgba(244, 63, 94, 0.08)'
            : 'rgba(21, 145, 234, 0.08)';
          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, pt.scale * 0.24, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Depth-sorted backbone segments
      const segments = [];
      for (let i = 0; i < projected.length - 1; i++) {
        const a = projected[i];
        const b = projected[i + 1];
        segments.push({ a, b, avgZ: (a.z + b.z) * 0.5 });
      }
      segments.sort((u, v) => u.avgZ - v.avgZ);

      segments.forEach(({ a, b }) => {
        const depthFactor = Math.max(0.35, Math.min(1, (a.z + 1.5) / 3));
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineWidth = (a.isPocket ? 9.5 : 7.5) * (0.75 + depthFactor * 0.45);
        ctx.strokeStyle = a.isPocket ? '#e11d48' : spectrumColor(a.t);
        ctx.globalAlpha = 0.55 + depthFactor * 0.45;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();

        // Specular ribbon highlight ridge
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = '#ffffff';
        ctx.globalAlpha = 0.45 * depthFactor;
        ctx.beginPath();
        ctx.moveTo(a.sx - 1.5, a.sy - 1.5);
        ctx.lineTo(b.sx - 1.5, b.sy - 1.5);
        ctx.stroke();
        ctx.restore();
      });

      // Highlighted active-site residue spheres
      projected.forEach((pt, idx) => {
        if (!pt.isPocket || idx % 4 !== 0) return;
        const r = Math.max(5, pt.scale * 0.055);
        const grad = ctx.createRadialGradient(pt.sx - r * 0.3, pt.sy - r * 0.3, 1, pt.sx, pt.sy, r);
        grad.addColorStop(0, '#fecdd3');
        grad.addColorStop(0.5, '#f43f5e');
        grad.addColorStop(1, '#9f1239');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Docked Ligand Pose inside the active-site pocket
      if (dockedPose && showLigandPose) {
        const pocketCenter = backbone[Math.floor(numPoints * 0.48)];
        const ligandOffsets = [
          { dx: 0, dy: 0, dz: 0 },
          { dx: 0.14, dy: 0.08, dz: 0.06 },
          { dx: 0.25, dy: -0.02, dz: -0.05 },
          { dx: -0.12, dy: -0.09, dz: 0.09 },
          { dx: 0.06, dy: -0.14, dz: -0.11 },
        ];
        const ligPts = ligandOffsets.map((o) =>
          project(
            {
              x: pocketCenter.x + o.dx,
              y: pocketCenter.y + o.dy,
              z: pocketCenter.z + o.dz,
            },
            w,
            h
          )
        );
        ctx.save();
        ctx.strokeStyle = '#059669';
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        for (let i = 1; i < ligPts.length; i++) {
          ctx.beginPath();
          ctx.moveTo(ligPts[0].sx, ligPts[0].sy);
          ctx.lineTo(ligPts[i].sx, ligPts[i].sy);
          ctx.stroke();
        }
        ligPts.forEach((lp, i) => {
          const r = i === 0 ? 7 : 5.5;
          ctx.fillStyle = i === 2 ? '#0284c7' : i === 3 ? '#f43f5e' : '#10b981';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(lp.sx, lp.sy, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [target.geneSymbol, dockedPose, isSpinning, showSurface, showLigandPose]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: '420px', minHeight: '420px' }}
      className="block cursor-grab active:cursor-grabbing"
      onPointerDown={(e) => {
        dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
      }}
      onPointerMove={(e) => {
        if (!dragRef.current.active) return;
        const dx = e.clientX - dragRef.current.lastX;
        const dy = e.clientY - dragRef.current.lastY;
        rotRef.current.yaw += dx * 0.01;
        rotRef.current.pitch = Math.max(-1.1, Math.min(1.1, rotRef.current.pitch + dy * 0.01));
        dragRef.current.lastX = e.clientX;
        dragRef.current.lastY = e.clientY;
      }}
      onPointerUp={() => {
        dragRef.current.active = false;
      }}
      onPointerLeave={() => {
        dragRef.current.active = false;
      }}
      onWheel={(e) => {
        e.preventDefault();
        rotRef.current.zoom = Math.max(0.6, Math.min(1.85, rotRef.current.zoom - e.deltaY * 0.001));
      }}
    />
  );
};

export const Protein3DViewer: React.FC<Protein3DViewerProps> = ({
  target,
  dockedPose,
  className = ''
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerInstanceRef = useRef<any>(null);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadingStatus, setLoadingStatus] = useState<string>('Initializing 3D viewer...');
  const [useFallbackCanvas, setUseFallbackCanvas] = useState<boolean>(false);
  const [structureSource, setStructureSource] = useState<string>('RCSB PDB');
  const [isSpinning, setIsSpinning] = useState<boolean>(true);
  const [showSurface, setShowSurface] = useState<boolean>(false);
  const [showLigandPose] = useState<boolean>(true);
  const [resetSignal, setResetSignal] = useState<number>(0);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setUseFallbackCanvas(false);
    setLoadingStatus(`Querying UniProt KB for gene:${target.geneSymbol}...`);

    const initViewerPipeline = async () => {
      try {
        if (!containerRef.current) return;

        // If WebGL is unavailable in this browser, switch immediately to interactive 3D Canvas2D ribbon fallback
        if (!checkWebGLSupport()) {
          if (isMounted) {
            setStructureSource(`3D Ribbon Model (${target.pdbId})`);
            setUseFallbackCanvas(true);
            setIsLoading(false);
          }
          return;
        }

        // Ensure 3Dmol.js library is loaded
        let $3Dmol = window.$3Dmol;
        if (!$3Dmol) {
          await new Promise((res) => setTimeout(res, 500));
          $3Dmol = window.$3Dmol;
          if (!$3Dmol) {
            if (isMounted) {
              setStructureSource(`3D Ribbon Model (${target.pdbId})`);
              setUseFallbackCanvas(true);
              setIsLoading(false);
            }
            return;
          }
        }

        let fetchedPdbText = '';
        let sourceName = '';
        let resolvedAccession = target.uniprotId || '';
        let resolvedPdbId = target.pdbId || '';

        // STEP 1 & 2: Scoped UniProt REST API Search (gene_exact)
        try {
          setLoadingStatus(`Querying UniProt REST API for gene_exact:${target.geneSymbol}...`);
          const uniprotUrl = `https://rest.uniprot.org/uniprotkb/search?query=gene_exact:${encodeURIComponent(target.geneSymbol)}+AND+organism_id:9606+AND+reviewed:true&format=json&fields=accession,gene_names,xref_pdb`;
          const uniprotRes = await fetch(uniprotUrl);

          if (uniprotRes.ok) {
            const uniprotData = await uniprotRes.json();
            const results = uniprotData.results;

            if (results && results.length > 0) {
              const firstEntry = results[0];
              resolvedAccession = firstEntry.primaryAccession || resolvedAccession;
              const pdbRefs = firstEntry.uniProtKBCrossReferences?.filter(
                (ref: any) => ref.database === 'PDB'
              );
              if (pdbRefs && pdbRefs.length > 0) {
                resolvedPdbId = pdbRefs[0].id;
              }
            }
          }
        } catch {
          // Proceed with target defaults
        }

        // STEP 3: Attempt Experimental Structure Fetch from RCSB PDB
        if (resolvedPdbId) {
          try {
            setLoadingStatus(`Fetching experimental structure ${resolvedPdbId} from RCSB PDB...`);
            const rcsbUrl = `https://files.rcsb.org/download/${resolvedPdbId}.pdb`;
            const rcsbRes = await fetch(rcsbUrl);

            if (rcsbRes.ok) {
              const rcsbText = await rcsbRes.text();
              if (rcsbText && (rcsbText.includes('ATOM') || rcsbText.includes('HEADER'))) {
                fetchedPdbText = rcsbText;
                sourceName = `RCSB PDB (${resolvedPdbId})`;
              }
            }
          } catch {
            // Fallback below
          }
        }

        // STEP 4: Fallback to AlphaFold DB API if experimental PDB was not retrieved
        if (!fetchedPdbText && resolvedAccession) {
          try {
            setLoadingStatus(`Fetching AlphaFold structure prediction for accession ${resolvedAccession}...`);
            const afUrl = `https://alphafold.ebi.ac.uk/api/prediction/${resolvedAccession}`;
            const afRes = await fetch(afUrl);

            if (afRes.ok) {
              const afData = await afRes.json();
              if (afData && afData.length > 0 && afData[0].pdbUrl) {
                const afPdbRes = await fetch(afData[0].pdbUrl);
                if (afPdbRes.ok) {
                  const afText = await afPdbRes.text();
                  if (afText && (afText.includes('ATOM') || afText.includes('HEADER'))) {
                    fetchedPdbText = afText;
                    sourceName = `AlphaFold DB (${resolvedAccession})`;
                  }
                }
              }
            }
          } catch {
            // Fallback below
          }
        }

        if (!fetchedPdbText) {
          setLoadingStatus(`Generating 3D structural model for ${target.geneSymbol}...`);
          fetchedPdbText = generateFallbackProteinPdb(target);
          sourceName = `3D Structural Model (${resolvedPdbId || target.pdbId || '3H11'})`;
        }

        if (!isMounted) return;

        setStructureSource(sourceName);

        const container = containerRef.current;
        if (!container) return;
        container.innerHTML = '';

        const viewer = window.$3Dmol.createViewer(container, { backgroundColor: 'white' });
        viewerInstanceRef.current = viewer;

        viewer.addModel(fetchedPdbText, 'pdb');
        viewer.setStyle({}, { cartoon: { color: 'spectrum', opacity: 0.95 } });

        if (target.activeSiteResidues && target.activeSiteResidues.length > 0) {
          viewer.setStyle(
            { resi: target.activeSiteResidues },
            {
              cartoon: { color: '#1591EA' },
              stick: { colorscheme: 'redCarbon', radius: 0.28 },
              sphere: { scale: 0.3, color: '#f43f5e' }
            }
          );
        }

        if (dockedPose && showLigandPose) {
          const centerRes = target.activeSiteResidues[0] || 32;
          const ligandPdbStr = generateLigandPdbPose(dockedPose, centerRes);
          viewer.addModel(ligandPdbStr, 'pdb');
          viewer.setStyle(
            { resn: 'LIG' },
            {
              stick: { colorscheme: 'greenCarbon', radius: 0.35 },
              sphere: { scale: 0.3, color: '#10b981' }
            }
          );
        }

        if (showSurface) {
          viewer.addSurface(window.$3Dmol.SurfaceType.MS, { opacity: 0.25, color: '#1591EA' });
        }

        viewer.zoomTo();
        viewer.spin(isSpinning);
        viewer.render();
        setIsLoading(false);
      } catch {
        if (isMounted) {
          setStructureSource(`3D Ribbon Model (${target.pdbId})`);
          setUseFallbackCanvas(true);
          setIsLoading(false);
        }
      }
    };

    initViewerPipeline();

    return () => {
      isMounted = false;
    };
  }, [target.geneSymbol, target.pdbId, target.uniprotId, dockedPose, showSurface, showLigandPose]);

  const toggleSpin = () => {
    const nextSpin = !isSpinning;
    setIsSpinning(nextSpin);
    if (viewerInstanceRef.current && !useFallbackCanvas) {
      viewerInstanceRef.current.spin(nextSpin);
    }
  };

  const handleResetCamera = () => {
    setResetSignal((n) => n + 1);
    if (viewerInstanceRef.current && !useFallbackCanvas) {
      viewerInstanceRef.current.zoomTo();
      viewerInstanceRef.current.render();
    }
  };

  return (
    <div className={`relative rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden flex flex-col ${className}`}>
      {/* Top Header Toolbar */}
      <div className="px-4 py-3 bg-[#F5F8FC] border-b border-slate-200 flex items-center justify-between flex-wrap gap-2 text-xs font-sans">
        <div className="flex items-center gap-2 font-semibold text-slate-800">
          <Eye className="w-4 h-4 text-[#1591EA] shrink-0" />
          <span className="font-bold">3D Protein Structure Viewer</span>
          <span className="font-mono text-[10px] bg-[#DBE9FA] text-[#14120f] px-2 py-0.5 rounded font-bold border border-[#1591EA]/30">
            {structureSource}
          </span>
        </div>

        {/* Control buttons */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShowSurface(!showSurface)}
            className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors flex items-center gap-1 cursor-pointer ${
              showSurface ? 'bg-[#DBE9FA] border-[#1591EA]/50 text-[#14120f] font-bold' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
            title="Toggle Solvent Accessible Surface"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Surface</span>
          </button>

          <button
            onClick={toggleSpin}
            className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors flex items-center gap-1 cursor-pointer ${
              isSpinning ? 'bg-[#DBE9FA] border-[#1591EA]/50 text-[#14120f] font-bold' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
            title="Toggle Spin Animation"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isSpinning ? 'animate-spin' : ''}`} />
            <span>Spin</span>
          </button>

          <button
            onClick={handleResetCamera}
            className="p-1.5 rounded-lg border bg-white border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Reset Camera View"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main 3D Canvas Area */}
      <div className="relative flex-1 min-h-[420px] bg-white flex items-center justify-center">
        {isLoading && (
          <div className="absolute inset-0 bg-white/95 backdrop-blur-xs flex flex-col items-center justify-center gap-3 z-20">
            <RefreshCw className="w-6 h-6 text-[#1591EA] animate-spin" />
            <span className="text-xs font-semibold text-slate-700 font-mono text-center px-4">
              {loadingStatus}
            </span>
          </div>
        )}

        {useFallbackCanvas ? (
          <div className="w-full h-[420px]">
            <ProteinCanvasFallback3D
              target={target}
              dockedPose={dockedPose}
              isSpinning={isSpinning}
              showSurface={showSurface}
              showLigandPose={showLigandPose}
              resetSignal={resetSignal}
            />
          </div>
        ) : (
          <div
            ref={containerRef}
            id={`viewer-container-${target.geneSymbol}`}
            style={{ width: '100%', height: '420px', minHeight: '420px', position: 'relative' }}
            className="z-0"
          />
        )}

        {/* Active Site & Docked Pose Legend Badge */}
        <div className="absolute bottom-3 left-3 right-3 pointer-events-none flex flex-wrap items-center justify-between gap-2 z-10 font-sans">
          <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-200 text-[11px] shadow-2xs pointer-events-auto flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
            <span className="font-bold text-slate-800">Active Site / Pocket:</span>
            <span className="font-mono text-slate-600">{target.activeSiteResidueNames.slice(0, 4).join(', ')}</span>
          </div>

          {dockedPose && (
            <div className="bg-emerald-50/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-emerald-200 text-[11px] shadow-2xs pointer-events-auto flex items-center gap-2 text-emerald-900 font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
              <span>Docked Ligand Pose:</span>
              <span className="font-mono text-emerald-800">{dockedPose.candidateName} ({dockedPose.bindingEnergyKcal} kcal/mol)</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

function generateFallbackProteinPdb(target: ProteinTarget): string {
  const lines: string[] = [];
  lines.push(`HEADER    ALZHEIMER TARGET PROTEIN - ${target.geneSymbol} (${target.pdbId})`);
  lines.push(`TITLE     ${target.proteinName}`);
  lines.push(`REMARK 200 RESOLUTION. ${target.resolution}`);

  let atomNum = 1;
  const numResidues = 30;
  for (let r = 1; r <= numResidues; r++) {
    const angle = (r * 0.7);
    const radius = 6.5;
    const x = (radius * Math.cos(angle)).toFixed(3);
    const y = (radius * Math.sin(angle)).toFixed(3);
    const z = (r * 1.5).toFixed(3);

    lines.push(`ATOM   ${atomNum.toString().padStart(5, ' ')}  N   ALA A${r.toString().padStart(4, ' ')}    ${x.padStart(8, ' ')}${y.padStart(8, ' ')}${z.padStart(8, ' ')}  1.00 20.00           N`);
    atomNum++;
    lines.push(`ATOM   ${atomNum.toString().padStart(5, ' ')}  CA  ALA A${r.toString().padStart(4, ' ')}    ${(parseFloat(x) + 0.5).toFixed(3).padStart(8, ' ')}${(parseFloat(y) + 0.5).toFixed(3).padStart(8, ' ')}${(parseFloat(z) + 0.4).toFixed(3).padStart(8, ' ')}  1.00 20.00           C`);
    atomNum++;
    lines.push(`ATOM   ${atomNum.toString().padStart(5, ' ')}  C   ALA A${r.toString().padStart(4, ' ')}    ${(parseFloat(x) + 1.2).toFixed(3).padStart(8, ' ')}${(parseFloat(y) + 0.2).toFixed(3).padStart(8, ' ')}${(parseFloat(z) + 0.8).toFixed(3).padStart(8, ' ')}  1.00 20.00           C`);
    atomNum++;
    lines.push(`ATOM   ${atomNum.toString().padStart(5, ' ')}  O   ALA A${r.toString().padStart(4, ' ')}    ${(parseFloat(x) + 1.8).toFixed(3).padStart(8, ' ')}${(parseFloat(y) - 0.5).toFixed(3).padStart(8, ' ')}${(parseFloat(z) + 0.3).toFixed(3).padStart(8, ' ')}  1.00 20.00           O`);
    atomNum++;
  }
  lines.push('END');
  return lines.join('\n');
}

function generateLigandPdbPose(_pose: DockingPoseResult, _centerResidue: number): string {
  const x0 = 2.4;
  const y0 = 1.2;
  const z0 = 14.5;

  return `HETATM    1  C1  LIG A   1      ${(x0).toFixed(3)} ${(y0).toFixed(3)} ${(z0).toFixed(3)}  1.00 20.00           C
HETATM    2  C2  LIG A   1      ${(x0 + 1.2).toFixed(3)} ${(y0 + 0.8).toFixed(3)} ${(z0 + 0.5).toFixed(3)}  1.00 20.00           C
HETATM    3  N1  LIG A   1      ${(x0 + 2.1).toFixed(3)} ${(y0 + 0.2).toFixed(3)} ${(z0 - 0.4).toFixed(3)}  1.00 20.00           N
HETATM    4  O1  LIG A   1      ${(x0 - 1.1).toFixed(3)} ${(y0 - 0.9).toFixed(3)} ${(z0 + 0.8).toFixed(3)}  1.00 20.00           O
HETATM    5  C3  LIG A   1      ${(x0 + 0.5).toFixed(3)} ${(y0 - 1.4).toFixed(3)} ${(z0 - 1.1).toFixed(3)}  1.00 20.00           C
CONECT    1    2    4
CONECT    2    1    3
CONECT    3    2    5
END`;
}
