import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useReducedMotion } from "framer-motion";
import type { StageConfigurationLike } from "@bandhan/shared";
import StagePreview from "@/components/stage/StagePreview";
import { cn } from "@/utils/cn";

type View = "front" | "angle" | "detail";

interface StageScene3DProps {
  config: Partial<StageConfigurationLike>;
  className?: string;
}

export interface StageScene3DHandle {
  /** Saves the current camera view as a branded PNG. Returns false if 3D failed. */
  download: () => boolean;
}

const C = {
  room: 0x0b120e,
  floor: 0x22362a,
  forest: 0x17251d,
  forestMid: 0x24362b,
  forestSoft: 0x33493b,
  ivory: 0xf7f3ea,
  cream: 0xefe8da,
  champagne: 0xd6c19a,
  gold: 0xb08a45,
  goldLight: 0xd9b978,
  blush: 0xa86f76,
  blushDeep: 0x6e4148,
  maroon: 0x3c1a22,
  wood: 0x5d4833,
  green: 0x42543b,
  glow: 0xf3e3b8,
} as const;

const FLOWER_PALETTES: Record<string, number[]> = {
  roses: [0xc98f8f, 0xf7f3ea, 0xb76e79, 0xe3c3c1],
  marigold: [0xe19738, 0xefb462, 0xb85c1e, 0xf7d79a],
  mixed: [0xc98f8f, 0xe19738, 0xf7f3ea, 0xd6c19a],
  premium: [0xd6c19a, 0xf7f3ea, 0xb08a45, 0xe6d3aa],
};

const LAYOUTS = [
  { key: "traditional", width: 1.02 },
  { key: "royal", width: 1.1 },
  { key: "floral", width: 1.0 },
  { key: "modern", width: 0.94 },
  { key: "custom", width: 1.0 },
] as const;

function gradientTexture(inner: string, outer: string, size = 512) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(
      size * 0.5,
      size * 0.44,
      size * 0.03,
      size * 0.5,
      size * 0.5,
      size * 0.72
    );
    gradient.addColorStop(0, inner);
    gradient.addColorStop(0.52, outer);
    gradient.addColorStop(1, outer);
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function drapeGeometry(width: number, height: number, folds = 6) {
  const geometry = new THREE.PlaneGeometry(width, height, 18, 1);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i);
    position.setZ(i, Math.sin((x / width) * Math.PI * folds) * 0.06);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function tube(points: Array<[number, number, number]>, radius = 0.035) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  return new THREE.TubeGeometry(curve, 32, radius, 8, false);
}

function flowerPositions() {
  const positions: Array<[number, number, number, number]> = [];
  const arcCount = 74;
  for (let i = 0; i < arcCount; i += 1) {
    const t = i / (arcCount - 1);
    const angle = Math.PI * t;
    const x = Math.cos(angle) * 2.55;
    const y = Math.sin(angle) * 2.55 * 0.93;
    positions.push([x, y, -0.02 + Math.sin(i * 7.7) * 0.07, 0.09 + (i % 4) * 0.006]);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 22; i += 1) {
      positions.push([
        side * (2.48 + Math.sin(i * 5.3) * 0.16),
        -0.52 + (i / 22) * 1.18,
        0.02 + Math.cos(i * 4.1) * 0.1,
        0.08 + (i % 3) * 0.007,
      ]);
    }
  }
  for (let i = 0; i < 30; i += 1) {
    const t = i / 29;
    positions.push([
      -2.55 + t * 5.1,
      2.32 + Math.sin(t * Math.PI) * 0.16,
      -0.01 + Math.cos(i * 3.7) * 0.08,
      0.075 + (i % 3) * 0.005,
    ]);
  }
  return positions;
}

/**
 * A stylised 3D stage in the brand palette, built from primitives. It is not a
 * photoreal render: it is a living sketch, deliberately between a model and an
 * illustration. Choices animate into the scene; drag to orbit, use the view
 * presets to step back. Falls back to the 2D plan if WebGL is unavailable.
 */
const StageScene3D = forwardRef<StageScene3DHandle, StageScene3DProps>(function StageScene3D(
  { config, className },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const downloadRef = useRef<(() => boolean) | null>(null);
  const apiRef = useRef<{
    update: (value: Partial<StageConfigurationLike>) => void;
    setView: (view: View) => void;
  } | null>(null);
  const configRef = useRef(config);
  const reduced = useReducedMotion() ?? false;
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<View>("angle");

  useImperativeHandle(
    ref,
    () => ({
      download: () => downloadRef.current?.() ?? false,
    }),
    []
  );

  useEffect(() => {
    configRef.current = config;
    apiRef.current?.update(config);
  }, [config]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
        preserveDrawingBuffer: true,
      });
    } catch {
      setFailed(true);
      return;
    }

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.4 : 2)
    );
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    renderer.domElement.setAttribute("aria-hidden", "true");
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(C.room);
    scene.fog = new THREE.FogExp2(C.room, 0.03);

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
    camera.position.set(5.8, 5.0, 12.8);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.85, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.minPolarAngle = 0.58;
    controls.maxPolarAngle = 1.36;
    controls.autoRotate = !reduced;
    controls.autoRotateSpeed = 0.32;

    let cameraGoal: THREE.Vector3 | null = null;
    let targetGoal: THREE.Vector3 | null = null;
    let resumeTimer: number | undefined;
    const stopAutoRotate = () => {
      controls.autoRotate = false;
      cameraGoal = null;
      targetGoal = null;
      if (resumeTimer) window.clearTimeout(resumeTimer);
    };
    const onStart = () => stopAutoRotate();
    const onEnd = () => {
      if (resumeTimer) window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        if (!reduced && !cameraGoal) controls.autoRotate = true;
      }, 4500);
    };
    controls.addEventListener("start", onStart);
    controls.addEventListener("end", onEnd);

    const presets: Record<View, { position: THREE.Vector3; target: THREE.Vector3 }> = {
      front: { position: new THREE.Vector3(0, 4.8, 14.0), target: new THREE.Vector3(0, 1.8, 0) },
      angle: { position: new THREE.Vector3(6.4, 5.2, 12.8), target: new THREE.Vector3(0, 1.8, 0) },
      detail: { position: new THREE.Vector3(3.0, 3.6, 7.2), target: new THREE.Vector3(0, 1.8, 0) },
    };

    const setView = (next: View) => {
      const preset = presets[next];
      cameraGoal = preset.position.clone();
      targetGoal = preset.target.clone();
      controls.autoRotate = false;
      if (resumeTimer) window.clearTimeout(resumeTimer);
    };

    /* ---------------------------------------------------------------------
     * Materials + setting
     * ------------------------------------------------------------------- */
    const materials = {
      forest: new THREE.MeshStandardMaterial({ color: C.forest, roughness: 0.45, metalness: 0.28 }),
      forestMid: new THREE.MeshStandardMaterial({ color: C.forestMid, roughness: 0.52, metalness: 0.2 }),
      forestSoft: new THREE.MeshStandardMaterial({ color: C.forestSoft, roughness: 0.62, metalness: 0.16 }),
      forestDeep: new THREE.MeshStandardMaterial({ color: 0x0f1a14, roughness: 0.6, metalness: 0.12 }),
      wood: new THREE.MeshStandardMaterial({ color: C.wood, roughness: 0.78 }),
      gold: new THREE.MeshStandardMaterial({ color: C.gold, roughness: 0.24, metalness: 0.92 }),
      champagne: new THREE.MeshStandardMaterial({ color: C.champagne, roughness: 0.38, metalness: 0.55 }),
      ivory: new THREE.MeshStandardMaterial({ color: C.ivory, roughness: 0.88 }),
      cream: new THREE.MeshStandardMaterial({ color: C.cream, roughness: 0.94 }),
      blush: new THREE.MeshStandardMaterial({ color: C.blush, roughness: 0.92 }),
      blushDeep: new THREE.MeshStandardMaterial({ color: C.blushDeep, roughness: 0.92 }),
      maroon: new THREE.MeshStandardMaterial({ color: C.maroon, roughness: 0.82 }),
      carpet: new THREE.MeshStandardMaterial({ color: 0x5c232d, roughness: 0.96 }),
      velvet: new THREE.MeshStandardMaterial({ color: 0xf1e7d6, roughness: 1 }),
      leaf: new THREE.MeshStandardMaterial({ color: C.green, roughness: 0.9 }),
      light: new THREE.MeshBasicMaterial({ color: C.glow }),
    };

    const background = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 18),
      new THREE.MeshBasicMaterial({ map: gradientTexture("#34493a", "#080d0a") })
    );
    background.position.set(0, 6, -11);
    scene.add(background);

    const floor = new Reflector(new THREE.PlaneGeometry(28, 28), {
      clipBias: 0.003,
      textureWidth: 512,
      textureHeight: 512,
      color: C.floor,
    });
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    scene.add(floor);

    const floorHaze = new THREE.Mesh(
      new THREE.PlaneGeometry(28, 28),
      new THREE.MeshBasicMaterial({ color: C.room, transparent: true, opacity: 0.2, depthWrite: false })
    );
    floorHaze.rotation.x = -Math.PI / 2;
    floorHaze.position.y = 0.004;
    scene.add(floorHaze);

    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 9),
      new THREE.MeshBasicMaterial({
        map: gradientTexture("rgba(214,193,154,0.34)", "rgba(214,193,154,0)"),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.55,
      })
    );
    glow.position.set(0, 3.1, -5.8);
    scene.add(glow);

    const aisle = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.008, 7.6), materials.carpet);
    aisle.position.set(0, 0.006, 4.7);
    aisle.receiveShadow = true;
    scene.add(aisle);
    for (const [w, d, x, z] of [
      [6.5, 0.045, 0, 0.95],
      [6.5, 0.045, 0, 8.45],
      [0.045, 7.6, -3.23, 4.7],
      [0.045, 7.6, 3.23, 4.7],
    ] as const) {
      const edge = new THREE.Mesh(new THREE.BoxGeometry(w, 0.012, d), materials.gold);
      edge.position.set(x, 0.012, z);
      scene.add(edge);
    }

    const inlayMaterial = materials.gold;
    for (const [w, d, x, z] of [
      [9.4, 0.035, 0, 4.8],
      [9.4, 0.035, 0, 2.85],
      [0.035, 1.98, -4.7, 3.825],
      [0.035, 1.98, 4.7, 3.825],
    ] as const) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(w, 0.012, d), inlayMaterial);
      line.position.set(x, 0.014, z);
      scene.add(line);
    }

    const wall = new THREE.Group();
    const drapeHeight = 6.4;
    for (let i = 0; i < 13; i += 1) {
      const panel = new THREE.Mesh(
        drapeGeometry(0.98, drapeHeight, 5),
        i % 2 === 0 ? materials.ivory : materials.cream
      );
      panel.position.set(-6 + i, drapeHeight / 2 + 0.05, -4.85);
      panel.castShadow = false;
      panel.receiveShadow = true;
      wall.add(panel);
    }
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.08, 0.12), materials.gold);
    topRail.position.set(0, 6.35, -4.75);
    wall.add(topRail);
    scene.add(wall);

    const valance = new THREE.Mesh(
      tube([[-6, 6.15, -4.7], [-3, 5.78, -4.7], [0, 5.62, -4.7], [3, 5.78, -4.7], [6, 6.15, -4.7]], 0.05),
      materials.gold
    );
    scene.add(valance);

    for (const side of [-1, 1]) {
      for (const z of [-1.6, 2.2]) {
        const panel = new THREE.Mesh(drapeGeometry(3.4, 6.1, 7), side === -1 ? materials.ivory : materials.cream);
        panel.position.set(side * 5.9, 3.05, z);
        panel.rotation.y = side * Math.PI * 0.5;
        panel.receiveShadow = true;
        scene.add(panel);
      }
    }

    const archGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 5.4),
      new THREE.MeshBasicMaterial({
        map: gradientTexture("rgba(214,193,154,0.26)", "rgba(214,193,154,0)"),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.5,
      })
    );
    archGlow.position.set(0, 2.5, -3.05);
    scene.add(archGlow);

    for (let i = 0; i < 4; i += 1) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(12, 0.05, 0.1), materials.gold);
      beam.position.set(0, 6.55, -3.4 + i * 1.65);
      beam.material = i === 1 ? materials.champagne : materials.forestSoft;
      scene.add(beam);
    }

    /* ---------------------------------------------------------------------
     * Lights
     * ------------------------------------------------------------------- */
    scene.add(new THREE.HemisphereLight(0xd6c19a, 0x0f1a14, 1.15));
    scene.add(new THREE.AmbientLight(0x2f4336, 1.25));

    const key = new THREE.SpotLight(0xffd7a1, 82, 32, Math.PI / 4.2, 0.62, 1.3);
    key.position.set(4.4, 7.2, 5.1);
    key.target.position.set(0, 1.45, 0);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0008;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 22;
    scene.add(key, key.target);

    const fill = new THREE.PointLight(0xd6c19a, 34, 28, 1.5);
    fill.position.set(-4.5, 3.6, 3.5);
    scene.add(fill);

    const frontFill = new THREE.PointLight(0xffd9a0, 34, 16, 1.6);
    frontFill.position.set(0, 3.2, 5.4);
    scene.add(frontFill);

    const rim = new THREE.DirectionalLight(0xd6c19a, 1.2);
    rim.position.set(-1, 5, -6);
    scene.add(rim);

    /* ---------------------------------------------------------------------
     * Stage platform + layout details
     * ------------------------------------------------------------------- */
    const platform = new THREE.Group();
    platform.userData.targetWidth = 1;
    scene.add(platform);

    const base = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.4, 2.7), materials.forest);
    base.position.set(0, 0.2, 0.2);
    base.castShadow = true;
    base.receiveShadow = true;
    platform.add(base);

    const carpet = new THREE.Mesh(new THREE.BoxGeometry(6.18, 0.012, 2.38), materials.carpet);
    carpet.position.set(0, 0.414, 0.2);
    carpet.receiveShadow = true;
    platform.add(carpet);

    // Gold edge frame, not a solid slab: the stage top stays a deep carpet.
    for (const [w, d, x, z] of [
      [6.82, 0.07, 0, 1.51],
      [6.82, 0.07, 0, -1.11],
      [0.07, 2.66, -3.39, 0.2],
      [0.07, 2.66, 3.39, 0.2],
    ] as const) {
      const trim = new THREE.Mesh(new THREE.BoxGeometry(w, 0.055, d), materials.gold);
      trim.position.set(x, 0.433, z);
      trim.castShadow = true;
      platform.add(trim);
    }

    const skirt = new THREE.Mesh(drapeGeometry(6.35, 0.4, 22), materials.cream);
    skirt.position.set(0, 0.2, 1.565);
    platform.add(skirt);

    const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(6.78, 0.035, 0.04), materials.gold);
    frontTrim.position.set(0, 0.4, 1.58);
    platform.add(frontTrim);

    const lowerTrim = new THREE.Mesh(new THREE.BoxGeometry(6.78, 0.025, 0.04), materials.gold);
    lowerTrim.position.set(0, 0.015, 1.58);
    platform.add(lowerTrim);

    for (let i = 0; i < 3; i += 1) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(3.7 + i * 0.62, 0.19 - i * 0.05, 0.34), materials.forestMid);
      step.position.set(0, 0.095 - i * 0.025, 1.72 + i * 0.34);
      step.castShadow = true;
      step.receiveShadow = true;
      platform.add(step);
    }

    const runner = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.012, 4.1), materials.carpet);
    runner.position.set(0, 0.012, 4.0);
    platform.add(runner);
    const runnerEdgeL = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.016, 4.1), materials.gold);
    runnerEdgeL.position.set(-0.79, 0.017, 4.0);
    const runnerEdgeR = runnerEdgeL.clone();
    runnerEdgeR.position.x = 0.79;
    platform.add(runnerEdgeL, runnerEdgeR);

    const layoutDetails: Record<string, THREE.Group> = {};
    const detailGroup = (key: string) => {
      const group = new THREE.Group();
      group.userData.target = 0;
      group.scale.setScalar(0.001);
      group.visible = false;
      platform.add(group);
      layoutDetails[key] = group;
      return group;
    };

    const royal = detailGroup("royal");
    for (const y of [0.34, 0.25]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.045, 0.05), materials.gold);
      strip.position.set(0, y, 1.557);
      royal.add(strip);
    }
    const royalMark = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.04), materials.champagne);
    royalMark.rotation.z = Math.PI / 4;
    royalMark.position.set(0, 0.26, 1.58);
    royal.add(royalMark);

    const floralEdge = detailGroup("floral");
    for (let i = 0; i < 16; i += 1) {
      const bloom = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.11 + (i % 3) * 0.018, 1),
        i % 2 === 0 ? materials.blush : materials.ivory
      );
      bloom.position.set(-2.85 + i * 0.38, 0.46, 1.5 + Math.sin(i * 2.2) * 0.08);
      floralEdge.add(bloom);
    }

    const modern = detailGroup("modern");
    const modernPanel = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.27, 0.05), materials.cream);
    modernPanel.position.set(0, 0.22, 1.56);
    modern.add(modernPanel);
    for (const x of [-0.86, 0.86]) {
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.28, 0.06), materials.gold);
      edge.position.set(x, 0.22, 1.56);
      modern.add(edge);
    }

    const customLayout = detailGroup("custom");
    const customFrame = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.25, 0.035), materials.champagne);
    customFrame.position.set(0, 0.22, 1.58);
    customLayout.add(customFrame);
    const customVoid = new THREE.Mesh(new THREE.BoxGeometry(5.35, 0.15, 0.04), materials.forest);
    customVoid.position.set(0, 0.22, 1.585);
    customLayout.add(customVoid);

    /* ---------------------------------------------------------------------
     * Backdrops
     * ------------------------------------------------------------------- */
    const backdropRoot = new THREE.Group();
    backdropRoot.position.set(0, 0, -2.85);
    scene.add(backdropRoot);

    const backdropVariants: Record<string, THREE.Group> = {};
    const backdropGroup = (key: string) => {
      const group = new THREE.Group();
      group.userData.target = 0;
      group.scale.setScalar(0.001);
      group.visible = false;
      backdropRoot.add(group);
      backdropVariants[key] = group;
      return group;
    };

    const panelFrame = (group: THREE.Group, width = 5.7, height = 3.35) => {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.12), materials.forestDeep);
      panel.position.y = 2.1;
      panel.castShadow = true;
      panel.receiveShadow = true;
      group.add(panel);
      const frame = [
        [width + 0.12, 0.06, 0, height / 2, 0],
        [width + 0.12, 0.06, 0, -height / 2, 0],
        [0.06, height, -width / 2, 0, 0],
        [0.06, height, width / 2, 0, 0],
      ] as const;
      for (const [w, h, x, y] of frame) {
        const edge = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), materials.gold);
        edge.position.set(x, 2.1 + y, 0.07);
        group.add(edge);
      }
      return panel;
    };

    const floralBackdrop = backdropGroup("floral");
    const floralPanel = panelFrame(floralBackdrop);
    floralPanel.material = materials.blushDeep;
    for (let i = 0; i < 24; i += 1) {
      const bloom = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.1 + (i % 3) * 0.02, 1),
        i % 3 === 0 ? materials.ivory : i % 3 === 1 ? materials.blush : materials.champagne
      );
      bloom.position.set(-2.6 + (i % 12) * 0.47, 3.5 + Math.floor(i / 12) * 0.12, 0.08);
      floralBackdrop.add(bloom);
    }

    const fabricBackdrop = backdropGroup("fabric");
    const fabricPanel = panelFrame(fabricBackdrop);
    fabricPanel.material = materials.cream;
    for (let i = 0; i < 7; i += 1) {
      const panel = new THREE.Mesh(drapeGeometry(0.68, 3.0, 4), i % 2 ? materials.ivory : materials.champagne);
      panel.position.set(-2.25 + i * 0.75, 2.05, 0.12);
      fabricBackdrop.add(panel);
    }
    const swag = new THREE.Mesh(tube([[-2.6, 3.55, 0.16], [0, 3.12, 0.2], [2.6, 3.55, 0.16]], 0.035), materials.gold);
    fabricBackdrop.add(swag);

    const ledBackdrop = backdropGroup("led");
    const ledPanel = panelFrame(ledBackdrop);
    ledPanel.material = materials.forestDeep;
    for (const y of [1.1, 2.15, 3.2]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.035, 0.04), materials.light);
      bar.position.set(0, y, 0.13);
      ledBackdrop.add(bar);
    }
    const ledGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 2.4),
      new THREE.MeshBasicMaterial({ color: C.glow, transparent: true, opacity: 0.06, depthWrite: false })
    );
    ledGlow.position.set(0, 2.1, 0.12);
    ledBackdrop.add(ledGlow);

    const woodenBackdrop = backdropGroup("wooden");
    const woodenPanel = panelFrame(woodenBackdrop);
    woodenPanel.material = materials.wood;
    for (let i = 0; i < 12; i += 1) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.38, 3.1, 0.05), i % 2 ? materials.wood : materials.forestSoft);
      slat.position.set(-2.45 + i * 0.445, 2.1, 0.08);
      woodenBackdrop.add(slat);
    }

    const customBackdrop = backdropGroup("custom");
    const customPanel = panelFrame(customBackdrop);
    customPanel.material = materials.forest;
    const diamond = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.04), materials.champagne);
    diamond.rotation.z = Math.PI / 4;
    diamond.position.set(0, 2.1, 0.1);
    customBackdrop.add(diamond);

    /* ---------------------------------------------------------------------
     * Arch + flowers
     * ------------------------------------------------------------------- */
    const arch = new THREE.Group();
    arch.position.set(0, 1.02, -2.35);
    const archRing = new THREE.Mesh(new THREE.TorusGeometry(2.54, 0.055, 8, 72, Math.PI), materials.gold);
    archRing.castShadow = true;
    arch.add(archRing);
    for (const x of [-2.54, 2.54]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.64, 12), materials.gold);
      post.position.set(x, -0.32, 0);
      arch.add(post);
    }
    scene.add(arch);

    const flowerGroup = new THREE.Group();
    flowerGroup.position.set(0, 1.02, -2.33);
    flowerGroup.userData.target = 0;
    flowerGroup.scale.setScalar(0.001);
    flowerGroup.visible = false;
    scene.add(flowerGroup);

    const flowerData = flowerPositions();
    const flowerMesh = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(0.095, 1),
      new THREE.MeshBasicMaterial({ color: 0xd8a7a7, toneMapped: false }),
      flowerData.length
    );
    const dummy = new THREE.Object3D();
    flowerData.forEach(([x, y, z, scale], i) => {
      dummy.position.set(x, y, z);
      dummy.scale.setScalar(scale * 10);
      dummy.rotation.set(i, i * 1.7, i * 0.8);
      dummy.updateMatrix();
      flowerMesh.setMatrixAt(i, dummy.matrix);
    });
    flowerMesh.instanceMatrix.needsUpdate = true;
    flowerMesh.castShadow = true;
    flowerGroup.add(flowerMesh);

    const accentData = flowerData.filter((_, index) => index % 2 === 0);
    const accentMesh = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(0.07, 1),
      new THREE.MeshBasicMaterial({ color: 0xf7f3ea, toneMapped: false }),
      accentData.length
    );
    accentData.forEach(([x, y, z, scale], index) => {
      dummy.position.set(x + 0.06, y + 0.035, z + 0.04);
      dummy.scale.setScalar(scale * 8);
      dummy.rotation.set(index * 0.7, index, index * 0.4);
      dummy.updateMatrix();
      accentMesh.setMatrixAt(index, dummy.matrix);
    });
    accentMesh.instanceMatrix.needsUpdate = true;
    flowerGroup.add(accentMesh);

    const leaves = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(0.075, 1),
      materials.leaf,
      34
    );
    for (let i = 0; i < 34; i += 1) {
      const base = flowerData[(i * 5) % flowerData.length];
      dummy.position.set(base[0] + Math.sin(i) * 0.08, base[1] - 0.12, base[2] - 0.04);
      dummy.scale.set(1, 0.42, 0.8);
      dummy.rotation.set(i, i * 0.7, i * 1.3);
      dummy.updateMatrix();
      leaves.setMatrixAt(i, dummy.matrix);
    }
    leaves.instanceMatrix.needsUpdate = true;
    flowerGroup.add(leaves);

    /* ---------------------------------------------------------------------
     * Furniture
     * ------------------------------------------------------------------- */
    const furnitureGroups: Record<string, THREE.Group> = {};
    const furnitureGroup = (key: string) => {
      const group = new THREE.Group();
      group.position.set(0, 0.42, 0.55);
      group.userData.target = 0;
      group.scale.setScalar(0.001);
      group.visible = false;
      scene.add(group);
      furnitureGroups[key] = group;
      return group;
    };

    const leg = (x: number, z: number, group: THREE.Group, height = 0.22) => {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, height, 8), materials.gold);
      mesh.position.set(x, height / 2, z);
      group.add(mesh);
    };

    const sofa = furnitureGroup("sofa");
    const sofaSeat = new THREE.Mesh(new RoundedBoxGeometry(2.5, 0.34, 0.92, 3, 0.12), materials.velvet);
    sofaSeat.position.set(0, 0.34, 0.05);
    sofaSeat.castShadow = true;
    sofa.add(sofaSeat);
    const sofaBack = new THREE.Mesh(new RoundedBoxGeometry(2.5, 0.82, 0.2, 3, 0.1), materials.velvet);
    sofaBack.position.set(0, 0.82, -0.4);
    sofaBack.castShadow = true;
    sofa.add(sofaBack);
    for (const x of [-1.22, 1.22]) {
      const arm = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.56, 0.9, 3, 0.09), materials.velvet);
      arm.position.set(x, 0.54, 0.05);
      sofa.add(arm);
      leg(x - 0.72, 0.33, sofa);
      leg(x - 0.72, -0.25, sofa);
    }
    for (const x of [-0.45, 0.45]) {
      const cushion = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.42, 0.12, 3, 0.08), materials.champagne);
      cushion.position.set(x, 0.74, -0.25);
      cushion.rotation.z = x * 0.12;
      sofa.add(cushion);
    }

    const chairs = furnitureGroup("chairs");
    for (const x of [-1.1, 1.1]) {
      const chair = new THREE.Group();
      chair.position.x = x;
      const seat = new THREE.Mesh(new RoundedBoxGeometry(0.82, 0.25, 0.78, 3, 0.08), materials.velvet);
      seat.position.y = 0.5;
      seat.castShadow = true;
      chair.add(seat);
      const back = new THREE.Mesh(new RoundedBoxGeometry(0.82, 0.92, 0.16, 3, 0.07), materials.velvet);
      back.position.set(0, 0.95, -0.32);
      chair.add(back);
      for (const lx of [-0.32, 0.32]) for (const lz of [-0.25, 0.25]) leg(lx, lz, chair, 0.42);
      chairs.add(chair);
    }

    const couple = furnitureGroup("couple-seating");
    for (const x of [-0.82, 0.82]) {
      const chair = new THREE.Group();
      chair.position.x = x;
      const seat = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.25, 0.68, 3, 0.08), materials.velvet);
      seat.position.y = 0.5;
      chair.add(seat);
      const back = new THREE.Mesh(new RoundedBoxGeometry(0.68, 1.15, 0.14, 3, 0.07), materials.velvet);
      back.position.set(0, 1.05, -0.28);
      chair.add(back);
      for (const lx of [-0.26, 0.26]) for (const lz of [-0.2, 0.2]) leg(lx, lz, chair, 0.42);
      couple.add(chair);
    }
    const table = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 24), materials.gold);
    table.position.y = 0.56;
    couple.add(table);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 10), materials.gold);
    stem.position.y = 0.28;
    couple.add(stem);

    const customFurniture = furnitureGroup("custom");
    const bench = new THREE.Mesh(new RoundedBoxGeometry(2.2, 0.32, 0.8, 3, 0.12), materials.velvet);
    bench.position.y = 0.5;
    customFurniture.add(bench);
    for (const x of [-0.85, 0.85]) leg(x, 0.22, customFurniture, 0.42);

    /* ---------------------------------------------------------------------
     * Extra decor
     * ------------------------------------------------------------------- */
    const decorGroups: Record<string, THREE.Group> = {};
    const decorGroup = (key: string) => {
      const group = new THREE.Group();
      group.userData.target = 0;
      group.scale.setScalar(0.001);
      group.visible = false;
      scene.add(group);
      decorGroups[key] = group;
      return group;
    };

    const pillars = decorGroup("pillars");
    for (const x of [-3.35, 3.35]) {
      const column = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 4.2, 16), materials.ivory);
      column.position.set(x, 2.1, -1.5);
      column.castShadow = true;
      pillars.add(column);
      for (const y of [0.04, 4.16]) {
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.5), materials.gold);
        cap.position.set(x, y, -1.5);
        pillars.add(cap);
      }
    }

    const entrance = decorGroup("entrance");
    entrance.position.set(-3.25, 0, 1.55);
    for (const x of [-0.7, 0.7]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.1, 10), materials.gold);
      post.position.set(x, 1.05, 0);
      entrance.add(post);
    }
    const entranceArch = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.035, 8, 32, Math.PI), materials.gold);
    entranceArch.position.y = 2.1;
    entrance.add(entranceArch);
    const entranceDrape = new THREE.Mesh(drapeGeometry(1.3, 2.0, 4), materials.ivory);
    entranceDrape.position.set(0, 1.0, -0.02);
    entrance.add(entranceDrape);

    const welcome = decorGroup("welcome-board");
    welcome.position.set(3.25, 0, 1.2);
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.06), materials.ivory);
    board.position.y = 1.35;
    welcome.add(board);
    const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.25, 0.04), materials.gold);
    boardFrame.position.set(0, 1.35, -0.02);
    welcome.add(boardFrame);
    for (const x of [-0.35, 0.35]) {
      const easel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.0, 8), materials.gold);
      easel.position.set(x, 0.55, 0.03);
      easel.rotation.z = x * 0.12;
      welcome.add(easel);
    }

    const props = decorGroup("props");
    for (const x of [-2.25, 2.25]) {
      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 1.0, 18), materials.ivory);
      pedestal.position.set(x, 0.5, 0.95);
      props.add(pedestal);
      const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.23, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), materials.champagne);
      bowl.rotation.x = Math.PI;
      bowl.position.set(x, 1.05, 0.95);
      props.add(bowl);
      for (let i = 0; i < 6; i += 1) {
        const bloom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.08, 1), i % 2 ? materials.blush : materials.ivory);
        bloom.position.set(x + Math.cos(i) * 0.14, 1.15 + (i % 3) * 0.07, 0.95 + Math.sin(i) * 0.14);
        props.add(bloom);
      }
    }

    const customDecor = decorGroup("custom");
    customDecor.position.set(2.65, 0, 1.0);
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 1.0, 18), materials.forestSoft);
    plinth.position.y = 0.5;
    customDecor.add(plinth);
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.3, 0.055, 72, 10), materials.gold);
    knot.position.y = 1.35;
    customDecor.add(knot);

    /* ---------------------------------------------------------------------
     * Lighting options
     * ------------------------------------------------------------------- */
    const lightGroups: Record<string, THREE.Group> = {};
    const lightGroup = (key: string) => {
      const group = new THREE.Group();
      group.userData.target = 0;
      group.userData.lights = [] as THREE.Light[];
      group.scale.setScalar(0.001);
      group.visible = false;
      scene.add(group);
      lightGroups[key] = group;
      return group;
    };

    const warmGroup = lightGroup("warm");
    const warmLight = new THREE.PointLight(0xffbd7a, 24, 18, 1.6);
    warmLight.position.set(0, 2.6, 1.8);
    warmGroup.add(warmLight);
    (warmGroup.userData.lights as THREE.Light[]).push(warmLight);

    const fairyGroup = lightGroup("fairy-lights");
    const fairyPositions: number[] = [];
    for (let i = 0; i < 90; i += 1) {
      const t = i / 89;
      const x = -3.3 + t * 6.6;
      const y = 3.4 + Math.sin(t * Math.PI) * 1.4;
      fairyPositions.push(x, y, -1.4 + Math.cos(i * 2.7) * 0.7);
    }
    const fairyGeometry = new THREE.BufferGeometry();
    fairyGeometry.setAttribute("position", new THREE.Float32BufferAttribute(fairyPositions, 3));
    const fairyPoints = new THREE.Points(
      fairyGeometry,
      new THREE.PointsMaterial({ color: C.glow, size: 0.055, transparent: true, opacity: 0.92, depthWrite: false })
    );
    fairyGroup.add(fairyPoints);
    const fairyLight = new THREE.PointLight(0xffe4b0, 10, 14, 1.8);
    fairyLight.position.set(0, 4.0, 1);
    fairyGroup.add(fairyLight);
    (fairyGroup.userData.lights as THREE.Light[]).push(fairyLight);

    const chandelierGroup = lightGroup("chandeliers");
    for (const x of [-1.8, 1.8]) {
      const chandelier = new THREE.Group();
      chandelier.position.set(x, 4.15, -0.65);
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.4, 6), materials.gold);
      chain.position.y = 0.7;
      chandelier.add(chain);
      for (const [radius, y, count] of [
        [0.48, 0, 10],
        [0.31, -0.22, 7],
        [0.14, -0.4, 4],
      ] as const) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.014, 6, 28), materials.gold);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = y;
        chandelier.add(ring);
        for (let i = 0; i < count; i += 1) {
          const angle = (i / count) * Math.PI * 2;
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), materials.light);
          bulb.position.set(Math.cos(angle) * radius, y - 0.04, Math.sin(angle) * radius);
          chandelier.add(bulb);
        }
      }
      const glow = new THREE.PointLight(0xffd9a0, 12, 10, 1.7);
      glow.position.y = -0.05;
      chandelier.add(glow);
      (chandelierGroup.userData.lights as THREE.Light[]).push(glow);
      chandelierGroup.add(chandelier);
    }

    const ledLightGroup = lightGroup("led");
    for (const [x, y, z, w, h] of [
      [0, 0.47, 1.57, 6.3, 0.03],
      [0, 3.6, -2.1, 4.7, 0.035],
      [0, 1.9, -2.08, 0.035, 2.8],
    ] as const) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), materials.light);
      bar.position.set(x, y, z);
      ledLightGroup.add(bar);
    }
    const ledFloor = new THREE.PointLight(0xffdfa8, 16, 12, 1.7);
    ledFloor.position.set(0, 0.4, 1.7);
    ledLightGroup.add(ledFloor);
    (ledLightGroup.userData.lights as THREE.Light[]).push(ledFloor);

    const spotGroup = lightGroup("spotlights");
    for (const x of [-2.15, 2.15]) {
      const spot = new THREE.SpotLight(0xfff0d0, 85, 18, 0.38, 0.55, 1.2);
      spot.position.set(x, 6.2, 3.4);
      spot.target.position.set(0, 1.2, 0);
      spot.castShadow = false;
      spotGroup.add(spot, spot.target);
      (spotGroup.userData.lights as THREE.Light[]).push(spot);
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(1.2, 5.0, 28, 1, true),
        new THREE.MeshBasicMaterial({
          color: C.glow,
          transparent: true,
          opacity: 0.035,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      cone.position.set(x, 4.0, 2.4);
      cone.rotation.x = Math.PI;
      spotGroup.add(cone);
    }

    /* ---------------------------------------------------------------------
     * Dust
     * ------------------------------------------------------------------- */
    const dustPositions: number[] = [];
    for (let i = 0; i < 110; i += 1) {
      dustPositions.push(
        (Math.random() - 0.5) * 12,
        0.5 + Math.random() * 5.5,
        (Math.random() - 0.5) * 8
      );
    }
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute("position", new THREE.Float32BufferAttribute(dustPositions, 3));
    const dust = new THREE.Points(
      dustGeometry,
      new THREE.PointsMaterial({
        color: C.champagne,
        size: 0.028,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      })
    );
    scene.add(dust);

    /* ---------------------------------------------------------------------
     * Applying choices
     * ------------------------------------------------------------------- */
    const allLayouts = ["royal", "floral", "modern", "custom"];
    const allBackdrops = ["floral", "fabric", "led", "wooden", "custom"];
    const allFurniture = ["sofa", "chairs", "couple-seating", "custom"];
    const allDecor = ["pillars", "entrance", "welcome-board", "props", "custom"];
    const allLights = ["warm", "fairy-lights", "chandeliers", "led", "spotlights"];

    const keyTarget = { intensity: 62, color: new THREE.Color(0xffd7a1) };
    const fillTarget = { intensity: 16 };

    const update = (value: Partial<StageConfigurationLike>) => {
      const layout = value.layout ?? "";
      const backdrop = value.backdrop ?? "";
      const flowers = value.flowers ?? "";
      const lighting = value.lighting ?? "";
      const furniture = value.furniture ?? "";
      const extras = value.otherDecor ?? [];

      platform.userData.targetWidth =
        LAYOUTS.find((item) => item.key === layout)?.width ?? 1;
      for (const key of allLayouts) {
        layoutDetails[key].userData.target = key === layout ? 1 : 0;
      }

      for (const key of allBackdrops) {
        backdropVariants[key].userData.target = key === backdrop ? 1 : 0;
      }

      for (const key of allFurniture) {
        furnitureGroups[key].userData.target = key === furniture ? 1 : 0;
      }

      for (const key of allDecor) {
        decorGroups[key].userData.target = extras.includes(key) ? 1 : 0;
      }

      for (const key of allLights) {
        lightGroups[key].userData.target = key === lighting ? 1 : 0;
      }

      flowerGroup.userData.target = flowers ? (flowers === "premium" ? 1.08 : 1) : 0;
      if (flowers) {
        const palette = FLOWER_PALETTES[flowers] ?? FLOWER_PALETTES.mixed;
        (flowerMesh.material as THREE.MeshBasicMaterial).color.setHex(palette[0]);
        (accentMesh.material as THREE.MeshBasicMaterial).color.setHex(palette[1]);
      }

      if (lighting === "warm") {
        keyTarget.intensity = 84;
        keyTarget.color.setHex(0xffc27f);
        fillTarget.intensity = 20;
      } else if (lighting === "fairy-lights") {
        keyTarget.intensity = 34;
        keyTarget.color.setHex(0xffd7a1);
        fillTarget.intensity = 10;
      } else if (lighting === "chandeliers") {
        keyTarget.intensity = 42;
        keyTarget.color.setHex(0xffd9a5);
        fillTarget.intensity = 14;
      } else if (lighting === "led") {
        keyTarget.intensity = 24;
        keyTarget.color.setHex(0xffe0ae);
        fillTarget.intensity = 8;
      } else if (lighting === "spotlights") {
        keyTarget.intensity = 15;
        keyTarget.color.setHex(0xfff0d0);
        fillTarget.intensity = 6;
      } else {
        keyTarget.intensity = 62;
        keyTarget.color.setHex(0xffd7a1);
        fillTarget.intensity = 16;
      }
    };

    const animatedGroups = [
      ...Object.values(layoutDetails),
      ...Object.values(backdropVariants),
      ...Object.values(furnitureGroups),
      ...Object.values(decorGroups),
      ...Object.values(lightGroups),
    ];

    /* ---------------------------------------------------------------------
     * Loop
     * ------------------------------------------------------------------- */
    const clock = new THREE.Clock();
    let frame = 0;
    let firstFrame = true;

    const animate = () => {
      const delta = Math.min(clock.getDelta(), 0.05);
      const smoothing = 1 - Math.exp(-9 * delta);
      controls.update();

      if (cameraGoal && targetGoal) {
        camera.position.lerp(cameraGoal, 1 - Math.exp(-6 * delta));
        controls.target.lerp(targetGoal, 1 - Math.exp(-6 * delta));
        if (camera.position.distanceTo(cameraGoal) < 0.04) {
          cameraGoal = null;
          targetGoal = null;
        }
      }

      platform.scale.x = THREE.MathUtils.lerp(
        platform.scale.x,
        platform.userData.targetWidth as number,
        smoothing
      );

      for (const group of animatedGroups) {
        const current = group.scale.x;
        const next = THREE.MathUtils.lerp(current, group.userData.target as number, smoothing);
        group.scale.setScalar(Math.max(0.001, next));
        group.visible = next > 0.01;
        const lights = group.userData.lights as THREE.Light[] | undefined;
        if (lights) {
          for (const light of lights) light.visible = group.visible;
        }
      }

      const flowerCurrent = flowerGroup.scale.x;
      const flowerNext = THREE.MathUtils.lerp(
        flowerCurrent,
        flowerGroup.userData.target as number,
        smoothing
      );
      flowerGroup.scale.setScalar(Math.max(0.001, flowerNext));
      flowerGroup.visible = flowerNext > 0.01;

      key.intensity = THREE.MathUtils.lerp(key.intensity, keyTarget.intensity, smoothing);
      key.color.lerp(keyTarget.color, smoothing);
      fill.intensity = THREE.MathUtils.lerp(fill.intensity, fillTarget.intensity, smoothing);

      if (!reduced) {
        dust.rotation.y += delta * 0.018;
        dust.position.y = Math.sin(clock.elapsedTime * 0.18) * 0.12;
      }

      renderer.render(scene, camera);
      if (firstFrame) {
        firstFrame = false;
        setReady(true);
      }
      frame = window.requestAnimationFrame(animate);
    };

    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    const downloadPreview = () => {
      renderer.render(scene, camera);
      const source = renderer.domElement;
      if (!source.width || !source.height) return false;

      const output = document.createElement("canvas");
      output.width = source.width;
      output.height = source.height;
      const context = output.getContext("2d");
      if (!context) return false;
      context.drawImage(source, 0, 0);

      const padding = Math.round(output.width * 0.045);
      const gradient = context.createLinearGradient(0, output.height * 0.66, 0, output.height);
      gradient.addColorStop(0, "rgba(11,18,14,0)");
      gradient.addColorStop(1, "rgba(11,18,14,0.9)");
      context.fillStyle = gradient;
      context.fillRect(0, output.height * 0.62, output.width, output.height * 0.38);

      context.strokeStyle = "rgba(214,193,154,0.55)";
      context.lineWidth = Math.max(1, output.width * 0.0012);
      context.beginPath();
      context.moveTo(padding, output.height - padding * 2.55);
      context.lineTo(output.width - padding, output.height - padding * 2.55);
      context.stroke();

      context.fillStyle = "#D6C19A";
      context.font = `600 ${Math.round(output.width * 0.015)}px Manrope, Arial, sans-serif`;
      context.fillText(
        "BANDHAN EVENTS  \u00b7  STAGE STUDIO",
        padding,
        output.height - padding * 1.8
      );

      context.fillStyle = "#F7F3EA";
      context.font = `italic ${Math.round(output.width * 0.034)}px "Cormorant Garamond", Georgia, serif`;
      context.fillText("The room, before the day.", padding, output.height - padding * 0.62);

      output.toBlob((blob) => {
        if (!blob) return;
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.download = "bandhan-stage-preview.png";
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1200);
      }, "image/png");

      return true;
    };
    downloadRef.current = downloadPreview;

    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    if (observer) observer.observe(container);
    else window.addEventListener("resize", resize);
    resize();
    update(configRef.current);
    frame = window.requestAnimationFrame(animate);

    apiRef.current = { update, setView };

    return () => {
      window.cancelAnimationFrame(frame);
      if (resumeTimer) window.clearTimeout(resumeTimer);
      observer?.disconnect();
      if (!observer) window.removeEventListener("resize", resize);
      controls.removeEventListener("start", onStart);
      controls.removeEventListener("end", onEnd);
      controls.dispose();
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(material)) {
          material.forEach((item) => {
            const map = (item as THREE.MeshStandardMaterial).map;
            if (map) map.dispose();
            item.dispose();
          });
        } else if (material) {
          const map = (material as THREE.MeshStandardMaterial).map;
          if (map) map.dispose();
          material.dispose();
        }
      });
      floor.getRenderTarget().dispose();
      renderer.dispose();
      renderer.domElement.remove();
      apiRef.current = null;
      downloadRef.current = null;
    };
    // The scene is intentionally created once. Config changes are applied via
    // the ref API above, so rebuilding the WebGL context on every click would
    // be wasteful and would lose the camera position.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  if (failed) {
    return (
      <div className={cn("flex h-full w-full items-center justify-center bg-ivory p-4", className)}>
        <div className="w-full max-w-xl">
          <StagePreview config={config} />
          <p className="mt-2 text-center text-[10px] uppercase tracking-[0.2em] text-charcoal-muted/60">
            3D is unavailable in this browser - showing the 2D plan.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative h-full w-full overflow-hidden bg-[#0b120e]", className)}>
      <div ref={containerRef} className="absolute inset-0" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(5,8,6,0.5)_100%)]" />

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold-soft" />
          <span className="font-sans text-[8px] font-semibold uppercase tracking-[0.32em] text-ivory/75">
            Live 3D studio
          </span>
        </div>
        <span className="font-sans text-[8px] font-semibold uppercase tracking-[0.28em] text-ivory/40">
          Drag to explore
        </span>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-4 sm:p-5">
        <p className="max-w-[13rem] font-serif text-sm italic leading-snug text-ivory/60">
          A quiet first look. The final room is drawn by hand.
        </p>
        <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-ivory/15 bg-wine-dark/55 p-1 backdrop-blur">
          {(["front", "angle", "detail"] as View[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setView(item);
                apiRef.current?.setView(item);
              }}
              aria-pressed={view === item}
              className={cn(
                "px-2.5 py-1.5 font-sans text-[8px] font-semibold uppercase tracking-[0.16em] transition-colors",
                view === item ? "bg-gold-soft text-forest-dark" : "text-ivory/55 hover:text-ivory"
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {!ready && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0b120e]">
          <span className="font-sans text-[8px] font-semibold uppercase tracking-[0.3em] text-gold-soft/70">
            Preparing the stage
          </span>
        </div>
      )}
    </div>
  );
});

export default StageScene3D;
