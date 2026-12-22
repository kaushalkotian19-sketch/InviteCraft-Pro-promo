import React, { useEffect, useRef, useState } from 'react';
import type * as ThreeTypes from 'three';
import { InvitationData } from '../types';
import {
  formatReadableDate,
  playJharokhaOpenSound,
  playNadaswaramVeenaPhrase,
} from '../utils/inviteTools';

interface MangalyaTemple3DRevealProps {
  invite: InvitationData;
  monogram: string;
  isEmbeddedPreview?: boolean;
  onOpened: () => void;
}

interface ProceduralDoorTextures {
  colorMap: ThreeTypes.CanvasTexture;
  bumpMap: ThreeTypes.CanvasTexture;
  normalMap: ThreeTypes.CanvasTexture;
}

function createProceduralLotusDoorTextures(
  THREE: typeof ThreeTypes,
  rosewoodHex: string,
  goldHex: string,
  isLightCover: boolean,
  maxAnisotropy: number
): ProceduralDoorTextures {
  const w = 512;
  const h = 512;

  // 1. Albedo Color Canvas (Kanjeevaram rosewood wood-grain + embossed gold lotus relief)
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d');

  // 2. Height / Bump Canvas (Grayscale relief heightmap for normal + bump generation)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bctx = bumpCanvas.getContext('2d');

  if (ctx && bctx) {
    // Base Rosewood / Kasavu Ivory Surface
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, rosewoodHex);
    grad.addColorStop(0.5, isLightCover ? '#DFCDBA' : '#3E0B13');
    grad.addColorStop(1, isLightCover ? '#CBB49B' : '#24050A');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    bctx.fillStyle = '#404040';
    bctx.fillRect(0, 0, w, h);

    // Subtle Vertical Wood Grain
    for (let x = 0; x < w; x += 4) {
      const alpha = 0.03 + ((x * 17) % 10) * 0.004;
      ctx.fillStyle = isLightCover
        ? `rgba(120, 88, 52, ${alpha})`
        : `rgba(18, 2, 5, ${alpha * 2.4})`;
      ctx.fillRect(x, 0, 2, h);

      const gVal = 56 + ((x * 13) % 18);
      bctx.fillStyle = `rgb(${gVal},${gVal},${gVal})`;
      bctx.fillRect(x, 0, 2, h);
    }

    // Outer & Inner Carved Gold Borders
    const drawFrame = (
      targetCtx: CanvasRenderingContext2D,
      strokeColor: string,
      pad: number,
      lineW: number
    ) => {
      targetCtx.strokeStyle = strokeColor;
      targetCtx.lineWidth = lineW;
      targetCtx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
    };

    drawFrame(ctx, goldHex, 22, 10);
    drawFrame(ctx, goldHex, 42, 4);
    drawFrame(bctx, '#EAEAEA', 22, 12);
    drawFrame(bctx, '#CFCFCF', 42, 6);

    // Upper & Lower Recessed Carved Panel Dividers
    const drawPanelRect = (
      targetCtx: CanvasRenderingContext2D,
      strokeColor: string,
      y: number,
      ph: number
    ) => {
      targetCtx.strokeStyle = strokeColor;
      targetCtx.lineWidth = 6;
      targetCtx.strokeRect(64, y, w - 128, ph);
    };
    drawPanelRect(ctx, goldHex, 66, 174);
    drawPanelRect(ctx, goldHex, 272, 174);
    drawPanelRect(bctx, '#DFDFDF', 66, 174);
    drawPanelRect(bctx, '#DFDFDF', 272, 174);

    // Ornamental South Indian 12-Petal Temple Lotus Medallions (Upper & Lower Panels)
    const drawLotusRelief = (
      targetCtx: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      radius: number,
      fillCol: string,
      strokeCol: string
    ) => {
      targetCtx.save();
      targetCtx.translate(cx, cy);

      // Outer Scalloped Ring
      targetCtx.beginPath();
      targetCtx.arc(0, 0, radius, 0, Math.PI * 2);
      targetCtx.strokeStyle = strokeCol;
      targetCtx.lineWidth = 5;
      targetCtx.stroke();

      // 12 Lotus Petals
      const petals = 12;
      for (let i = 0; i < petals; i++) {
        const angle = (i / petals) * Math.PI * 2;
        targetCtx.save();
        targetCtx.rotate(angle);
        targetCtx.beginPath();
        targetCtx.moveTo(0, -radius * 0.24);
        targetCtx.quadraticCurveTo(radius * 0.22, -radius * 0.62, 0, -radius * 0.92);
        targetCtx.quadraticCurveTo(-radius * 0.22, -radius * 0.62, 0, -radius * 0.24);
        targetCtx.fillStyle = fillCol;
        targetCtx.fill();
        targetCtx.strokeStyle = strokeCol;
        targetCtx.lineWidth = 2;
        targetCtx.stroke();
        targetCtx.restore();
      }

      // Inner Sacred Seed Pod Boss
      targetCtx.beginPath();
      targetCtx.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
      targetCtx.fillStyle = strokeCol;
      targetCtx.fill();

      // Corner Temple Studs
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        targetCtx.beginPath();
        targetCtx.arc(
          Math.cos(a) * (radius + 14),
          Math.sin(a) * (radius + 14),
          4,
          0,
          Math.PI * 2
        );
        targetCtx.fillStyle = strokeCol;
        targetCtx.fill();
      }

      targetCtx.restore();
    };

    drawLotusRelief(ctx, w / 2, 153, 56, 'rgba(228, 193, 107, 0.34)', goldHex);
    drawLotusRelief(ctx, w / 2, 359, 56, 'rgba(228, 193, 107, 0.34)', goldHex);
    drawLotusRelief(bctx, w / 2, 153, 56, '#C8C8C8', '#FFFFFF');
    drawLotusRelief(bctx, w / 2, 359, 56, '#C8C8C8', '#FFFFFF');

    // Horizontal Brass Rail Studs Across Center Seam Band
    for (let sx = 78; sx <= w - 78; sx += 44) {
      ctx.beginPath();
      ctx.arc(sx, 256, 7, 0, Math.PI * 2);
      ctx.fillStyle = goldHex;
      ctx.fill();

      bctx.beginPath();
      bctx.arc(sx, 256, 8, 0, Math.PI * 2);
      bctx.fillStyle = '#FFFFFF';
      bctx.fill();
    }
  }

  // 3. Derive Tangent-Space Normal Map directly from Bump Heightmap (Sobel gradient)
  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = w;
  normalCanvas.height = h;
  const nctx = normalCanvas.getContext('2d');
  if (bctx && nctx) {
    const src = bctx.getImageData(0, 0, w, h).data;
    const dst = nctx.createImageData(w, h);
    const out = dst.data;
    const strength = 2.6;

    const sample = (x: number, y: number) => {
      const cx = Math.max(0, Math.min(w - 1, x));
      const cy = Math.max(0, Math.min(h - 1, y));
      return src[(cy * w + cx) * 4] / 255;
    };

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const dx = (sample(x + 1, y) - sample(x - 1, y)) * strength;
        const dy = (sample(x, y + 1) - sample(x, y - 1)) * strength;
        const len = Math.sqrt(dx * dx + dy * dy + 1);
        const nx = -dx / len;
        const ny = -dy / len;
        const nz = 1 / len;
        const idx = (y * w + x) * 4;
        out[idx] = Math.round((nx * 0.5 + 0.5) * 255);
        out[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        out[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
        out[idx + 3] = 255;
      }
    }
    nctx.putImageData(dst, 0, 0);
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAnisotropy;

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.anisotropy = maxAnisotropy;

  return { colorMap, bumpMap, normalMap };
}

/**
 * Lazy-Loaded Mobile-Optimized Three.js 3D South Indian Temple Entrance
 * - Curved Dravidian / Hoysala golden temple arch framed by fluted 3D pillars
 * - Two 3D brass temple bells (ghantas) suspended on chains that gently sway in 3D
 * - Two 3D-hinged Kanjeevaram rosewood-and-gold carved doors with lotus relief panels
 * - Zero real-time shadow maps & pixel ratio capped at <= 2 for smooth mobile performance
 * - Explicitly pauses the 3D render loop once doors finish opening before scrolling interior
 */
const MangalyaTemple3DReveal: React.FC<MangalyaTemple3DRevealProps> = ({
  invite,
  monogram,
  isEmbeddedPreview = false,
  onOpened,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const openingRef = useRef(false);
  const bellImpulseRef = useRef(0);
  const onOpenedRef = useRef(onOpened);
  onOpenedRef.current = onOpened;

  const [phase, setPhase] = useState<'closed' | 'opening' | 'fading'>('closed');
  const [webglReady, setWebglReady] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);

  const customPalette = invite.customPalette;
  const rosewoodHex = customPalette?.coverStart ?? '#5C0F18';
  const deepHex = customPalette?.coverEnd ?? '#26050A';
  const goldHex = customPalette?.accent ?? '#E4C16B';
  const isLightCover = Boolean(customPalette?.isLightCover);
  const textPrimary = isLightCover ? '#2C1810' : '#FAF4E8';
  const textMuted = isLightCover ? '#6B5240' : '#E6CFA8';
  const badgeGold = isLightCover ? '#8E6620' : goldHex;

  const triggerUnfold = () => {
    if (openingRef.current) return;
    openingRef.current = true;
    bellImpulseRef.current = 1.0;
    setPhase('opening');

    if (invite.enableSoundChime !== false) {
      playJharokhaOpenSound();
      window.setTimeout(() => {
        playNadaswaramVeenaPhrase();
      }, 420);
    }

    // Fallback timeout if WebGL isn't running
    if (webglFallback) {
      window.setTimeout(() => setPhase('fading'), 750);
      window.setTimeout(() => onOpenedRef.current(), 1200);
    }
  };

  useEffect(() => {
    let disposed = false;
    let frameId = 0;
    let renderer: ThreeTypes.WebGLRenderer | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let envRenderTarget: ThreeTypes.WebGLRenderTarget | null = null;
    let doorTextures: ProceduralDoorTextures | null = null;
    const disposableGeometries: ThreeTypes.BufferGeometry[] = [];
    const disposableMaterials: ThreeTypes.Material[] = [];

    const container = mountRef.current;
    if (!container) return;

    const initScene = async () => {
      try {
        // Software WebGL detection via GPU renderer string (never user agent)
        const isSoftwareGl = (() => {
          const probeCanvas = document.createElement('canvas');
          const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
          if (!gl) return true;
          const ext = gl.getExtension('WEBGL_debug_renderer_info');
          const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
          const gpu = String(gl.getParameter(param) || '');
          gl.getExtension('WEBGL_lose_context')?.loseContext();
          return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
        })();

        // Lazy-load Three.js & RoomEnvironment ONLY when Mangalya is opened/previewed
        const [THREE, { RoomEnvironment }] = await Promise.all([
          import('three'),
          import('three/addons/environments/RoomEnvironment.js'),
        ]);

        if (disposed || !mountRef.current) return;

        const width = Math.max(container.clientWidth, 300);
        const height = Math.max(container.clientHeight, 480);

        renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          alpha: false,
          powerPreference: 'high-performance',
        });
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;
        // Mobile safeguard: cap DPR <= 2 (1 on software WebGL) & disable heavy real-time shadow maps
        renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
        renderer.shadowMap.enabled = false;
        renderer.setSize(width, height, false);
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        renderer.domElement.style.display = 'block';

        container.innerHTML = '';
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const bgColor = new THREE.Color(isLightCover ? '#E8D9C4' : deepHex);
        scene.background = bgColor;
        scene.fog = new THREE.FogExp2(bgColor, 0.045);

        // Studio PBR environment reflections so metallic gold & brass bells gleam realistically
        const pmrem = new THREE.PMREMGenerator(renderer);
        envRenderTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
        scene.environment = envRenderTarget.texture;
        pmrem.dispose();

        const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 45);
        camera.position.set(0, 0.15, 7.6);
        camera.lookAt(0, 0.05, 0);

        // Balanced Warm Temple Key + Cool-Ivory Fill Lighting Rig (Zero shadow maps)
        const hemiLight = new THREE.HemisphereLight(0xfff1d6, 0x2a0c12, 0.9);
        scene.add(hemiLight);

        const ambientLight = new THREE.AmbientLight(0xffe7c2, 0.45);
        scene.add(ambientLight);

        const keyLight = new THREE.DirectionalLight(0xffe1a8, 2.3);
        keyLight.position.set(3.2, 4.8, 5.6);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0xffb454, 1.35);
        rimLight.position.set(-3.6, 2.6, 3.4);
        scene.add(rimLight);

        // Warm Sanctum Interior PointLight (illuminates as the doors swing open)
        const sanctumLight = new THREE.PointLight(0xffcb6b, 2.8, 10, 1.6);
        sanctumLight.position.set(0, 0.2, -1.6);
        scene.add(sanctumLight);

        // Procedural Embossed Gold Lotus & Rosewood Textures
        const maxAniso = renderer.capabilities.getMaxAnisotropy();
        doorTextures = createProceduralLotusDoorTextures(
          THREE,
          rosewoodHex,
          goldHex,
          isLightCover,
          maxAniso
        );

        // Shared PBR Materials (Distinct roughness/metalness contrast across parts)
        const antiqueGoldMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(goldHex),
          metalness: 0.9,
          roughness: 0.24,
          envMapIntensity: 1.2,
        });
        const burnishedBrassMat = new THREE.MeshStandardMaterial({
          color: 0xd9a74a,
          metalness: 0.92,
          roughness: 0.19,
          envMapIntensity: 1.3,
        });
        const carvedStoneBaseMat = new THREE.MeshStandardMaterial({
          color: isLightCover ? 0xcab69c : 0x3b1218,
          metalness: 0.12,
          roughness: 0.72,
        });
        const rosewoodDoorMat = new THREE.MeshStandardMaterial({
          map: doorTextures.colorMap,
          bumpMap: doorTextures.bumpMap,
          bumpScale: 0.045,
          normalMap: doorTextures.normalMap,
          normalScale: new THREE.Vector2(0.85, 0.85),
          metalness: 0.22,
          roughness: 0.48,
        });
        const sanctumGlowMat = new THREE.MeshBasicMaterial({
          color: isLightCover ? 0xfff4dc : 0xffd27d,
          transparent: true,
          opacity: 0.35,
        });

        disposableMaterials.push(
          antiqueGoldMat,
          burnishedBrassMat,
          carvedStoneBaseMat,
          rosewoodDoorMat,
          sanctumGlowMat
        );

        const trackGeo = <T extends ThreeTypes.BufferGeometry>(geo: T): T => {
          disposableGeometries.push(geo);
          return geo;
        };

        const templeRoot = new THREE.Group();
        scene.add(templeRoot);

        // -----------------------------------------------------------------
        // 0. INNER SANCTUM WARM GLOW BACKDROP (Visible as doors swing open)
        // -----------------------------------------------------------------
        const sanctumBackdropGeo = trackGeo(new THREE.PlaneGeometry(3.4, 5.2));
        const sanctumBackdrop = new THREE.Mesh(sanctumBackdropGeo, sanctumGlowMat);
        sanctumBackdrop.position.set(0, -0.1, -0.85);
        templeRoot.add(sanctumBackdrop);

        // -----------------------------------------------------------------
        // 1. COMPOSITE FLUTED 3D TEMPLE PILLARS (Left & Right)
        // -----------------------------------------------------------------
        const buildFlutedPillar = (sideX: number) => {
          const pillarGroup = new THREE.Group();
          pillarGroup.position.set(sideX, -2.55, 0.18);

          // Stepped Pedestal Base (3 tiers)
          const plinth1 = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(0.82, 0.22, 0.76)),
            carvedStoneBaseMat
          );
          plinth1.position.y = 0.11;
          pillarGroup.add(plinth1);

          const plinth2 = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(0.68, 0.18, 0.64)),
            antiqueGoldMat
          );
          plinth2.position.y = 0.31;
          pillarGroup.add(plinth2);

          // Fluted Shaft (Core cylinder + 8 fluted vertical gold ribs)
          const shaftH = 3.72;
          const shaftCore = new THREE.Mesh(
            trackGeo(new THREE.CylinderGeometry(0.24, 0.27, shaftH, 16)),
            carvedStoneBaseMat
          );
          shaftCore.position.y = 0.4 + shaftH / 2;
          pillarGroup.add(shaftCore);

          const fluteGeo = trackGeo(new THREE.CylinderGeometry(0.036, 0.04, shaftH - 0.1, 8));
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            const rib = new THREE.Mesh(fluteGeo, antiqueGoldMat);
            rib.position.set(Math.cos(a) * 0.245, 0.4 + shaftH / 2, Math.sin(a) * 0.245);
            pillarGroup.add(rib);
          }

          // Decorative Hoysala Ring Moldings along Shaft
          const ringGeo = trackGeo(new THREE.TorusGeometry(0.275, 0.035, 10, 22));
          [0.95, 2.25, 3.6].forEach((ry) => {
            const ring = new THREE.Mesh(ringGeo, burnishedBrassMat);
            ring.rotation.x = Math.PI / 2;
            ring.position.y = ry;
            pillarGroup.add(ring);
          });

          // Lotus Capital & Corbel Bracket
          const lotusCapPoints = [
            new THREE.Vector2(0.24, 0.0),
            new THREE.Vector2(0.36, 0.12),
            new THREE.Vector2(0.3, 0.24),
            new THREE.Vector2(0.4, 0.36),
            new THREE.Vector2(0.38, 0.44),
          ];
          const lotusCap = new THREE.Mesh(
            trackGeo(new THREE.LatheGeometry(lotusCapPoints, 18)),
            antiqueGoldMat
          );
          lotusCap.position.y = 4.12;
          pillarGroup.add(lotusCap);

          const abacus = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(0.84, 0.18, 0.72)),
            burnishedBrassMat
          );
          abacus.position.y = 4.64;
          pillarGroup.add(abacus);

          return pillarGroup;
        };

        templeRoot.add(buildFlutedPillar(-1.72));
        templeRoot.add(buildFlutedPillar(1.72));

        // Threshold Step Grounding
        const thresholdStep = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(4.35, 0.26, 0.92)),
          carvedStoneBaseMat
        );
        thresholdStep.position.set(0, -2.52, 0.14);
        templeRoot.add(thresholdStep);

        const thresholdBrassStrip = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(3.4, 0.045, 0.56)),
          antiqueGoldMat
        );
        thresholdBrassStrip.position.set(0, -2.37, 0.22);
        templeRoot.add(thresholdBrassStrip);

        // -----------------------------------------------------------------
        // 2. CURVED DRAVIDIAN / HOYSALA GOLDEN TEMPLE ARCH (Multi-part Group)
        // -----------------------------------------------------------------
        const archGroup = new THREE.Group();
        archGroup.position.set(0, 1.88, 0.26);

        // Extruded Curved Arch Silhouette (Outer Semi-Ellipse + Inner Cutout)
        const archShape = new THREE.Shape();
        archShape.absarc(0, 0, 1.98, 0, Math.PI, false);
        archShape.lineTo(-1.46, 0);
        archShape.absarc(0, 0, 1.46, Math.PI, 0, true);
        archShape.closePath();

        const archGeo = trackGeo(
          new THREE.ExtrudeGeometry(archShape, {
            depth: 0.32,
            bevelEnabled: true,
            bevelThickness: 0.05,
            bevelSize: 0.045,
            bevelSegments: 3,
            curveSegments: 28,
          })
        );
        archGeo.center();
        const archMesh = new THREE.Mesh(archGeo, antiqueGoldMat);
        archMesh.position.set(0, 0.58, 0);
        archGroup.add(archMesh);

        // Inner Beaded Golden Rim along Arch Opening
        const innerArchRim = new THREE.Mesh(
          trackGeo(new THREE.TorusGeometry(1.48, 0.055, 10, 36, Math.PI)),
          burnishedBrassMat
        );
        innerArchRim.position.set(0, -0.36, 0.16);
        archGroup.add(innerArchRim);

        // Outer Scalloped Crest Beads along Top of Arch (11 ornamental lotus buds)
        const budGeo = trackGeo(new THREE.SphereGeometry(0.085, 10, 10));
        for (let i = 0; i <= 10; i++) {
          const theta = (i / 10) * Math.PI;
          const bud = new THREE.Mesh(budGeo, burnishedBrassMat);
          bud.position.set(Math.cos(theta) * 2.04, -0.36 + Math.sin(theta) * 2.04, 0.05);
          bud.scale.set(1, 1.25, 0.85);
          archGroup.add(bud);
        }

        // Central Dravidian Kalasha / Gopuram Finial at Arch Crown
        const kalashaPoints = [
          new THREE.Vector2(0.0, 0.0),
          new THREE.Vector2(0.24, 0.04),
          new THREE.Vector2(0.16, 0.15),
          new THREE.Vector2(0.26, 0.32),
          new THREE.Vector2(0.15, 0.48),
          new THREE.Vector2(0.08, 0.58),
          new THREE.Vector2(0.0, 0.72),
        ];
        const kalashaFinial = new THREE.Mesh(
          trackGeo(new THREE.LatheGeometry(kalashaPoints, 18)),
          burnishedBrassMat
        );
        kalashaFinial.position.set(0, 1.56, 0.04);
        archGroup.add(kalashaFinial);

        templeRoot.add(archGroup);

        // -----------------------------------------------------------------
        // 3. TWO 3D BRASS TEMPLE BELLS (GHANTAS) SUSPENDED ON CHAINS
        // -----------------------------------------------------------------
        const bellProfile = [
          new THREE.Vector2(0.0, 0.0),
          new THREE.Vector2(0.06, 0.02),
          new THREE.Vector2(0.09, 0.12),
          new THREE.Vector2(0.14, 0.28),
          new THREE.Vector2(0.22, 0.44),
          new THREE.Vector2(0.29, 0.52),
          new THREE.Vector2(0.25, 0.54),
          new THREE.Vector2(0.21, 0.48),
        ];
        const bellGeo = trackGeo(new THREE.LatheGeometry(bellProfile, 22));
        const chainLinkGeo = trackGeo(new THREE.TorusGeometry(0.038, 0.012, 8, 12));
        const clapperGeo = trackGeo(new THREE.SphereGeometry(0.055, 10, 10));
        const bellBandGeo = trackGeo(new THREE.TorusGeometry(0.225, 0.016, 8, 22));

        const buildSuspendedBell = (anchorX: number, anchorY: number) => {
          // Pivot at top ceiling anchor so rotation.z sways naturally like a real pendulum
          const bellPivot = new THREE.Group();
          bellPivot.position.set(anchorX, anchorY, 0.54);

          // Hanging 3D Metallic Chain (5 alternating links)
          for (let i = 0; i < 5; i++) {
            const link = new THREE.Mesh(chainLinkGeo, burnishedBrassMat);
            link.position.y = -0.06 - i * 0.075;
            link.rotation.y = i % 2 === 0 ? 0 : Math.PI / 2;
            bellPivot.add(link);
          }

          // Flared Brass Temple Bell Body (oriented hanging downward)
          const bellBody = new THREE.Mesh(bellGeo, burnishedBrassMat);
          bellBody.position.y = -0.44;
          bellBody.rotation.x = Math.PI;
          bellPivot.add(bellBody);

          // Engraved Brass Band
          const bellBand = new THREE.Mesh(bellBandGeo, antiqueGoldMat);
          bellBand.rotation.x = Math.PI / 2;
          bellBand.position.y = -0.84;
          bellPivot.add(bellBand);

          // Brass Clapper Sphere at Bottom Mouth
          const clapper = new THREE.Mesh(clapperGeo, antiqueGoldMat);
          clapper.position.y = -0.98;
          bellPivot.add(clapper);

          return bellPivot;
        };

        const leftBellPivot = buildSuspendedBell(-1.08, 2.26);
        const rightBellPivot = buildSuspendedBell(1.08, 2.26);
        templeRoot.add(leftBellPivot);
        templeRoot.add(rightBellPivot);

        // -----------------------------------------------------------------
        // 4. TWO 3D-HINGED ROSEWOOD & GOLD CARVED DOORS (With Lotus Relief)
        // -----------------------------------------------------------------
        const doorW = 1.44;
        const doorH = 4.44;
        const doorDepth = 0.14;
        const doorBoxGeo = trackGeo(new THREE.BoxGeometry(doorW, doorH, doorDepth));
        const bossGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.28, 0.05, 16));
        const ringHandleGeo = trackGeo(new THREE.TorusGeometry(0.11, 0.022, 10, 20));
        const edgeTrimGeo = trackGeo(new THREE.BoxGeometry(0.06, doorH + 0.02, doorDepth + 0.03));

        const buildTempleDoor = (side: 'left' | 'right') => {
          const isLeft = side === 'left';
          // Hinge pivot sits flush along inner temple pillar jamb
          const hingePivot = new THREE.Group();
          hingePivot.position.set(isLeft ? -doorW : doorW, -0.16, 0.08);

          const xOffset = isLeft ? doorW / 2 : -doorW / 2;
          const doorPanel = new THREE.Mesh(doorBoxGeo, rosewoodDoorMat);
          doorPanel.position.set(xOffset, 0, 0);
          hingePivot.add(doorPanel);

          // Center Seam Gold Trim Strip
          const seamTrim = new THREE.Mesh(edgeTrimGeo, antiqueGoldMat);
          seamTrim.position.set(isLeft ? doorW - 0.02 : -doorW + 0.02, 0, 0);
          hingePivot.add(seamTrim);

          // Raised 3D Brass Lotus Medallion Bosses (Upper & Lower)
          [0.96, -0.96].forEach((by) => {
            const boss = new THREE.Mesh(bossGeo, burnishedBrassMat);
            boss.rotation.x = Math.PI / 2;
            boss.position.set(xOffset, by, doorDepth / 2 + 0.02);
            hingePivot.add(boss);
          });

          // Brass Temple Door Ring Pull
          const handleRing = new THREE.Mesh(ringHandleGeo, burnishedBrassMat);
          handleRing.position.set(isLeft ? doorW - 0.24 : -doorW + 0.24, -0.05, doorDepth / 2 + 0.06);
          hingePivot.add(handleRing);

          return hingePivot;
        };

        const leftDoorPivot = buildTempleDoor('left');
        const rightDoorPivot = buildTempleDoor('right');
        templeRoot.add(leftDoorPivot);
        templeRoot.add(rightDoorPivot);

        // Pre-warm shaders on hardware GPU
        if (!isSoftwareGl) {
          renderer.compile(scene, camera);
        }

        // Responsive ResizeObserver (handles both full-screen mobile & embedded phone preview frames)
        const handleResize = () => {
          if (!renderer || !mountRef.current) return;
          const nw = Math.max(mountRef.current.clientWidth, 260);
          const nh = Math.max(mountRef.current.clientHeight, 400);
          camera.aspect = nw / nh;
          // Slightly pull camera back on ultra-narrow portrait screens so both pillars fit cleanly
          camera.position.z = nw / nh < 0.62 ? 8.8 : 7.4;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh, false);
        };
        handleResize();

        resizeObserver = new ResizeObserver(handleResize);
        resizeObserver.observe(container);

        setWebglReady(true);

        // -----------------------------------------------------------------
        // 5. ANIMATION LOOP (Software-WebGL Paced + Auto-Pauses After Opening)
        // -----------------------------------------------------------------
        const clock = new THREE.Clock();
        let doorAngle = 0;
        let finishTriggered = false;
        let loopPaused = false;

        const afterDraw = (cb: () => void) => {
          if (!renderer) return;
          const gl = renderer.getContext() as WebGL2RenderingContext;
          if (typeof gl.fenceSync === 'function') {
            const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
            gl.flush();
            const poll = () => {
              if (disposed || loopPaused) {
                if (sync) gl.deleteSync(sync);
                return;
              }
              const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
              if (state === gl.UNSIGNALED) {
                frameId = window.setTimeout(poll, 5);
              } else {
                if (sync) gl.deleteSync(sync);
                frameId = window.setTimeout(cb, 80);
              }
            };
            frameId = window.setTimeout(poll, 5);
          } else {
            frameId = window.setTimeout(cb, 80);
          }
        };

        const tick = () => {
          if (disposed || loopPaused || !renderer) return;
          const delta = Math.min(clock.getDelta(), 0.05);
          const elapsed = clock.getElapsedTime();

          // Gentle 3D Pendulum Sway for Suspended Brass Bells (+ resonant ring impulse on tap)
          bellImpulseRef.current = THREE.MathUtils.damp(bellImpulseRef.current, 0, 1.8, delta);
          const swayAmp = 0.065 + bellImpulseRef.current * 0.22;
          leftBellPivot.rotation.z = Math.sin(elapsed * 2.15) * swayAmp;
          leftBellPivot.rotation.x = Math.cos(elapsed * 1.4) * 0.025;
          rightBellPivot.rotation.z = Math.sin(elapsed * 2.15 + 0.9) * swayAmp;
          rightBellPivot.rotation.x = Math.cos(elapsed * 1.4 + 0.6) * 0.025;

          // Smoothly Swing Both 3D Temple Doors Open when Tapped
          if (openingRef.current) {
            const targetAngle = 1.92;
            doorAngle = THREE.MathUtils.damp(doorAngle, targetAngle, 2.7, delta);
            leftDoorPivot.rotation.y = -doorAngle;
            rightDoorPivot.rotation.y = doorAngle;

            // Warm sanctum light blooms gently as doors open
            sanctumGlowMat.opacity = Math.min(0.9, 0.35 + (doorAngle / targetAngle) * 0.55);
            camera.position.z = THREE.MathUtils.damp(camera.position.z, 6.2, 1.8, delta);

            if (!finishTriggered && doorAngle >= targetAngle - 0.14) {
              finishTriggered = true;
              // Pause the 3D door animation loop so scrollable interior runs effortlessly on mobile
              loopPaused = true;
              setPhase('fading');
              window.setTimeout(() => {
                if (!disposed) onOpenedRef.current();
              }, 520);
            }
          }

          renderer.render(scene, camera);

          if (!loopPaused) {
            if (isSoftwareGl) {
              afterDraw(tick);
            } else {
              frameId = window.requestAnimationFrame(tick);
            }
          }
        };

        tick();
      } catch {
        if (!disposed) {
          setWebglFallback(true);
        }
      }
    };

    void initScene();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      if (resizeObserver) resizeObserver.disconnect();

      disposableGeometries.forEach((g) => g.dispose());
      disposableMaterials.forEach((m) => m.dispose());
      if (doorTextures) {
        doorTextures.colorMap.dispose();
        doorTextures.bumpMap.dispose();
        doorTextures.normalMap.dispose();
      }
      if (envRenderTarget) {
        envRenderTarget.dispose();
      }
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
      }
    };
  }, [rosewoodHex, deepHex, goldHex, isLightCover]);

  const isOpening = phase !== 'closed';
  const dateDisplay =
    invite.mainDateTime === '2026-12-24T09:45' && invite.mainCity === 'TMA Pai Hall, Mangaluru'
      ? '24 DECEMBER • TMA Pai Hall, Mangaluru'
      : [formatReadableDate(invite.mainDateTime), invite.mainCity].filter(Boolean).join(' • ');

  return (
    <div
      className={`${
        isEmbeddedPreview ? 'absolute' : 'fixed'
      } inset-0 z-50 overflow-hidden select-none transition-opacity duration-500 ${
        phase === 'fading' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background: `radial-gradient(ellipse at 50% 35%, ${rosewoodHex} 0%, ${deepHex} 88%)`,
      }}
    >
      {/* Dedicated Isolated WebGL Canvas Mount Container */}
      <div
        ref={mountRef}
        onClick={triggerUnfold}
        className="absolute inset-0 w-full h-full cursor-pointer"
        aria-hidden="true"
      />

      {/* Graceful Static Fallback (Shown briefly while Three.js chunk loads or if WebGL unavailable) */}
      {(!webglReady || webglFallback) && (
        <div
          onClick={triggerUnfold}
          className="absolute inset-0 flex items-center justify-center cursor-pointer"
          style={{
            background: `radial-gradient(ellipse at 50% 35%, ${rosewoodHex} 0%, ${deepHex} 88%)`,
          }}
        >
          <div
            className="w-[84%] max-w-[320px] h-[72%] rounded-t-[160px] rounded-b-2xl border-2"
            style={{ borderColor: `${badgeGold}88` }}
          />
        </div>
      )}

      {/* Clean Non-Occluding Top Title Overlay (Zero backdrop-filter over WebGL) */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-5 sm:top-7 z-20 px-4 text-center transition-all duration-500 ${
          isOpening ? 'opacity-0 -translate-y-3' : 'opacity-100'
        }`}
      >
        <div
          className="inline-block px-3.5 py-1 rounded-full border text-[9.5px] sm:text-[10.5px] font-semibold uppercase tracking-[0.26em]"
          style={{
            backgroundColor: isLightCover ? 'rgba(250, 245, 236, 0.92)' : 'rgba(28, 5, 9, 0.86)',
            borderColor: `${badgeGold}80`,
            color: badgeGold,
          }}
        >
          MANGALYA • PLATINUM EDITION
        </div>
      </div>

      {/* Centered Interactive Gold Medallion ("RV") & "UNFOLD →" Button (Zero backdrop-filter) */}
      <div
        className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-5 text-center pointer-events-none transition-all duration-500 ${
          isOpening ? 'opacity-0 scale-90' : 'opacity-100 scale-100'
        }`}
      >
        <button
          type="button"
          onClick={triggerUnfold}
          className="pointer-events-auto group flex flex-col items-center focus:outline-none cursor-pointer"
          aria-label={`Unfold ${invite.coupleNames} South Indian Temple Invitation`}
        >
          {/* Gold Temple Medallion Crest */}
          <div
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center shadow-2xl transition-transform duration-300 group-hover:scale-105"
            style={{
              background: isLightCover
                ? 'radial-gradient(circle at 35% 30%, #FFFDF8 0%, #E7D5B4 100%)'
                : 'radial-gradient(circle at 35% 30%, #6A1520 0%, #2B060B 100%)',
              border: `2.5px solid ${badgeGold}`,
              boxShadow: `0 14px 36px rgba(0,0,0,0.55), inset 0 0 18px ${badgeGold}4D`,
            }}
          >
            <div
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border border-dashed flex items-center justify-center"
              style={{ borderColor: `${badgeGold}B3` }}
            >
              <span
                className="font-serif text-3xl sm:text-4xl font-semibold tracking-wider"
                style={{ color: badgeGold }}
              >
                {monogram}
              </span>
            </div>
          </div>

          {/* Couple Plaque Caption */}
          <div
            className="mt-5 px-5 py-3 rounded-2xl border max-w-[300px]"
            style={{
              backgroundColor: isLightCover ? 'rgba(250, 245, 236, 0.94)' : 'rgba(26, 5, 9, 0.88)',
              borderColor: `${badgeGold}66`,
            }}
          >
            <p
              className="text-[9.5px] font-semibold uppercase tracking-[0.26em]"
              style={{ color: badgeGold }}
            >
              {invite.eventLabel || 'MUHURTHAM & RECEPTION'}
            </p>
            <h1
              className="font-serif text-2xl sm:text-3xl font-semibold leading-tight mt-1"
              style={{ color: textPrimary }}
            >
              {invite.coupleNames}
            </h1>
            <p
              className="text-[10.5px] tracking-[0.12em] uppercase mt-1.5"
              style={{ color: textMuted }}
            >
              {dateDisplay}
            </p>
          </div>

          {/* Primary UNFOLD → CTA Button */}
          <span
            className="mt-5 inline-flex items-center gap-2 px-7 py-2.5 rounded-full text-xs font-semibold uppercase tracking-[0.22em] shadow-xl transition-transform duration-200 group-hover:scale-[1.04]"
            style={{
              backgroundColor: badgeGold,
              color: isLightCover ? '#FFFDF8' : '#240509',
            }}
          >
            UNFOLD →
          </span>
        </button>
      </div>

      {/* Subtle Bottom Audio & Hint Label */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-5 z-20 px-4 text-center transition-opacity duration-400 ${
          isOpening ? 'opacity-0' : 'opacity-90'
        }`}
      >
        <p
          className="inline-block px-3 py-1 rounded-full text-[9.5px] uppercase tracking-[0.2em]"
          style={{
            backgroundColor: isLightCover ? 'rgba(250, 245, 236, 0.88)' : 'rgba(24, 4, 8, 0.8)',
            color: textMuted,
          }}
        >
          {invite.backgroundMusic || 'Nadaswaram & Veena Instrumental'}
        </p>
      </div>
    </div>
  );
};

export default MangalyaTemple3DReveal;
