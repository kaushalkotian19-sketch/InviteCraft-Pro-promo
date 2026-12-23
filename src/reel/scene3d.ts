import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  StudioAssets,
  createInviteCardCanvas,
  createWaxSealTexture,
  paintPhoneScreen,
} from './textures';
import { getActiveScene, getThemeFlipSegment } from './timeline';
import {
  StudioConfig,
  THEMES,
  ThemeId,
  Timeline,
  clamp,
  dampedSpring,
  easeInOutCubic,
  easeOutBack,
  easeOutExpo,
  lerp,
  sceneLocal,
} from './types';

function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return false;
  }
}

function makeRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

export class StudioScene3D {
  public readonly canvas: HTMLCanvasElement;
  public readonly renderer: THREE.WebGLRenderer;
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly isSoftwareGl: boolean;

  private pmrem: THREE.PMREMGenerator;
  private envRT: THREE.WebGLRenderTarget;

  // Shared materials / textures
  private goldMat: THREE.MeshStandardMaterial;
  private darkBodyMat: THREE.MeshStandardMaterial;
  private glassMat: THREE.MeshPhysicalMaterial;
  private crimsonMat: THREE.MeshStandardMaterial;
  private creamMat: THREE.MeshStandardMaterial;
  private waxSealMat: THREE.MeshStandardMaterial;
  private inviteCardTex: THREE.CanvasTexture;
  private waxSealTex: THREE.CanvasTexture;

  // Phone screen dynamic CanvasTexture
  private phoneScreenCanvas: HTMLCanvasElement;
  private phoneScreenTex: THREE.CanvasTexture;
  private lastScreenKey = '';

  // Scene roots
  private phoneRig: THREE.Group;
  private phonePivot: THREE.Group;
  private introArcGroup: THREE.Group;
  private floatingPropsGroup: THREE.Group;
  private templeDoorLeft: THREE.Group;
  private templeDoorRight: THREE.Group;
  private conveyorGroup: THREE.Group;
  private conveyorCards: THREE.Group[] = [];
  private conveyorEnvelope: THREE.Group;
  private scannerRings: THREE.MeshStandardMaterial[] = [];
  private mapGroup: THREE.Group;
  private mapCurve: THREE.CatmullRomCurve3;
  private mapRouteMesh: THREE.Mesh;
  private mapCar: THREE.Group;
  private mapPin: THREE.Group;
  private envelopeGroup: THREE.Group;
  private envelopeFlapPivot: THREE.Group;
  private envelopeSeal: THREE.Mesh;
  private envelopeCard: THREE.Mesh;
  private shimmerParticles: THREE.Points;
  private shimmerBasePos: Float32Array;
  private outroHalo: THREE.Mesh;

  private disposables: Array<{ dispose: () => void }> = [];
  private config: StudioConfig;
  private assets: StudioAssets;

  constructor(width: number, height: number, config: StudioConfig, assets: StudioAssets) {
    this.config = config;
    this.assets = assets;

    this.canvas = document.createElement('canvas');
    this.canvas.width = width;
    this.canvas.height = height;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(width, height, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setClearColor(0x000000, 0);

    this.isSoftwareGl = detectSoftwareWebGL(this.renderer.getContext());
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    if (!this.isSoftwareGl) {
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    this.scene = new THREE.Scene();

    const aspect = width / Math.max(1, height);
    this.camera = new THREE.PerspectiveCamera(aspect < 1 ? 38 : 34, aspect, 0.1, 60);
    this.camera.position.set(0, 0.15, aspect < 1 ? 7.6 : 6.4);

    // Studio environment reflections
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = this.pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    roomEnv.dispose();

    // Lighting Rig: warm key + soft cool fill + antique gold rim
    const hemi = new THREE.HemisphereLight(0xfff4df, 0x3b1822, 0.85);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff0d4, 2.35);
    key.position.set(4.5, 6.2, 6.0);
    if (!this.isSoftwareGl) {
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.radius = 3;
      key.shadow.bias = -0.0005;
    }
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0xf6c768, 1.45);
    rim.position.set(-4.8, 3.0, -4.5);
    this.scene.add(rim);

    const fill = new THREE.DirectionalLight(0xd9e3ff, 0.55);
    fill.position.set(-4.0, -2.5, 4.0);
    this.scene.add(fill);

    // Shared Materials
    this.goldMat = new THREE.MeshStandardMaterial({
      color: 0xdcb35a,
      metalness: 0.92,
      roughness: 0.22,
      envMapIntensity: 1.35,
    });
    this.darkBodyMat = new THREE.MeshStandardMaterial({
      color: 0x1a1418,
      metalness: 0.72,
      roughness: 0.34,
    });
    this.glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x111014,
      metalness: 0.15,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    this.crimsonMat = new THREE.MeshStandardMaterial({
      color: 0x7c1423,
      metalness: 0.08,
      roughness: 0.62,
    });
    this.creamMat = new THREE.MeshStandardMaterial({
      color: 0xf6ecdc,
      metalness: 0.04,
      roughness: 0.75,
    });

    const waxCanvas = createWaxSealTexture(assets);
    this.waxSealTex = new THREE.CanvasTexture(waxCanvas);
    this.waxSealTex.colorSpace = THREE.SRGBColorSpace;
    this.waxSealMat = new THREE.MeshStandardMaterial({
      map: this.waxSealTex,
      color: 0xffffff,
      metalness: 0.18,
      roughness: 0.38,
    });

    const cardCanvas = createInviteCardCanvas(config, assets);
    this.inviteCardTex = new THREE.CanvasTexture(cardCanvas);
    this.inviteCardTex.colorSpace = THREE.SRGBColorSpace;
    this.inviteCardTex.anisotropy = 4;

    this.phoneScreenCanvas = document.createElement('canvas');
    this.phoneScreenCanvas.width = 512;
    this.phoneScreenCanvas.height = 1024;
    this.phoneScreenTex = new THREE.CanvasTexture(this.phoneScreenCanvas);
    this.phoneScreenTex.colorSpace = THREE.SRGBColorSpace;
    this.phoneScreenTex.anisotropy = 4;

    this.disposables.push(
      this.goldMat,
      this.darkBodyMat,
      this.glassMat,
      this.crimsonMat,
      this.creamMat,
      this.waxSealMat,
      this.waxSealTex,
      this.inviteCardTex,
      this.phoneScreenTex
    );

    // Build all reusable 3D assemblies once
    const phoneBuilt = this.buildPhone();
    this.phoneRig = phoneBuilt.rig;
    this.phonePivot = phoneBuilt.pivot;
    this.scene.add(this.phoneRig);

    this.introArcGroup = this.buildIntroArc();
    this.scene.add(this.introArcGroup);

    const floating = this.buildFloatingProps();
    this.floatingPropsGroup = floating.group;
    this.templeDoorLeft = floating.leftDoor;
    this.templeDoorRight = floating.rightDoor;
    this.scene.add(this.floatingPropsGroup);

    const conveyor = this.buildConveyorTrack();
    this.conveyorGroup = conveyor.group;
    this.conveyorCards = conveyor.cards;
    this.conveyorEnvelope = conveyor.envelope;
    this.scannerRings = conveyor.rings;
    this.scene.add(this.conveyorGroup);

    const mapBuilt = this.buildVenueMap();
    this.mapGroup = mapBuilt.group;
    this.mapCurve = mapBuilt.curve;
    this.mapRouteMesh = mapBuilt.routeMesh;
    this.mapCar = mapBuilt.car;
    this.mapPin = mapBuilt.pin;
    this.scene.add(this.mapGroup);

    const envBuilt = this.buildEnvelope();
    this.envelopeGroup = envBuilt.group;
    this.envelopeFlapPivot = envBuilt.flapPivot;
    this.envelopeSeal = envBuilt.seal;
    this.envelopeCard = envBuilt.card;
    this.scene.add(this.envelopeGroup);

    const shimmer = this.buildShimmerParticles();
    this.shimmerParticles = shimmer.points;
    this.shimmerBasePos = shimmer.basePos;
    this.scene.add(this.shimmerParticles);

    const haloGeo = new THREE.TorusGeometry(2.05, 0.035, 16, 96);
    this.outroHalo = new THREE.Mesh(haloGeo, this.goldMat);
    this.disposables.push(haloGeo);
    this.scene.add(this.outroHalo);

    this.paintScreenCached('sindoor', 'hero', 1, 0, true);
  }

  public resize(width: number, height: number) {
    if (this.canvas.width === width && this.canvas.height === height) return;
    this.canvas.width = width;
    this.canvas.height = height;
    this.renderer.setSize(width, height, false);
    const aspect = width / Math.max(1, height);
    this.camera.aspect = aspect;
    this.camera.fov = aspect < 1 ? 38 : 34;
    this.camera.updateProjectionMatrix();
  }

  public updateConfig(config: StudioConfig, assets: StudioAssets) {
    this.config = config;
    this.assets = assets;
    this.lastScreenKey = '';

    // Rebuild inner invite card texture for fresh copy / upload
    const cardCanvas = createInviteCardCanvas(config, assets);
    const newCardTex = new THREE.CanvasTexture(cardCanvas);
    newCardTex.colorSpace = THREE.SRGBColorSpace;
    newCardTex.anisotropy = 4;
    const oldTex = this.inviteCardTex;
    this.inviteCardTex = newCardTex;
    (this.envelopeCard.material as THREE.MeshStandardMaterial).map = newCardTex;
    (this.envelopeCard.material as THREE.MeshStandardMaterial).needsUpdate = true;
    oldTex.dispose();
  }

  private buildPhone() {
    const rig = new THREE.Group();
    const pivot = new THREE.Group();
    rig.add(pivot);

    // Beveled metallic gold chassis
    const bodyGeo = new RoundedBoxGeometry(1.76, 3.52, 0.2, 6, 0.16);
    const body = new THREE.Mesh(bodyGeo, this.goldMat);
    pivot.add(body);

    // Matte obsidian rear inset
    const backGeo = new RoundedBoxGeometry(1.66, 3.42, 0.04, 4, 0.13);
    const back = new THREE.Mesh(backGeo, this.darkBodyMat);
    back.position.z = -0.092;
    pivot.add(back);

    // Rear triple-camera module
    const bumpGeo = new RoundedBoxGeometry(0.62, 0.62, 0.07, 4, 0.12);
    const bump = new THREE.Mesh(bumpGeo, this.goldMat);
    bump.position.set(-0.42, 1.24, -0.125);
    pivot.add(bump);

    const lensGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.05, 20);
    const lensOffsets = [
      [-0.54, 1.38],
      [-0.54, 1.1],
      [-0.28, 1.24],
    ];
    for (const [lx, ly] of lensOffsets) {
      const lens = new THREE.Mesh(lensGeo, this.glassMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(lx, ly, -0.155);
      pivot.add(lens);
    }

    // Bezel frame around screen
    const bezelGeo = new RoundedBoxGeometry(1.68, 3.44, 0.03, 4, 0.14);
    const bezel = new THREE.Mesh(bezelGeo, this.darkBodyMat);
    bezel.position.z = 0.095;
    pivot.add(bezel);

    // Rounded screen surface with live CanvasTexture
    const screenShape = makeRoundedRectShape(1.56, 3.3, 0.13);
    const screenGeo = new THREE.ShapeGeometry(screenShape, 12);
    // Normalize UVs to [0, 1]
    const uv = screenGeo.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, (uv.getX(i) + 1.56 / 2) / 1.56, (uv.getY(i) + 3.3 / 2) / 3.3);
    }
    uv.needsUpdate = true;

    const screenMat = new THREE.MeshStandardMaterial({
      map: this.phoneScreenTex,
      roughness: 0.18,
      metalness: 0.05,
      emissive: 0xffffff,
      emissiveMap: this.phoneScreenTex,
      emissiveIntensity: 0.22,
    });
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.z = 0.114;
    pivot.add(screenMesh);

    this.disposables.push(bodyGeo, backGeo, bumpGeo, lensGeo, bezelGeo, screenGeo, screenMat);
    return { rig, pivot };
  }

  private buildIntroArc() {
    const g = new THREE.Group();
    const curve1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.1, -0.9, -0.6),
      new THREE.Vector3(-1.3, 1.35, 0.35),
      new THREE.Vector3(1.15, 1.45, 0.15),
      new THREE.Vector3(2.15, -0.4, -0.45),
    ]);
    const arcGeo1 = new THREE.TubeGeometry(curve1, 64, 0.055, 12, false);
    const arc1 = new THREE.Mesh(arcGeo1, this.goldMat);
    g.add(arc1);

    const curve2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.9, -1.3, 0.4),
      new THREE.Vector3(0.1, -1.85, 0.75),
      new THREE.Vector3(-1.85, -1.0, 0.15),
    ]);
    const arcGeo2 = new THREE.TubeGeometry(curve2, 48, 0.032, 10, false);
    const arc2 = new THREE.Mesh(arcGeo2, this.goldMat);
    g.add(arc2);

    this.disposables.push(arcGeo1, arcGeo2);
    return g;
  }

  private buildFloatingProps() {
    const group = new THREE.Group();

    // 1. Scalloped crimson wax seal disc
    const sealGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.09, 28);
    const seal = new THREE.Mesh(sealGeo, this.waxSealMat);
    seal.rotation.x = Math.PI / 2;
    seal.position.set(-1.55, 1.05, 0.45);
    seal.name = 'propSeal';
    group.add(seal);

    // 2. Miniature hinged brass temple door pair
    const doors = new THREE.Group();
    doors.position.set(1.62, 0.85, 0.15);
    doors.name = 'propDoors';
    const doorFrameGeo = new THREE.BoxGeometry(0.92, 1.06, 0.08);
    const frame = new THREE.Mesh(doorFrameGeo, this.darkBodyMat);
    frame.position.z = -0.05;
    doors.add(frame);

    const leafGeo = new RoundedBoxGeometry(0.42, 0.96, 0.06, 2, 0.03);
    const leftDoor = new THREE.Group();
    leftDoor.position.set(-0.42, 0, 0);
    const leftMesh = new THREE.Mesh(leafGeo, this.goldMat);
    leftMesh.position.x = 0.21;
    leftDoor.add(leftMesh);
    doors.add(leftDoor);

    const rightDoor = new THREE.Group();
    rightDoor.position.set(0.42, 0, 0);
    const rightMesh = new THREE.Mesh(leafGeo, this.goldMat);
    rightMesh.position.x = -0.21;
    rightDoor.add(rightMesh);
    doors.add(rightDoor);
    group.add(doors);

    // 3. Glowing brass lantern
    const lantern = new THREE.Group();
    lantern.position.set(-1.62, -0.75, 0.35);
    lantern.name = 'propLantern';
    const lanternBodyGeo = new THREE.CylinderGeometry(0.24, 0.2, 0.46, 6);
    const lanternGlowMat = new THREE.MeshStandardMaterial({
      color: 0xffd27a,
      emissive: 0xff9f2e,
      emissiveIntensity: 1.4,
      roughness: 0.25,
    });
    const lanternCore = new THREE.Mesh(lanternBodyGeo, lanternGlowMat);
    const capGeo = new THREE.ConeGeometry(0.28, 0.24, 6);
    const cap = new THREE.Mesh(capGeo, this.goldMat);
    cap.position.y = 0.33;
    const baseGeo = new THREE.CylinderGeometry(0.26, 0.22, 0.09, 6);
    const lbase = new THREE.Mesh(baseGeo, this.goldMat);
    lbase.position.y = -0.26;
    lantern.add(lanternCore, cap, lbase);
    group.add(lantern);

    // 4. Marigold torus garland with petal spheres
    const garland = new THREE.Group();
    garland.position.set(1.55, -0.92, 0.42);
    garland.name = 'propGarland';
    const torusGeo = new THREE.TorusGeometry(0.44, 0.06, 12, 28);
    const marigoldMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.65,
      metalness: 0.05,
    });
    const marigoldLightMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      roughness: 0.6,
      metalness: 0.05,
    });
    garland.add(new THREE.Mesh(torusGeo, marigoldMat));
    const petalGeo = new THREE.SphereGeometry(0.085, 10, 10);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const p = new THREE.Mesh(petalGeo, i % 2 === 0 ? marigoldMat : marigoldLightMat);
      p.position.set(Math.cos(a) * 0.44, Math.sin(a) * 0.44, 0.03);
      garland.add(p);
    }
    group.add(garland);

    // 5. Angled polaroid card
    const pol = new THREE.Group();
    pol.position.set(0.0, 2.05, -0.65);
    pol.name = 'propPolaroid';
    const polFrameGeo = new RoundedBoxGeometry(0.86, 1.04, 0.05, 2, 0.03);
    pol.add(new THREE.Mesh(polFrameGeo, this.creamMat));
    const polPicGeo = new THREE.PlaneGeometry(0.72, 0.72);
    const polPicMat = new THREE.MeshStandardMaterial({
      map: this.inviteCardTex,
      roughness: 0.4,
    });
    const polPic = new THREE.Mesh(polPicGeo, polPicMat);
    polPic.position.set(0, 0.07, 0.028);
    pol.add(polPic);
    group.add(pol);

    this.disposables.push(
      sealGeo,
      doorFrameGeo,
      leafGeo,
      lanternBodyGeo,
      lanternGlowMat,
      capGeo,
      baseGeo,
      torusGeo,
      marigoldMat,
      marigoldLightMat,
      petalGeo,
      polFrameGeo,
      polPicGeo,
      polPicMat
    );

    return { group, leftDoor, rightDoor };
  }

  private buildConveyorTrack() {
    const group = new THREE.Group();
    group.rotation.set(0.48, -0.52, 0);

    // Track bed
    const bedGeo = new RoundedBoxGeometry(6.8, 0.22, 1.65, 3, 0.06);
    const bed = new THREE.Mesh(bedGeo, this.darkBodyMat);
    bed.position.y = -0.35;
    group.add(bed);

    // Gold side rails
    const railGeo = new RoundedBoxGeometry(6.9, 0.12, 0.12, 2, 0.04);
    const railA = new THREE.Mesh(railGeo, this.goldMat);
    railA.position.set(0, -0.22, 0.84);
    const railB = railA.clone();
    railB.position.z = -0.84;
    group.add(railA, railB);

    // 3 glowing scanner arches along track
    const rings: THREE.MeshStandardMaterial[] = [];
    const archGeo = new THREE.TorusGeometry(0.95, 0.065, 14, 36, Math.PI);
    const archPositions = [-1.55, 0.0, 1.55];
    for (const ax of archPositions) {
      const mat = new THREE.MeshStandardMaterial({
        color: 0xf4ca68,
        emissive: 0xd49a2a,
        emissiveIntensity: 0.45,
        metalness: 0.85,
        roughness: 0.2,
      });
      rings.push(mat);
      const arch = new THREE.Mesh(archGeo, mat);
      arch.rotation.y = Math.PI / 2;
      arch.position.set(ax, -0.22, 0);
      group.add(arch);
      this.disposables.push(mat);
    }

    // 3 beveled invite cards traveling along belt
    const cardGeo = new RoundedBoxGeometry(0.9, 0.06, 1.2, 2, 0.025);
    const faceGeo = new THREE.PlaneGeometry(0.82, 1.1);
    const faceMat = new THREE.MeshStandardMaterial({
      map: this.inviteCardTex,
      roughness: 0.45,
    });
    const cards: THREE.Group[] = [];
    for (let i = 0; i < 3; i++) {
      const c = new THREE.Group();
      c.add(new THREE.Mesh(cardGeo, this.creamMat));
      const f = new THREE.Mesh(faceGeo, faceMat);
      f.rotation.x = -Math.PI / 2;
      f.position.y = 0.032;
      c.add(f);
      c.position.y = -0.18;
      group.add(c);
      cards.push(c);
    }

    // Exiting crimson-and-gold sealed envelope
    const envelope = new THREE.Group();
    const envGeo = new RoundedBoxGeometry(1.18, 0.14, 0.88, 2, 0.03);
    envelope.add(new THREE.Mesh(envGeo, this.crimsonMat));
    const miniSealGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.04, 18);
    const miniSeal = new THREE.Mesh(miniSealGeo, this.goldMat);
    miniSeal.position.y = 0.09;
    envelope.add(miniSeal);
    envelope.position.set(2.45, -0.15, 0);
    group.add(envelope);

    this.disposables.push(bedGeo, railGeo, archGeo, cardGeo, faceGeo, faceMat, envGeo, miniSealGeo);
    return { group, cards, envelope, rings };
  }

  private buildVenueMap() {
    const group = new THREE.Group();
    group.rotation.set(0.56, -0.58, 0);

    // Cream / sand beveled diorama tile
    const baseGeo = new RoundedBoxGeometry(4.6, 0.3, 4.6, 4, 0.12);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0xf4ead8,
      roughness: 0.82,
      metalness: 0.04,
    });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = -0.15;
    group.add(base);

    // Gold base trim
    const trimGeo = new RoundedBoxGeometry(4.72, 0.08, 4.72, 2, 0.06);
    const trim = new THREE.Mesh(trimGeo, this.goldMat);
    trim.position.y = -0.26;
    group.add(trim);

    // Pastel extruded buildings
    const bldgConfigs = [
      { x: -1.45, z: -1.25, w: 0.72, h: 0.85, d: 0.72, c: 0xeed7cc },
      { x: -0.45, z: -1.5, w: 0.85, h: 0.62, d: 0.56, c: 0xdfe6dc },
      { x: 1.45, z: -0.25, w: 0.7, h: 0.76, d: 0.7, c: 0xe9dbc8 },
      { x: -1.5, z: 0.65, w: 0.66, h: 0.52, d: 0.82, c: 0xf1d5d8 },
      { x: 0.4, z: 1.45, w: 0.82, h: 0.58, d: 0.6, c: 0xdce3ee },
    ];
    for (const b of bldgConfigs) {
      const geo = new RoundedBoxGeometry(b.w, b.h, b.d, 2, 0.04);
      const mat = new THREE.MeshStandardMaterial({ color: b.c, roughness: 0.7 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(b.x, b.h / 2, b.z);
      group.add(mesh);
      this.disposables.push(geo, mat);
    }

    // Stylized layered trees
    const trunkGeo = new THREE.CylinderGeometry(0.05, 0.06, 0.24, 8);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6f4e37, roughness: 0.9 });
    const crownGeo = new THREE.ConeGeometry(0.24, 0.52, 8);
    const crownMat = new THREE.MeshStandardMaterial({ color: 0x4d7a58, roughness: 0.78 });
    const treePos = [
      [-1.1, 1.45],
      [1.35, 1.25],
      [0.15, -0.35],
      [-0.55, 0.25],
      [1.6, -1.35],
    ];
    for (const [tx, tz] of treePos) {
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.set(tx, 0.12, tz);
      const crown = new THREE.Mesh(crownGeo, crownMat);
      crown.position.set(tx, 0.44, tz);
      group.add(trunk, crown);
    }

    // Curved road ribbon + glowing maroon-and-gold route
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.75, 0.05, 1.55),
      new THREE.Vector3(-0.75, 0.05, 0.9),
      new THREE.Vector3(0.1, 0.05, 0.45),
      new THREE.Vector3(0.65, 0.05, -0.35),
      new THREE.Vector3(0.85, 0.05, -1.15),
    ]);
    const roadGeo = new THREE.TubeGeometry(curve, 64, 0.16, 8, false);
    const roadMat = new THREE.MeshStandardMaterial({ color: 0xd6cab6, roughness: 0.85 });
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.scale.y = 0.2;
    road.position.y = 0.015;
    group.add(road);

    const routeGeo = new THREE.TubeGeometry(curve, 64, 0.055, 8, false);
    const routeMat = new THREE.MeshStandardMaterial({
      color: 0x9b1829,
      emissive: 0xd4a84f,
      emissiveIntensity: 0.75,
      roughness: 0.3,
    });
    const routeMesh = new THREE.Mesh(routeGeo, routeMat);
    routeMesh.position.y = 0.04;
    group.add(routeMesh);

    // Pulsing 3D Mandap Pin
    const pin = new THREE.Group();
    pin.position.set(0.85, 0.05, -1.15);
    const pinBaseGeo = new THREE.CylinderGeometry(0.32, 0.38, 0.12, 16);
    pin.add(new THREE.Mesh(pinBaseGeo, this.goldMat));
    const pinDomeGeo = new THREE.SphereGeometry(0.24, 18, 16);
    const pinDomeMat = new THREE.MeshStandardMaterial({
      color: 0x9b1829,
      emissive: 0x9b1829,
      emissiveIntensity: 0.45,
      roughness: 0.25,
    });
    const pinDome = new THREE.Mesh(pinDomeGeo, pinDomeMat);
    pinDome.position.y = 0.56;
    const pinStemGeo = new THREE.ConeGeometry(0.14, 0.42, 12);
    const pinStem = new THREE.Mesh(pinStemGeo, this.goldMat);
    pinStem.rotation.x = Math.PI;
    pinStem.position.y = 0.28;
    pin.add(pinStem, pinDome);
    group.add(pin);

    // Miniature car gliding along route
    const car = new THREE.Group();
    const carBodyGeo = new RoundedBoxGeometry(0.24, 0.12, 0.42, 2, 0.04);
    const carCabGeo = new RoundedBoxGeometry(0.2, 0.1, 0.22, 2, 0.04);
    const carBody = new THREE.Mesh(carBodyGeo, this.creamMat);
    carBody.position.y = 0.08;
    const carCab = new THREE.Mesh(carCabGeo, this.goldMat);
    carCab.position.set(0, 0.17, -0.02);
    car.add(carBody, carCab);
    group.add(car);

    this.disposables.push(
      baseGeo,
      baseMat,
      trimGeo,
      trunkGeo,
      trunkMat,
      crownGeo,
      crownMat,
      roadGeo,
      roadMat,
      routeGeo,
      routeMat,
      pinBaseGeo,
      pinDomeGeo,
      pinDomeMat,
      pinStemGeo,
      carBodyGeo,
      carCabGeo
    );

    return { group, curve, routeMesh, car, pin };
  }

  private buildEnvelope() {
    const group = new THREE.Group();
    const envW = 2.85;
    const envH = 1.9;

    // Back panel
    const backGeo = new RoundedBoxGeometry(envW, envH, 0.06, 3, 0.05);
    const back = new THREE.Mesh(backGeo, this.crimsonMat);
    back.position.z = -0.05;
    group.add(back);

    // Front pocket (lower folded rectangle)
    const frontShape = new THREE.Shape();
    frontShape.moveTo(-envW / 2, -envH / 2);
    frontShape.lineTo(envW / 2, -envH / 2);
    frontShape.lineTo(envW / 2, envH * 0.18);
    frontShape.lineTo(0, -envH * 0.06);
    frontShape.lineTo(-envW / 2, envH * 0.18);
    frontShape.closePath();
    const frontGeo = new THREE.ExtrudeGeometry(frontShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    const front = new THREE.Mesh(frontGeo, this.crimsonMat);
    front.position.z = 0.04;
    group.add(front);

    // Gold lining strip along back inside
    const liningGeo = new THREE.PlaneGeometry(envW - 0.14, envH - 0.14);
    const lining = new THREE.Mesh(liningGeo, this.goldMat);
    lining.position.z = -0.012;
    group.add(lining);

    // Inner rising invitation card
    const cardGeo = new RoundedBoxGeometry(2.05, 2.75, 0.04, 2, 0.03);
    const cardMat = new THREE.MeshStandardMaterial({
      map: this.inviteCardTex,
      roughness: 0.42,
      metalness: 0.06,
    });
    const card = new THREE.Mesh(cardGeo, cardMat);
    card.scale.setScalar(0.84);
    card.position.set(0, -0.05, 0.01);
    group.add(card);

    // Hinged triangular top flap inside pivot group at top edge
    const flapPivot = new THREE.Group();
    flapPivot.position.set(0, envH / 2, 0.09);

    const flapShape = new THREE.Shape();
    flapShape.moveTo(-envW / 2, 0);
    flapShape.lineTo(envW / 2, 0);
    flapShape.lineTo(0, -envH * 0.62);
    flapShape.closePath();
    const flapGeo = new THREE.ShapeGeometry(flapShape);
    const flapMat = new THREE.MeshStandardMaterial({
      color: 0x8d1626,
      metalness: 0.1,
      roughness: 0.55,
      side: THREE.DoubleSide,
    });
    const flap = new THREE.Mesh(flapGeo, flapMat);
    flapPivot.add(flap);

    // Thin gold edge border along flap
    const edgePts = [
      new THREE.Vector3(-envW / 2, 0, 0.005),
      new THREE.Vector3(0, -envH * 0.62, 0.005),
      new THREE.Vector3(envW / 2, 0, 0.005),
    ];
    const edgeCurve = new THREE.CatmullRomCurve3(edgePts, false, 'catmullrom', 0.01);
    const edgeGeo = new THREE.TubeGeometry(edgeCurve, 24, 0.016, 6, false);
    flapPivot.add(new THREE.Mesh(edgeGeo, this.goldMat));
    group.add(flapPivot);

    // Scalloped crimson wax seal
    const sealGeo = new THREE.CylinderGeometry(0.32, 0.34, 0.08, 28);
    const seal = new THREE.Mesh(sealGeo, this.waxSealMat);
    seal.rotation.x = Math.PI / 2;
    seal.position.set(0, -0.18, 0.15);
    group.add(seal);

    this.disposables.push(backGeo, frontGeo, liningGeo, cardGeo, cardMat, flapGeo, flapMat, edgeGeo, sealGeo);
    return { group, flapPivot, seal, card };
  }

  private buildShimmerParticles() {
    const count = 90;
    const pos = new Float32Array(count * 3);
    const basePos = new Float32Array(count * 3);
    let seed = 4201;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < count; i++) {
      const x = (rnd() - 0.5) * 4.8;
      const y = (rnd() - 0.5) * 4.2;
      const z = (rnd() - 0.5) * 2.4;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      basePos[i * 3] = x;
      basePos[i * 3 + 1] = y;
      basePos[i * 3 + 2] = z;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xf7d889,
      size: 0.065,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geo, mat);
    this.disposables.push(geo, mat);
    return { points, basePos };
  }

  private paintScreenCached(
    themeId: ThemeId,
    mode: 'hero' | 'typing' | 'scroll' | 'ribbon' | 'dress' | 'rsvp',
    progress: number,
    t: number,
    force = false
  ) {
    // Quantize progress to minimize redundant canvas repaints during smooth scenes
    const pq = Math.round(progress * 40) / 40;
    const tq = Math.floor(t * 4) / 4;
    const key = `${themeId}|${mode}|${pq}|${mode === 'typing' || mode === 'ribbon' ? tq : 0}`;
    if (!force && key === this.lastScreenKey) return;
    this.lastScreenKey = key;
    paintPhoneScreen(this.phoneScreenCanvas, {
      themeId,
      config: this.config,
      assets: this.assets,
      mode,
      progress: pq,
      time: t,
    });
    this.phoneScreenTex.needsUpdate = true;
  }

  public renderAt(t: number, timeline: Timeline) {
    const active = getActiveScene(timeline, t);
    const { p, raw } = sceneLocal(active, t);
    const aspect = this.camera.aspect;
    const isWide = aspect > 1;
    const baseDist = isWide ? 6.4 : 7.6;

    // Reset visibility
    this.phoneRig.visible = false;
    this.introArcGroup.visible = false;
    this.floatingPropsGroup.visible = false;
    this.conveyorGroup.visible = false;
    this.mapGroup.visible = false;
    this.envelopeGroup.visible = false;
    this.shimmerParticles.visible = false;
    this.outroHalo.visible = false;

    // Soft camera default
    this.camera.position.set(0, 0.08, baseDist);
    this.camera.lookAt(0, 0, 0);

    // Animate drifting shimmer particles deterministically
    const sAttr = this.shimmerParticles.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < sAttr.count; i++) {
      const bx = this.shimmerBasePos[i * 3];
      const by = this.shimmerBasePos[i * 3 + 1];
      const bz = this.shimmerBasePos[i * 3 + 2];
      sAttr.setXYZ(
        i,
        bx + Math.sin(t * 0.8 + i) * 0.14,
        by + Math.cos(t * 0.65 + i * 1.3) * 0.18 + Math.sin(p * Math.PI) * 0.15,
        bz
      );
    }
    sAttr.needsUpdate = true;

    switch (active.id) {
      case 'intro': {
        this.introArcGroup.visible = true;
        this.phoneRig.visible = true;
        this.shimmerParticles.visible = true;

        const enter = easeOutExpo(clamp(p * 1.35));
        this.introArcGroup.rotation.z = lerp(-0.55, 0.25, easeInOutCubic(p));
        this.introArcGroup.rotation.y = lerp(-0.85, 0.45, easeInOutCubic(p));
        const arcScale = lerp(0.65, 1.08, enter) * (1 - clamp((p - 0.72) / 0.28) * 0.12);
        this.introArcGroup.scale.setScalar(arcScale);

        const phoneIn = easeOutBack(clamp((p - 0.18) / 0.55), 1.3);
        this.phoneRig.position.set(isWide ? 1.55 : 0, lerp(-1.25, isWide ? 0 : -0.45, phoneIn), lerp(-1.8, 0.1, phoneIn));
        this.phoneRig.scale.setScalar(lerp(0.5, isWide ? 0.92 : 0.82, phoneIn));
        this.phonePivot.rotation.set(
          lerp(0.35, -0.06, enter),
          lerp(-Math.PI * 0.65, -0.22 + Math.sin(t * 0.9) * 0.08, enter),
          lerp(0.18, 0.02, enter)
        );
        this.paintScreenCached(this.config.themeId, 'hero', 1, t);
        break;
      }

      case 'floatingStyles': {
        this.phoneRig.visible = true;
        this.floatingPropsGroup.visible = true;
        this.shimmerParticles.visible = true;

        const scaleIn = dampedSpring(raw, 8, 5);
        this.phoneRig.position.set(isWide ? 0 : 0, isWide ? -0.15 : -0.35, 0.15);
        this.phoneRig.scale.setScalar(lerp(0.7, isWide ? 0.88 : 0.82, scaleIn));
        this.phonePivot.rotation.set(
          -0.04 + Math.sin(t * 0.7) * 0.04,
          Math.sin(t * 0.55) * 0.18,
          Math.cos(t * 0.5) * 0.03
        );

        // Orbit & animate individual props
        const spread = easeOutBack(clamp(p * 2.2), 1.2);
        const sMul = isWide ? 1.28 : 0.96;
        this.floatingPropsGroup.scale.setScalar(spread * sMul);
        this.floatingPropsGroup.rotation.y = Math.sin(p * Math.PI * 0.8) * 0.16;

        const seal = this.floatingPropsGroup.getObjectByName('propSeal');
        if (seal) {
          seal.position.y = 1.05 + Math.sin(t * 1.4) * 0.14;
          seal.rotation.z = t * 0.5;
        }
        const doors = this.floatingPropsGroup.getObjectByName('propDoors');
        if (doors) {
          doors.position.y = 0.85 + Math.cos(t * 1.2) * 0.12;
          const doorOpen = easeInOutCubic(clamp((p - 0.18) * 1.8));
          this.templeDoorLeft.rotation.y = -doorOpen * 1.25;
          this.templeDoorRight.rotation.y = doorOpen * 1.25;
        }
        const lantern = this.floatingPropsGroup.getObjectByName('propLantern');
        if (lantern) {
          lantern.position.y = -0.75 + Math.sin(t * 1.6 + 1.1) * 0.14;
          lantern.rotation.y = t * 0.65;
        }
        const garland = this.floatingPropsGroup.getObjectByName('propGarland');
        if (garland) {
          garland.position.y = -0.92 + Math.cos(t * 1.3 + 0.5) * 0.12;
          garland.rotation.z = -t * 0.35;
        }
        const pol = this.floatingPropsGroup.getObjectByName('propPolaroid');
        if (pol) {
          pol.position.y = 1.95 + Math.sin(t * 1.1 + 2.0) * 0.12;
          pol.rotation.z = Math.sin(t * 0.8) * 0.14;
        }

        this.paintScreenCached(this.config.themeId, 'typing', p, t);
        break;
      }

      case 'themeFlip': {
        this.phoneRig.visible = true;
        this.shimmerParticles.visible = true;

        const seg = getThemeFlipSegment(timeline.presetId, p);
        const flipAngle = easeInOutCubic(clamp(seg.localP * 3.4));
        const spinOffset = (seg.index + flipAngle) * Math.PI * 2;

        // Whip-pan camera punch on each swap
        const punch = Math.sin(clamp(seg.localP * 3.4) * Math.PI);
        this.camera.position.z = baseDist + punch * 0.85;
        this.camera.position.x = Math.sin(seg.index * 1.7) * punch * 0.25;

        this.phoneRig.position.set(isWide ? 1.15 : 0, isWide ? -0.1 : -0.35, 0.2);
        this.phoneRig.scale.setScalar(isWide ? 0.94 : 0.88);
        this.phonePivot.rotation.set(
          -0.05 + punch * 0.08,
          spinOffset + Math.sin(t * 1.1) * 0.14,
          punch * 0.06
        );

        const themeColor = new THREE.Color(THEMES[seg.themeId].accent);
        this.goldMat.color.lerp(themeColor, 0.15);
        this.paintScreenCached(seg.themeId, 'hero', 1, t);
        break;
      }

      case 'conveyorTrack': {
        this.conveyorGroup.visible = true;
        this.goldMat.color.setHex(0xdcb35a);
        const scale = isWide ? 0.92 : 0.72;
        this.conveyorGroup.scale.setScalar(scale);
        this.conveyorGroup.position.set(0, isWide ? -0.2 : -0.35, 0);
        this.conveyorGroup.rotation.y = lerp(-0.62, -0.44, easeInOutCubic(p));

        this.conveyorCards.forEach((card, i) => {
          const offset = (p * 1.45 + i * 0.34) % 1.25;
          const x = lerp(-3.0, 2.35, offset);
          card.position.x = x;
          card.position.y = -0.18 + Math.sin(offset * Math.PI * 6) * 0.025;
          card.visible = x < 2.25;
        });

        // Pulse scanner arches as cards pass through
        const archXs = [-1.55, 0.0, 1.55];
        this.scannerRings.forEach((mat, idx) => {
          const hit = Math.max(
            0,
            1 - Math.abs(this.conveyorCards[0].position.x - archXs[idx]) * 1.6
          );
          mat.emissiveIntensity = 0.35 + hit * 2.2;
        });

        // Sealed envelope pops out at exit
        const exitPop = easeOutBack(clamp((p - 0.72) / 0.24), 1.6);
        this.conveyorEnvelope.scale.setScalar(lerp(0.01, 1.15, exitPop));
        this.conveyorEnvelope.position.y = -0.15 + exitPop * 0.38;
        this.conveyorEnvelope.rotation.y = Math.sin(t * 2) * 0.14;
        break;
      }

      case 'venueMap': {
        this.mapGroup.visible = true;
        const scale = isWide ? 0.96 : 0.76;
        this.mapGroup.scale.setScalar(scale);
        this.mapGroup.position.set(0, isWide ? -0.25 : -0.22, 0);
        this.mapGroup.rotation.y = lerp(-0.68, -0.36, easeInOutCubic(p));
        this.mapGroup.rotation.x = lerp(0.62, 0.5, easeInOutCubic(p));

        // Car glides smoothly along route
        const carT = easeInOutCubic(clamp((p - 0.12) / 0.72));
        const pos = this.mapCurve.getPointAt(carT);
        const tan = this.mapCurve.getTangentAt(carT);
        this.mapCar.position.copy(pos);
        this.mapCar.lookAt(pos.clone().add(tan));

        // Route glow pulse
        (this.mapRouteMesh.material as THREE.MeshStandardMaterial).emissiveIntensity =
          0.55 + Math.sin(t * 5) * 0.28 + carT * 0.5;

        // Mandap pin bounces cleanly
        const pinPulse = 1 + Math.sin(t * 5.2) * 0.1;
        this.mapPin.scale.setScalar(pinPulse * easeOutBack(clamp(p * 3.0), 1.5));
        break;
      }

      case 'envelopeUnbox': {
        this.shimmerParticles.visible = true;
        const isExtended = timeline.presetId === '2m';
        const showPhoneTour = isExtended && p >= 0.44;

        if (!showPhoneTour) {
          this.envelopeGroup.visible = true;
          const subP = isExtended ? clamp(p / 0.44) : p;
          const envScale = isWide ? 1.1 : 0.88;
          this.envelopeGroup.scale.setScalar(envScale * easeOutBack(clamp(subP * 2.8), 1.15));
          this.envelopeGroup.position.set(0, lerp(-0.4, -0.32, subP), 0);
          this.envelopeGroup.rotation.set(
            lerp(0.24, -0.06, easeInOutCubic(subP)),
            Math.sin(t * 0.8) * 0.12,
            0
          );

          // Wax seal pops up with spin
          const sealLift = easeOutExpo(clamp((subP - 0.12) / 0.28));
          this.envelopeSeal.position.set(0, -0.18 + sealLift * 0.85, 0.15 + sealLift * 0.9);
          this.envelopeSeal.rotation.y = sealLift * Math.PI * 1.6;
          this.envelopeSeal.scale.setScalar(lerp(1, 0.01, clamp((subP - 0.34) / 0.12)));

          // Hinged top flap opens 0 -> ~165 deg
          const flapOpen = easeInOutCubic(clamp((subP - 0.26) / 0.3));
          this.envelopeFlapPivot.rotation.x = -flapOpen * (Math.PI * 0.92);

          // Inner invite card rises smoothly out
          const cardRise = easeOutBack(clamp((subP - 0.44) / 0.38), 1.15);
          this.envelopeCard.position.y = lerp(-0.05, 1.38, cardRise);
          this.envelopeCard.position.z = lerp(0.01, 0.22, cardRise);
          this.envelopeCard.scale.setScalar(lerp(0.84, 1.04, cardRise));
        } else {
          // Extended 2m walkthrough: Save-the-Date ribbon -> timeline scroll -> dress code -> RSVP
          this.phoneRig.visible = true;
          const tourP = clamp((p - 0.44) / 0.56);
          this.phoneRig.position.set(isWide ? 1.1 : 0, isWide ? -0.1 : -0.32, 0.15);
          this.phoneRig.scale.setScalar(isWide ? 0.92 : 0.86);
          this.phonePivot.rotation.set(-0.05, Math.sin(t * 0.7) * 0.14, 0);

          if (tourP < 0.28) {
            this.paintScreenCached(this.config.themeId, 'ribbon', clamp(tourP / 0.28), t);
          } else if (tourP < 0.58) {
            this.paintScreenCached(this.config.themeId, 'scroll', clamp((tourP - 0.28) / 0.3), t);
          } else if (tourP < 0.8) {
            this.paintScreenCached(this.config.themeId, 'dress', clamp((tourP - 0.58) / 0.22), t);
          } else {
            this.paintScreenCached(this.config.themeId, 'rsvp', clamp((tourP - 0.8) / 0.2), t);
          }
        }
        break;
      }

      case 'bentoGrid': {
        this.phoneRig.visible = true;
        this.shimmerParticles.visible = true;
        this.phoneRig.position.set(isWide ? -2.2 : 0, isWide ? 0 : 0.0, -1.65);
        this.phoneRig.scale.setScalar(isWide ? 0.72 : 0.62);
        this.phonePivot.rotation.set(0.08, -0.32 + Math.sin(t * 0.6) * 0.12, 0.06);
        this.paintScreenCached(this.config.themeId, 'hero', 1, t);
        break;
      }

      case 'outro': {
        this.phoneRig.visible = true;
        this.outroHalo.visible = true;
        this.shimmerParticles.visible = true;

        const enter = easeOutExpo(clamp(p * 1.6));
        this.phoneRig.position.set(
          isWide ? 2.15 : 0,
          isWide ? -0.1 : 1.02,
          lerp(-1.2, -0.35, enter)
        );
        this.phoneRig.scale.setScalar(isWide ? 0.8 : 0.56);
        this.phonePivot.rotation.set(-0.04, -0.26 + Math.sin(t * 0.7) * 0.08, 0.02);

        this.outroHalo.position.copy(this.phoneRig.position);
        this.outroHalo.rotation.set(0.45, t * 0.45, 0.25);
        this.outroHalo.scale.setScalar(isWide ? 0.82 : 0.62);
        this.paintScreenCached(this.config.themeId, 'hero', 1, t);
        break;
      }
    }

    this.renderer.render(this.scene, this.camera);
  }

  public dispose() {
    for (const item of this.disposables) {
      try {
        item.dispose();
      } catch {
        // ignore double dispose
      }
    }
    this.disposables = [];
    this.envRT.dispose();
    this.pmrem.dispose();
    this.renderer.dispose();
  }
}
