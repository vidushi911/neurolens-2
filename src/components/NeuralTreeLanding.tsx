import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowDown, ArrowRight, Brain } from 'lucide-react';
import {
  NEURAL_TREE_CONFIG,
  NEURAL_BRAIN_INTRO,
  NEURAL_BRANCHES,
  NEURAL_FINAL_CTA,
} from '../data/neuralTreeContent';
import { WorkspaceTab } from './workspace/WorkspaceNav';

gsap.registerPlugin(ScrollTrigger);

interface NeuralTreeLandingProps {
  onOpenWorkbench: (tab?: WorkspaceTab) => void;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (t: number) => t * t * (3 - 2 * t);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const rangeProgress = (p: number, start: number, end: number) =>
  smoothstep(clamp01((p - start) / Math.max(0.0001, end - start)));

// ============================================================================
// DESKTOP LARGE DOODLE BRAIN + NEURAL TREE PATHS (1000 x 1600 viewBox)
// Brain spans x: 270..730 (460px wide!) and y: 45..365 for bold visual presence
// ============================================================================
const DESKTOP_BRAIN_LOBE_PATHS = [
  // Left cerebral hemisphere outer doodle contour
  'M 500 50 C 440 36, 376 54, 340 94 C 292 110, 266 158, 282 206 C 268 256, 302 304, 356 308 C 382 336, 430 340, 468 318 C 482 326, 493 320, 500 308',
  // Right cerebral hemisphere outer doodle contour
  'M 500 50 C 560 38, 626 56, 660 96 C 708 112, 734 160, 718 208 C 732 258, 698 306, 644 308 C 618 336, 570 338, 532 318 C 518 326, 507 320, 500 308',
  // Left cerebellum puff
  'M 398 314 C 390 354, 438 372, 482 348',
  // Right cerebellum puff
  'M 602 314 C 610 354, 562 372, 518 348',
  // Brainstem funnel lines
  'M 476 316 C 484 344, 490 368, 494 388',
  'M 524 316 C 516 344, 510 368, 506 388',
];

const DESKTOP_BRAIN_GYRI_DOODLES = [
  // Central midline fissure
  'M 500 56 C 497 132, 504 222, 500 306',
  // Left cortical squiggly gyri doodles
  'M 490 92 C 442 78, 400 100, 382 136 C 370 160, 388 184, 416 180',
  'M 426 86 C 412 114, 432 140, 462 140',
  'M 348 130 C 316 144, 312 184, 340 204 C 362 218, 378 206, 382 192',
  'M 480 194 C 436 190, 404 214, 390 248 C 380 272, 400 288, 426 280',
  'M 328 236 C 318 266, 342 292, 374 288',
  'M 416 330 C 436 338, 456 336, 472 328',
  // Right cortical squiggly gyri doodles
  'M 510 92 C 558 78, 600 100, 618 136 C 630 160, 612 184, 584 180',
  'M 574 86 C 588 114, 568 140, 538 140',
  'M 652 130 C 684 144, 688 184, 660 204 C 638 218, 622 206, 618 192',
  'M 520 194 C 564 190, 596 214, 610 248 C 620 272, 600 288, 574 280',
  'M 672 236 C 682 266, 658 292, 626 288',
  'M 584 330 C 564 338, 544 336, 528 328',
];

const DESKTOP_TRUNK_PATHS = [
  'M 500 384 C 491 530, 510 695, 498 860 C 488 1030, 508 1205, 500 1375',
  'M 505 386 C 513 540, 495 705, 505 870 C 514 1040, 495 1212, 500 1375',
];

const DESKTOP_BRANCH_PATHS = [
  { main: 'M 498 540 C 446 524, 396 588, 342 570', twig: 'M 414 562 C 390 542, 374 540, 356 544', nodeX: 342, nodeY: 570 },
  { main: 'M 502 705 C 554 688, 602 752, 658 735', twig: 'M 586 724 C 608 702, 626 700, 644 706', nodeX: 658, nodeY: 735 },
  { main: 'M 498 870 C 444 886, 396 888, 344 900', twig: 'M 414 886 C 390 910, 374 922, 358 928', nodeX: 344, nodeY: 900 },
  { main: 'M 502 1035 C 554 1020, 602 1082, 656 1065', twig: 'M 586 1054 C 608 1074, 626 1084, 642 1090', nodeX: 656, nodeY: 1065 },
  { main: 'M 498 1200 C 448 1186, 398 1248, 346 1230', twig: 'M 416 1218 C 392 1198, 376 1196, 360 1200', nodeX: 346, nodeY: 1230 },
];

// ============================================================================
// MOBILE LARGE DOODLE BRAIN + SINGLE-SIDE NEURAL TREE PATHS (400 x 1600 viewBox)
// ============================================================================
const MOBILE_BRAIN_LOBE_PATHS = [
  'M 200 52 C 154 40, 104 54, 76 86 C 38 98, 20 138, 32 178 C 20 218, 46 256, 88 260 C 110 282, 146 286, 174 268 C 186 274, 194 270, 200 260',
  'M 200 52 C 246 42, 296 56, 324 88 C 362 100, 380 140, 368 180 C 380 220, 354 258, 312 260 C 290 282, 254 284, 226 268 C 214 274, 206 270, 200 260',
  'M 124 266 C 116 296, 152 312, 186 292',
  'M 276 266 C 284 296, 248 312, 214 292',
  'M 182 268 C 188 292, 192 312, 195 332',
  'M 218 268 C 212 292, 208 312, 205 332',
];

const MOBILE_BRAIN_GYRI_DOODLES = [
  'M 200 58 C 197 118, 203 190, 200 258',
  'M 192 86 C 154 76, 122 92, 108 122 C 98 142, 112 160, 134 156',
  'M 142 84 C 132 104, 146 124, 170 124',
  'M 82 118 C 58 128, 54 160, 78 176 C 94 186, 106 178, 110 166',
  'M 184 168 C 150 164, 124 184, 114 210 C 106 230, 122 242, 144 236',
  'M 66 202 C 58 226, 78 246, 104 244',
  'M 208 86 C 246 76, 278 92, 292 122 C 302 142, 288 160, 266 156',
  'M 258 84 C 268 104, 254 124, 230 124',
  'M 318 118 C 342 128, 346 160, 322 176 C 306 186, 294 178, 290 166',
  'M 216 168 C 250 164, 276 184, 286 210 C 294 230, 278 242, 256 236',
  'M 334 202 C 342 226, 322 246, 296 244',
];

const MOBILE_TRUNK_PATHS = [
  'M 200 330 C 188 400, 50 388, 42 465 C 36 680, 46 1030, 42 1375',
  'M 205 332 C 194 404, 55 392, 46 470 C 41 688, 51 1038, 42 1375',
];

const MOBILE_BRANCH_PATHS = [
  { main: 'M 42 540 C 60 534, 74 574, 92 570', twig: 'M 64 558 C 74 548, 82 546, 88 549', nodeX: 92, nodeY: 570 },
  { main: 'M 42 705 C 62 698, 74 740, 92 735', twig: 'M 66 724 C 76 712, 84 710, 88 714', nodeX: 92, nodeY: 735 },
  { main: 'M 42 870 C 60 880, 76 892, 92 900', twig: 'M 66 888 C 76 904, 84 912, 88 918', nodeX: 92, nodeY: 900 },
  { main: 'M 42 1035 C 62 1030, 74 1070, 92 1065', twig: 'M 66 1054 C 76 1042, 84 1040, 88 1044', nodeX: 92, nodeY: 1065 },
  { main: 'M 42 1200 C 60 1210, 76 1224, 92 1230', twig: 'M 66 1220 C 76 1236, 84 1244, 88 1250', nodeX: 92, nodeY: 1230 },
];

export const NeuralTreeLanding: React.FC<NeuralTreeLandingProps> = ({
  onOpenWorkbench,
}) => {
  const scrollTrackRef = useRef<HTMLDivElement | null>(null);
  const stickyViewportRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // Direct DOM refs driven by ONE scroll progress (0..1)
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const brainIntroTextRef = useRef<HTMLDivElement | null>(null);

  // Desktop refs
  const desktopStageRef = useRef<HTMLDivElement | null>(null);
  const desktopPanRef = useRef<HTMLDivElement | null>(null);
  const desktopBrainGroupRef = useRef<SVGGElement | null>(null);
  const desktopBrainSparkRef = useRef<SVGGElement | null>(null);
  const desktopBrainLobeRefs = useRef<(SVGPathElement | null)[]>([]);
  const desktopBrainGyriRefs = useRef<(SVGPathElement | null)[]>([]);
  const desktopTrunkRefs = useRef<(SVGPathElement | null)[]>([]);
  const desktopBranchRefs = useRef<(SVGPathElement | null)[]>([]);
  const desktopTwigRefs = useRef<(SVGPathElement | null)[]>([]);
  const desktopNodeRefs = useRef<(SVGGElement | null)[]>([]);
  const desktopCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const desktopTerminalNodeRef = useRef<SVGGElement | null>(null);
  const desktopCtaRef = useRef<HTMLDivElement | null>(null);

  // Mobile refs
  const mobileStageRef = useRef<HTMLDivElement | null>(null);
  const mobilePanRef = useRef<HTMLDivElement | null>(null);
  const mobileBrainGroupRef = useRef<SVGGElement | null>(null);
  const mobileBrainSparkRef = useRef<SVGGElement | null>(null);
  const mobileBrainLobeRefs = useRef<(SVGPathElement | null)[]>([]);
  const mobileBrainGyriRefs = useRef<(SVGPathElement | null)[]>([]);
  const mobileTrunkRefs = useRef<(SVGPathElement | null)[]>([]);
  const mobileBranchRefs = useRef<(SVGPathElement | null)[]>([]);
  const mobileTwigRefs = useRef<(SVGPathElement | null)[]>([]);
  const mobileNodeRefs = useRef<(SVGGElement | null)[]>([]);
  const mobileCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileTerminalNodeRef = useRef<SVGGElement | null>(null);
  const mobileCtaRef = useRef<HTMLDivElement | null>(null);

  /**
   * Master scene updater driven by ONE normalized progress value [0 .. 1].
   * Uses smoothstep/cubic easing across every stage for buttery motion.
   */
  const applySceneProgress = useCallback((p: number) => {
    const progress = clamp01(p);

    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${progress})`;
    }

    // Brain intro hint fades smoothly as user scrolls into trunk growth
    if (brainIntroTextRef.current) {
      const fadeT = rangeProgress(progress, 0.12, 0.23);
      brainIntroTextRef.current.style.opacity = String(1 - fadeT);
      brainIntroTextRef.current.style.transform = `translate3d(0, ${(-fadeT * 18).toFixed(1)}px, 0)`;
    }

    // Stage 2: Bigger, smoother Doodle Brain expansion (0.86 -> 1.24 -> 1.04)
    const expandUp = rangeProgress(progress, 0.01, 0.15);
    const settleDown = rangeProgress(progress, 0.17, 0.27);
    const brainScale = 0.86 + expandUp * 0.38 - settleDown * 0.20;
    const lobeDraw = 0.70 + 0.30 * rangeProgress(progress, 0.00, 0.12);
    const sparkOpacity = rangeProgress(progress, 0.04, 0.18);

    // Stage 3: Main trunk draws smoothly downward from doodle brainstem
    const trunkDraw = rangeProgress(progress, 0.14, 0.86);

    // Eased camera pan starting smoothly as brain expands into trunk
    const panProgress = smoothstep(clamp01((progress - 0.15) / 0.83));
    const viewportH = stickyViewportRef.current?.clientHeight || window.innerHeight;

    const updateVariant = (
      stageEl: HTMLDivElement | null,
      panEl: HTMLDivElement | null,
      brainGroup: SVGGElement | null,
      brainSpark: SVGGElement | null,
      brainCx: number,
      brainCy: number,
      lobeList: (SVGPathElement | null)[],
      gyriList: (SVGPathElement | null)[],
      trunkList: (SVGPathElement | null)[],
      branchList: (SVGPathElement | null)[],
      twigList: (SVGPathElement | null)[],
      nodeList: (SVGGElement | null)[],
      branchCoords: Array<{ nodeX: number; nodeY: number }>,
      cardList: (HTMLDivElement | null)[],
      terminalNode: SVGGElement | null,
      ctaEl: HTMLDivElement | null,
      isDesktop: boolean
    ) => {
      if (panEl && stageEl) {
        const stageH = stageEl.offsetHeight;
        if (stageH > 0) {
          const maxPan = Math.max(0, stageH - viewportH + 140);
          const panY = panProgress * maxPan;
          panEl.style.transform = `translate3d(0, ${-panY.toFixed(2)}px, 0)`;
        }
      }

      if (brainGroup) {
        brainGroup.setAttribute(
          'transform',
          `translate(${brainCx}, ${brainCy}) scale(${brainScale.toFixed(4)}) translate(${-brainCx}, ${-brainCy})`
        );
      }

      if (brainSpark) {
        brainSpark.style.opacity = String(sparkOpacity);
      }

      lobeList.forEach((path) => {
        if (!path) return;
        path.style.strokeDashoffset = String(1 - lobeDraw);
      });

      gyriList.forEach((path, idx) => {
        if (!path) return;
        const start = 0.01 + idx * 0.01;
        const end = start + 0.10;
        const gyriVal = 0.35 + 0.65 * rangeProgress(progress, start, end);
        path.style.strokeDashoffset = String(1 - gyriVal);
      });

      trunkList.forEach((path, idx) => {
        if (!path) return;
        const lag = idx === 0 ? trunkDraw : clamp01(trunkDraw * 1.04 - 0.04);
        path.style.strokeDashoffset = String(1 - lag);
      });

      NEURAL_BRANCHES.forEach((branch, idx) => {
        const branchDraw = rangeProgress(progress, branch.drawStart, branch.drawEnd);
        const twigDraw = rangeProgress(
          progress,
          branch.drawStart + (branch.drawEnd - branch.drawStart) * 0.45,
          branch.drawEnd
        );

        const branchPath = branchList[idx];
        if (branchPath) {
          branchPath.style.strokeDashoffset = String(1 - branchDraw);
        }
        const twigPath = twigList[idx];
        if (twigPath) {
          twigPath.style.strokeDashoffset = String(1 - twigDraw);
        }

        const nodePop = easeOutCubic(
          clamp01((progress - (branch.drawEnd - 0.015)) / 0.03)
        );
        const nodeGroup = nodeList[idx];
        const coords = branchCoords[idx];
        if (nodeGroup && coords) {
          const s = 0.25 + nodePop * 0.75;
          nodeGroup.style.opacity = String(nodePop);
          nodeGroup.setAttribute(
            'transform',
            `translate(${coords.nodeX}, ${coords.nodeY}) scale(${s.toFixed(3)}) translate(${-coords.nodeX}, ${-coords.nodeY})`
          );
        }

        const cardReveal = easeOutCubic(
          clamp01((progress - branch.drawEnd) / 0.05)
        );
        const slideY = (1 - cardReveal) * 20;
        const cardEl = cardList[idx];
        if (cardEl) {
          cardEl.style.opacity = String(cardReveal);
          cardEl.style.pointerEvents = cardReveal > 0.2 ? 'auto' : 'none';
          cardEl.style.transform = `translate3d(0, calc(-50% + ${slideY.toFixed(1)}px), 0)`;
        }
      });

      // Terminal soma & Final CTA
      const terminalPop = easeOutCubic(clamp01((progress - 0.82) / 0.05));
      if (terminalNode) {
        const tx = isDesktop ? 500 : 42;
        const ty = 1375;
        const ts = 0.3 + terminalPop * 0.7;
        terminalNode.style.opacity = String(terminalPop);
        terminalNode.setAttribute(
          'transform',
          `translate(${tx}, ${ty}) scale(${ts.toFixed(3)}) translate(${-tx}, ${-ty})`
        );
      }

      const ctaReveal = easeOutCubic(clamp01((progress - 0.84) / 0.08));
      const ctaY = (1 - ctaReveal) * 20;
      if (ctaEl) {
        ctaEl.style.opacity = String(ctaReveal);
        ctaEl.style.pointerEvents = ctaReveal > 0.2 ? 'auto' : 'none';
        ctaEl.style.transform = isDesktop
          ? `translate3d(-50%, ${ctaY.toFixed(1)}px, 0)`
          : `translate3d(0, ${ctaY.toFixed(1)}px, 0)`;
      }
    };

    updateVariant(
      desktopStageRef.current,
      desktopPanRef.current,
      desktopBrainGroupRef.current,
      desktopBrainSparkRef.current,
      500,
      200,
      desktopBrainLobeRefs.current,
      desktopBrainGyriRefs.current,
      desktopTrunkRefs.current,
      desktopBranchRefs.current,
      desktopTwigRefs.current,
      desktopNodeRefs.current,
      DESKTOP_BRANCH_PATHS,
      desktopCardRefs.current,
      desktopTerminalNodeRef.current,
      desktopCtaRef.current,
      true
    );

    updateVariant(
      mobileStageRef.current,
      mobilePanRef.current,
      mobileBrainGroupRef.current,
      mobileBrainSparkRef.current,
      200,
      180,
      mobileBrainLobeRefs.current,
      mobileBrainGyriRefs.current,
      mobileTrunkRefs.current,
      mobileBranchRefs.current,
      mobileTwigRefs.current,
      mobileNodeRefs.current,
      MOBILE_BRANCH_PATHS,
      mobileCardRefs.current,
      mobileTerminalNodeRef.current,
      mobileCtaRef.current,
      false
    );
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Setup Lenis with higher wheelMultiplier for effortless, smooth scrolling
  useEffect(() => {
    if (reducedMotion) {
      applySceneProgress(1);
      return;
    }

    const lenis = new Lenis({
      duration: NEURAL_TREE_CONFIG.lenisDuration,
      easing: (t) => 1 - Math.pow(1 - t, 3.2),
      smoothWheel: true,
      wheelMultiplier: NEURAL_TREE_CONFIG.wheelMultiplier,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const rafTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(rafTick);
    gsap.ticker.lagSmoothing(0);

    applySceneProgress(0);

    const progressProxy = { value: 0 };
    const ctx = gsap.context(() => {
      gsap.to(progressProxy, {
        value: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: scrollTrackRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: NEURAL_TREE_CONFIG.scrubSeconds,
          invalidateOnRefresh: true,
        },
        onUpdate: () => {
          applySceneProgress(progressProxy.value);
        },
      });
    }, scrollTrackRef);

    const handleResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      ctx.revert();
      gsap.ticker.remove(rafTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion, applySceneProgress]);

  // Reduced-motion static fallback
  if (reducedMotion) {
    return (
      <section
        className="py-16 px-4 sm:px-6 font-sans border-t border-[#14120f]"
        style={{ backgroundColor: NEURAL_TREE_CONFIG.backgroundColor }}
      >
        <div className="max-w-4xl mx-auto space-y-10">
          <div id="static-brain-top" className="text-center space-y-4">
            <svg viewBox="250 30 500 350" className="w-80 sm:w-[440px] mx-auto" aria-hidden="true">
              {DESKTOP_BRAIN_LOBE_PATHS.map((d, idx) => (
                <path
                  key={`st-lobe-${idx}`}
                  d={d}
                  fill={idx < 2 ? NEURAL_TREE_CONFIG.colors.doodleFill : idx < 4 ? NEURAL_TREE_CONFIG.colors.cerebellumFill : 'none'}
                  stroke={NEURAL_TREE_CONFIG.colors.trunkPrimary}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
              {DESKTOP_BRAIN_GYRI_DOODLES.map((d, idx) => (
                <path
                  key={`st-gyri-${idx}`}
                  d={d}
                  fill="none"
                  stroke={idx % 2 === 0 ? NEURAL_TREE_CONFIG.colors.branchStroke : NEURAL_TREE_CONFIG.colors.twigStroke}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              ))}
            </svg>
            <h2
              className="text-3xl font-normal text-[#14120f]"
              style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            >
              {NEURAL_BRAIN_INTRO.title}
            </h2>
          </div>

          <div className="space-y-6 border-l-2 border-[#1591EA]/60 pl-6">
            {NEURAL_BRANCHES.map((branch) => (
              <div
                key={branch.id}
                id={`static-${branch.id}`}
                className="p-6 rounded-2xl bg-[#FAF6EE] border border-[#14120f]/25 shadow-xs space-y-2.5 relative"
              >
                <span className="absolute -left-[31px] top-6 w-3 h-3 rounded-full bg-[#1591EA] ring-4 ring-[#DBE9FA]" />
                <span className="text-xs font-mono font-bold text-[#1591EA] uppercase tracking-wider">
                  {branch.eyebrow}
                </span>
                <h3
                  className="text-xl font-normal text-[#14120f]"
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                >
                  {branch.title}
                </h3>
                <p className="text-sm text-[#14120f]/80 leading-relaxed">{branch.description}</p>
                <button
                  onClick={() => onOpenWorkbench(branch.targetTab)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1591EA] hover:underline pt-1 cursor-pointer"
                >
                  <span>{branch.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div
            id={`static-${NEURAL_FINAL_CTA.id}`}
            className="p-8 rounded-2xl bg-[#FAF6EE] border border-[#14120f] text-center space-y-4"
          >
            <h2
              className="text-3xl font-normal text-[#14120f]"
              style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            >
              {NEURAL_FINAL_CTA.title}
            </h2>
            <p className="text-base text-[#14120f]/80 max-w-xl mx-auto">{NEURAL_FINAL_CTA.description}</p>
            <button
              onClick={() => onOpenWorkbench('overview')}
              className="px-8 py-4 font-bold rounded-xl text-sm shadow-sm text-white bg-[#1591EA] cursor-pointer"
            >
              {NEURAL_FINAL_CTA.buttonLabel}
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={scrollTrackRef}
      aria-label="Neural tree discovery architecture"
      className="relative w-full font-sans"
      style={{
        height: `${NEURAL_TREE_CONFIG.scrollTrackVh}vh`,
        backgroundColor: NEURAL_TREE_CONFIG.backgroundColor,
      }}
    >
      {/* Subtle flat progress bar along the sticky section (No Brain/Anchor bar at top) */}
      <div className="sticky top-[89px] z-30 h-[2px] w-full pointer-events-none">
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-[#1591EA]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Pinned (sticky) viewport stage */}
      <div
        ref={stickyViewportRef}
        className="sticky top-[89px] h-[calc(100vh-89px)] w-full overflow-hidden"
      >
        {/* ================================================================
            DESKTOP NEURAL TREE STAGE (Bigger Doodle Brain -> Trunk -> Branches)
           ================================================================ */}
        <div className="hidden md:flex justify-center w-full h-full px-4">
          <div ref={desktopPanRef} className="w-full max-w-[1220px] will-change-transform">
            <div ref={desktopStageRef} className="relative w-full aspect-[10/16]">
              {/* Brain Section Caption & Scroll Hint below the large doodle brain */}
              <div
                ref={brainIntroTextRef}
                id="brain-top"
                className="absolute inset-x-0 top-[24.8%] flex flex-col items-center text-center px-4 pointer-events-none z-20"
              >
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-mono font-bold bg-[#DBE9FA] text-[#14120f] border border-[#1591EA]/40 mb-2.5">
                  <Brain className="w-4 h-4 text-[#1591EA]" />
                  <span>{NEURAL_BRAIN_INTRO.badge}</span>
                </div>
                <h2
                  className="text-2xl lg:text-4xl font-normal text-[#14120f] tracking-tight"
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                >
                  {NEURAL_BRAIN_INTRO.title}
                </h2>
                <p className="text-sm lg:text-base text-[#14120f]/75 mt-2 flex items-center gap-2">
                  <span>{NEURAL_BRAIN_INTRO.subtitle}</span>
                  <ArrowDown className="w-4 h-4 text-[#1591EA] animate-bounce" />
                </p>
              </div>

              {/* Single Desktop Neural Doodle SVG */}
              <svg
                viewBox="0 0 1000 1600"
                className="w-full h-full overflow-visible pointer-events-none relative z-10"
                aria-hidden="true"
              >
                {/* Stage 1 & 2: Extra-Large Hand-Drawn Doodle Brain */}
                <g ref={desktopBrainGroupRef}>
                  <g transform="translate(10, 12)" opacity="0.78">
                    <path d={DESKTOP_BRAIN_LOBE_PATHS[0]} fill={NEURAL_TREE_CONFIG.colors.doodleShadow} />
                    <path d={DESKTOP_BRAIN_LOBE_PATHS[1]} fill={NEURAL_TREE_CONFIG.colors.doodleShadow} />
                  </g>

                  {DESKTOP_BRAIN_LOBE_PATHS.map((d, idx) => (
                    <path
                      key={`dt-lobe-${idx}`}
                      ref={(el) => {
                        desktopBrainLobeRefs.current[idx] = el;
                      }}
                      d={d}
                      pathLength={1}
                      fill={
                        idx < 2
                          ? NEURAL_TREE_CONFIG.colors.doodleFill
                          : idx < 4
                            ? NEURAL_TREE_CONFIG.colors.cerebellumFill
                            : NEURAL_TREE_CONFIG.colors.doodleFill
                      }
                      stroke={idx < 2 ? NEURAL_TREE_CONFIG.colors.trunkPrimary : '#7C96DE'}
                      strokeWidth={idx < 2 ? 3.8 : 2.9}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ strokeDasharray: 1, strokeDashoffset: 0.3 }}
                    />
                  ))}

                  {DESKTOP_BRAIN_GYRI_DOODLES.map((d, idx) => (
                    <path
                      key={`dt-gyri-${idx}`}
                      ref={(el) => {
                        desktopBrainGyriRefs.current[idx] = el;
                      }}
                      d={d}
                      pathLength={1}
                      fill="none"
                      stroke={idx % 2 === 0 ? '#7C96DE' : NEURAL_TREE_CONFIG.colors.twigStroke}
                      strokeWidth={idx === 0 ? 2.8 : 2.4}
                      strokeLinecap="round"
                      style={{ strokeDasharray: 1, strokeDashoffset: 0.65 }}
                    />
                  ))}

                  {/* Playful Synaptic Doodle Sparks around the Brain */}
                  <g ref={desktopBrainSparkRef} style={{ opacity: 0.2 }}>
                    <circle cx="256" cy="112" r="7.5" fill="none" stroke="#7CC6EE" strokeWidth="2.5" />
                    <circle cx="748" cy="126" r="6" fill="#D6EFFA" stroke="#7C96DE" strokeWidth="2.2" />
                    <circle cx="262" cy="276" r="5" fill="#BAE6FD" />
                    <circle cx="742" cy="272" r="8" fill="none" stroke="#A5B4FC" strokeWidth="2.4" />
                    <path d="M 318 52 Q 318 65 331 65 Q 318 65 318 78 Q 318 65 305 65 Q 318 65 318 52 Z" fill="#7CC6EE" />
                    <path d="M 688 58 Q 688 68 698 68 Q 688 68 688 78 Q 688 68 678 68 Q 688 68 688 58 Z" fill="#A5B4FC" />
                    <path d="M 242 184 C 234 166, 238 148, 250 138" fill="none" stroke="#A5B4FC" strokeWidth="2.4" strokeDasharray="5 6" strokeLinecap="round" />
                    <path d="M 758 184 C 766 166, 762 148, 750 138" fill="none" stroke="#7CC6EE" strokeWidth="2.4" strokeDasharray="5 6" strokeLinecap="round" />
                  </g>
                </g>

                {/* Stage 3: Bolder Main Brainstem / Spine Trunk */}
                {DESKTOP_TRUNK_PATHS.map((d, idx) => (
                  <path
                    key={`dt-trunk-${idx}`}
                    ref={(el) => {
                      desktopTrunkRefs.current[idx] = el;
                    }}
                    d={d}
                    pathLength={1}
                    fill="none"
                    stroke={
                      idx === 0
                        ? NEURAL_TREE_CONFIG.colors.trunkPrimary
                        : NEURAL_TREE_CONFIG.colors.trunkSecondary
                    }
                    strokeWidth={idx === 0 ? 4.0 : 1.9}
                    strokeOpacity={idx === 0 ? 0.92 : 0.65}
                    strokeLinecap="round"
                    style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
                  />
                ))}

                {/* Stage 4: 5 Alternating Organic Doodle Branches & Soft Pulsing Nodes */}
                {DESKTOP_BRANCH_PATHS.map((bp, idx) => (
                  <g key={`dt-branch-group-${idx}`}>
                    <path
                      ref={(el) => {
                        desktopBranchRefs.current[idx] = el;
                      }}
                      d={bp.main}
                      pathLength={1}
                      fill="none"
                      stroke={NEURAL_TREE_CONFIG.colors.branchStroke}
                      strokeWidth="3.1"
                      strokeLinecap="round"
                      style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
                    />
                    <path
                      ref={(el) => {
                        desktopTwigRefs.current[idx] = el;
                      }}
                      d={bp.twig}
                      pathLength={1}
                      fill="none"
                      stroke={NEURAL_TREE_CONFIG.colors.twigStroke}
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
                    />
                    <g
                      ref={(el) => {
                        desktopNodeRefs.current[idx] = el;
                      }}
                      style={{ opacity: 0 }}
                    >
                      <circle
                        cx={bp.nodeX}
                        cy={bp.nodeY}
                        r="16"
                        fill={NEURAL_TREE_CONFIG.colors.nodeHalo}
                        className="neural-node-halo"
                      />
                      <circle
                        cx={bp.nodeX}
                        cy={bp.nodeY}
                        r="6.5"
                        fill={NEURAL_TREE_CONFIG.colors.nodeCore}
                        stroke={NEURAL_TREE_CONFIG.colors.nodeRing}
                        strokeWidth="2.8"
                      />
                    </g>
                  </g>
                ))}

                {/* Terminal Soma at Bottom of Trunk */}
                <g ref={desktopTerminalNodeRef} style={{ opacity: 0 }}>
                  <circle
                    cx="500"
                    cy="1375"
                    r="18"
                    fill={NEURAL_TREE_CONFIG.colors.nodeHalo}
                    className="neural-node-halo"
                  />
                  <circle
                    cx="500"
                    cy="1375"
                    r="7.5"
                    fill="#ffffff"
                    stroke={NEURAL_TREE_CONFIG.colors.nodeRing}
                    strokeWidth="2.8"
                  />
                </g>
              </svg>

              {/* Real Accessible HTML Content Cards Next to Branch Nodes */}
              {NEURAL_BRANCHES.map((branch, idx) => {
                const isLeft = branch.side === 'left';
                const topPct = (branch.nodeY / 1600) * 100;
                return (
                  <div
                    key={branch.id}
                    id={branch.id}
                    ref={(el) => {
                      desktopCardRefs.current[idx] = el;
                    }}
                    className={`absolute z-20 w-[32%] max-w-[360px] p-5 sm:p-6 rounded-2xl border border-[#14120f]/25 bg-[#FAF6EE]/95 backdrop-blur-xs shadow-sm will-change-transform ${
                      isLeft ? 'right-[67.5%] text-right' : 'left-[67.5%] text-left'
                    }`}
                    style={{
                      top: `${topPct}%`,
                      opacity: 0,
                      transform: 'translate3d(0, calc(-50% + 20px), 0)',
                      pointerEvents: 'none',
                    }}
                  >
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#1591EA] bg-[#DBE9FA] border border-[#1591EA]/30 px-2.5 py-0.5 rounded-full inline-block">
                      {branch.eyebrow}
                    </span>
                    <h3
                      className="text-lg lg:text-xl font-normal text-[#14120f] mt-2.5 leading-snug"
                      style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                    >
                      {branch.title}
                    </h3>
                    <p className="text-sm text-[#14120f]/80 mt-2 leading-relaxed">
                      {branch.description}
                    </p>
                    <div className={`mt-3.5 flex ${isLeft ? 'justify-end' : 'justify-start'}`}>
                      <button
                        onClick={() => onOpenWorkbench(branch.targetTab)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#DBE9FA] hover:bg-[#1591EA] hover:text-white text-[#14120f] border border-[#1591EA]/40 transition-colors cursor-pointer"
                      >
                        <span>{branch.ctaLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Stage 5: Final CTA Card at Bottom of Trunk */}
              <div
                id={NEURAL_FINAL_CTA.id}
                ref={desktopCtaRef}
                className="absolute z-20 left-1/2 w-[90%] max-w-xl p-8 rounded-2xl border border-[#14120f] bg-[#FAF6EE] shadow-sm text-center space-y-4 will-change-transform"
                style={{
                  top: '87.5%',
                  opacity: 0,
                  transform: 'translate3d(-50%, 20px, 0)',
                  pointerEvents: 'none',
                }}
              >
                <h2
                  className="text-2xl lg:text-3xl font-normal text-[#14120f] tracking-tight"
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                >
                  {NEURAL_FINAL_CTA.title}
                </h2>
                <p className="text-sm text-[#14120f]/80 leading-relaxed">
                  {NEURAL_FINAL_CTA.description}
                </p>
                <button
                  onClick={() => onOpenWorkbench('overview')}
                  className="px-8 py-4 rounded-xl font-bold text-sm text-white bg-[#1591EA] hover:opacity-95 transition-opacity cursor-pointer shadow-sm"
                >
                  {NEURAL_FINAL_CTA.buttonLabel}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================
            MOBILE NEURAL TREE STAGE (Large Doodle Brain -> Left Trunk, Right Branches)
           ================================================================ */}
        <div className="flex md:hidden justify-center w-full h-full px-3">
          <div ref={mobilePanRef} className="w-full max-w-[440px] will-change-transform">
            <div ref={mobileStageRef} className="relative w-full aspect-[400/1600]">
              <svg
                viewBox="0 0 400 1600"
                className="w-full h-full overflow-visible pointer-events-none relative z-10"
                aria-hidden="true"
              >
                <g ref={mobileBrainGroupRef}>
                  <g transform="translate(7, 9)" opacity="0.78">
                    <path d={MOBILE_BRAIN_LOBE_PATHS[0]} fill={NEURAL_TREE_CONFIG.colors.doodleShadow} />
                    <path d={MOBILE_BRAIN_LOBE_PATHS[1]} fill={NEURAL_TREE_CONFIG.colors.doodleShadow} />
                  </g>

                  {MOBILE_BRAIN_LOBE_PATHS.map((d, idx) => (
                    <path
                      key={`mb-lobe-${idx}`}
                      ref={(el) => {
                        mobileBrainLobeRefs.current[idx] = el;
                      }}
                      d={d}
                      pathLength={1}
                      fill={
                        idx < 2
                          ? NEURAL_TREE_CONFIG.colors.doodleFill
                          : idx < 4
                            ? NEURAL_TREE_CONFIG.colors.cerebellumFill
                            : NEURAL_TREE_CONFIG.colors.doodleFill
                      }
                      stroke={idx < 2 ? NEURAL_TREE_CONFIG.colors.trunkPrimary : '#7C96DE'}
                      strokeWidth={idx < 2 ? 3.5 : 2.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ strokeDasharray: 1, strokeDashoffset: 0.3 }}
                    />
                  ))}

                  {MOBILE_BRAIN_GYRI_DOODLES.map((d, idx) => (
                    <path
                      key={`mb-gyri-${idx}`}
                      ref={(el) => {
                        mobileBrainGyriRefs.current[idx] = el;
                      }}
                      d={d}
                      pathLength={1}
                      fill="none"
                      stroke={idx % 2 === 0 ? '#7C96DE' : NEURAL_TREE_CONFIG.colors.twigStroke}
                      strokeWidth={idx === 0 ? 2.5 : 2.1}
                      strokeLinecap="round"
                      style={{ strokeDasharray: 1, strokeDashoffset: 0.65 }}
                    />
                  ))}

                  <g ref={mobileBrainSparkRef} style={{ opacity: 0.2 }}>
                    <circle cx="24" cy="96" r="6" fill="none" stroke="#7CC6EE" strokeWidth="2.2" />
                    <circle cx="376" cy="108" r="5" fill="#D6EFFA" stroke="#7C96DE" strokeWidth="2" />
                    <circle cx="26" cy="236" r="4" fill="#BAE6FD" />
                    <circle cx="372" cy="232" r="6.5" fill="none" stroke="#A5B4FC" strokeWidth="2.2" />
                  </g>
                </g>

                {MOBILE_TRUNK_PATHS.map((d, idx) => (
                  <path
                    key={`mb-trunk-${idx}`}
                    ref={(el) => {
                      mobileTrunkRefs.current[idx] = el;
                    }}
                    d={d}
                    pathLength={1}
                    fill="none"
                    stroke={
                      idx === 0
                        ? NEURAL_TREE_CONFIG.colors.trunkPrimary
                        : NEURAL_TREE_CONFIG.colors.trunkSecondary
                    }
                    strokeWidth={idx === 0 ? 3.4 : 1.7}
                    strokeOpacity={idx === 0 ? 0.92 : 0.65}
                    strokeLinecap="round"
                    style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
                  />
                ))}

                {MOBILE_BRANCH_PATHS.map((bp, idx) => (
                  <g key={`mb-branch-group-${idx}`}>
                    <path
                      ref={(el) => {
                        mobileBranchRefs.current[idx] = el;
                      }}
                      d={bp.main}
                      pathLength={1}
                      fill="none"
                      stroke={NEURAL_TREE_CONFIG.colors.branchStroke}
                      strokeWidth="2.7"
                      strokeLinecap="round"
                      style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
                    />
                    <path
                      ref={(el) => {
                        mobileTwigRefs.current[idx] = el;
                      }}
                      d={bp.twig}
                      pathLength={1}
                      fill="none"
                      stroke={NEURAL_TREE_CONFIG.colors.twigStroke}
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
                    />
                    <g
                      ref={(el) => {
                        mobileNodeRefs.current[idx] = el;
                      }}
                      style={{ opacity: 0 }}
                    >
                      <circle
                        cx={bp.nodeX}
                        cy={bp.nodeY}
                        r="12"
                        fill={NEURAL_TREE_CONFIG.colors.nodeHalo}
                        className="neural-node-halo"
                      />
                      <circle
                        cx={bp.nodeX}
                        cy={bp.nodeY}
                        r="5.5"
                        fill={NEURAL_TREE_CONFIG.colors.nodeCore}
                        stroke={NEURAL_TREE_CONFIG.colors.nodeRing}
                        strokeWidth="2.4"
                      />
                    </g>
                  </g>
                ))}

                <g ref={mobileTerminalNodeRef} style={{ opacity: 0 }}>
                  <circle
                    cx="42"
                    cy="1375"
                    r="14"
                    fill={NEURAL_TREE_CONFIG.colors.nodeHalo}
                    className="neural-node-halo"
                  />
                  <circle
                    cx="42"
                    cy="1375"
                    r="6"
                    fill="#ffffff"
                    stroke={NEURAL_TREE_CONFIG.colors.nodeRing}
                    strokeWidth="2.4"
                  />
                </g>
              </svg>

              {/* Mobile Content Cards */}
              {NEURAL_BRANCHES.map((branch, idx) => {
                const topPct = (branch.nodeY / 1600) * 100;
                return (
                  <div
                    key={`mb-${branch.id}`}
                    ref={(el) => {
                      mobileCardRefs.current[idx] = el;
                    }}
                    className="absolute z-20 left-[26%] right-1 p-4 rounded-2xl border border-[#14120f]/25 bg-[#FAF6EE]/95 backdrop-blur-xs shadow-sm will-change-transform"
                    style={{
                      top: `${topPct}%`,
                      opacity: 0,
                      transform: 'translate3d(0, calc(-50% + 20px), 0)',
                      pointerEvents: 'none',
                    }}
                  >
                    <span className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#1591EA] block">
                      {branch.eyebrow}
                    </span>
                    <h3
                      className="text-base font-normal text-[#14120f] mt-1 leading-snug"
                      style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                    >
                      {branch.title}
                    </h3>
                    <p className="text-xs text-[#14120f]/80 mt-1.5 leading-relaxed line-clamp-3">
                      {branch.description}
                    </p>
                    <button
                      onClick={() => onOpenWorkbench(branch.targetTab)}
                      className="mt-2.5 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-[#DBE9FA] text-[#14120f] border border-[#1591EA]/40 cursor-pointer"
                    >
                      <span>{branch.ctaLabel}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}

              {/* Mobile Final CTA */}
              <div
                ref={mobileCtaRef}
                className="absolute z-20 left-2 right-2 p-5 rounded-2xl border border-[#14120f] bg-[#FAF6EE] shadow-sm text-center space-y-3 will-change-transform"
                style={{
                  top: '87.5%',
                  opacity: 0,
                  transform: 'translate3d(0, 20px, 0)',
                  pointerEvents: 'none',
                }}
              >
                <h2
                  className="text-xl font-normal text-[#14120f]"
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                >
                  {NEURAL_FINAL_CTA.title}
                </h2>
                <p className="text-xs text-[#14120f]/80 leading-relaxed">
                  {NEURAL_FINAL_CTA.description}
                </p>
                <button
                  onClick={() => onOpenWorkbench('overview')}
                  className="w-full py-3 rounded-xl font-bold text-xs text-white bg-[#1591EA] cursor-pointer"
                >
                  {NEURAL_FINAL_CTA.buttonLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
