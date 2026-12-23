"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, Line, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  CanvasTexture,
  MathUtils,
  SRGBColorSpace,
  Vector3,
  type BufferGeometry,
  type Group,
  type PerspectiveCamera,
} from "three";
import WebGL from "three/addons/capabilities/WebGL.js";
import { fmtMm } from "@/lib/razmera";

// Canvas ovu grešku baca asinhrono, mimo SceneBoundary, zato se proverava pri učitavanju.
if (!WebGL.isWebGL2Available()) throw new Error("Pregledač nema WebGL 2.");

/** Sve je u pravoj veličini: 1 jedinica = 1 cm, podloga je A2 (60 × 45 cm). */
const MAT_W = 60;
const MAT_H = 45;
const MARGIN = 3;
const PX_PER_CM = 40;
const LINE = "#7fb8a0";
const YELLOW = "#f7c600";
const FOV = 26;
const START = { polar: 0.03, azimuth: 0 };
const REST = { polar: 0.98, azimuth: -0.62 };

/** Štampa podloge: linije na 1 i 5 cm, brojevi, uglovi 45° i 60°. Pozadina je providna, boju daje CSS. */
function drawMat(fontFamily: string) {
  const canvas = document.createElement("canvas");
  canvas.width = (MAT_W + 2 * MARGIN) * PX_PER_CM;
  canvas.height = (MAT_H + 2 * MARGIN) * PX_PER_CM;
  const ctx = canvas.getContext("2d")!;
  const x = (cm: number) => (cm + MARGIN) * PX_PER_CM;
  const y = (cm: number) => (MAT_H - cm + MARGIN) * PX_PER_CM;
  const line = (x1: number, y1: number, x2: number, y2: number) => {
    ctx.beginPath();
    ctx.moveTo(x(x1), y(y1));
    ctx.lineTo(x(x2), y(y2));
    ctx.stroke();
  };
  ctx.strokeStyle = LINE;
  ctx.fillStyle = LINE;
  for (const step of [1, 5]) {
    ctx.lineWidth = step === 5 ? 4 : 2;
    ctx.globalAlpha = step === 5 ? 0.6 : 0.24;
    for (let i = 0; i <= MAT_W; i += step) line(i, 0, i, MAT_H);
    for (let i = 0; i <= MAT_H; i += step) line(0, i, MAT_W, i);
  }
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 4;
  line(0, 0, MAT_H, MAT_H);
  line(0, 0, MAT_H / Math.tan(Math.PI / 3), MAT_H);
  ctx.globalAlpha = 0.9;
  ctx.font = `600 38px ${fontFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let i = 0; i <= MAT_W; i += 5) {
    ctx.fillText(String(i), x(i), y(-1));
    ctx.fillText(String(i), x(i), y(MAT_H + 1));
  }
  for (let i = 0; i <= MAT_H; i += 5) {
    ctx.fillText(String(i), x(-1), y(i));
    ctx.fillText(String(i), x(MAT_W + 1), y(i));
  }
  ctx.textAlign = "right";
  ctx.fillText("Maketarnica, 60 × 45 cm", x(MAT_W), y(-2.2));
  return canvas;
}

function Mat() {
  const [texture, setTexture] = useState<CanvasTexture | null>(null);
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let created: CanvasTexture | null = null;
    let alive = true;
    void document.fonts.ready.then(() => {
      if (!alive) return;
      created = new CanvasTexture(drawMat(getComputedStyle(document.body).fontFamily));
      created.colorSpace = SRGBColorSpace;
      created.anisotropy = gl.capabilities.getMaxAnisotropy();
      setTexture(created);
      invalidate();
    });
    return () => {
      alive = false;
      created?.dispose();
    };
  }, [gl, invalidate]);

  return (
    <>
      {texture ? (
        <mesh rotation-x={-Math.PI / 2}>
          <planeGeometry args={[MAT_W + 2 * MARGIN, MAT_H + 2 * MARGIN]} />
          <meshBasicMaterial map={texture} transparent depthWrite={false} />
        </mesh>
      ) : null}
      <mesh rotation-x={-Math.PI / 2} position-y={0.01} receiveShadow>
        <planeGeometry args={[400, 400]} />
        <shadowMaterial opacity={0.42} color="#04150e" depthWrite={false} />
      </mesh>
    </>
  );
}

/** Kotna linija na podlozi sa merom u milimetrima. */
function Dimension({ from, to, mm }: { from: Vector3; to: Vector3; mm: number }) {
  const dir = to.clone().sub(from).normalize();
  const tick = new Vector3(-dir.z, 0, dir.x).multiplyScalar(from.distanceTo(to) * 0.03 + 0.12);
  const line = { color: YELLOW, lineWidth: 2 };
  return (
    <>
      <Line points={[from, to]} {...line} />
      <Line points={[from.clone().sub(tick), from.clone().add(tick)]} {...line} />
      <Line points={[to.clone().sub(tick), to.clone().add(tick)]} {...line} />
      <Html center position={from.clone().lerp(to, 0.5)} zIndexRange={[5, 0]}>
        <span className="pointer-events-none rounded-sm bg-accent px-1.5 py-0.5 text-sm font-semibold whitespace-nowrap text-accent-foreground tabular-nums select-none">
          {fmtMm(mm)} mm
        </span>
      </Html>
    </>
  );
}

function Model({ geometry, scale }: { geometry: BufferGeometry; scale: number }) {
  const group = useRef<Group>(null);
  const current = useRef(scale);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [scale, invalidate]);
  useFrame((_, dt) => {
    const next = ease(current.current, scale, dt);
    group.current?.scale.setScalar(next);
    if (next !== current.current) invalidate();
    current.current = next;
  });
  return (
    <group ref={group} scale={scale}>
      <mesh geometry={geometry} rotation-x={-Math.PI / 2} castShadow receiveShadow>
        <meshStandardMaterial color="#f4f5f1" roughness={0.85} flatShading />
      </mesh>
    </group>
  );
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Približavanje cilju bez obzira na broj sličica u sekundi. */
function ease(from: number, to: number, dt: number) {
  if (Math.abs(to - from) < Math.abs(to) * 0.002 || reducedMotion()) return to;
  return from + (to - from) * (1 - Math.exp(-Math.min(dt, 0.05) * 8));
}

/** Kamera kreće odozgo, kao na crtežu, i jednom se spusti do pogleda na model. */
function Rig({ radius, height }: { radius: number; height: number }) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null;
  const intro = useRef(0);
  const distance = useRef<number | null>(null);

  // Na širokom ekranu tekst je levo, pa se model pomera u desnu polovinu.
  const wide = size.width >= 1024;
  const shift = wide ? 0.22 : 0;
  const aspect = (size.width * (1 - 2 * shift)) / size.height;
  const target = (radius / Math.sin(MathUtils.degToRad(FOV / 2))) * Math.max(1, 1 / aspect);

  useEffect(() => {
    if (wide)
      camera.setViewOffset(size.width, size.height, -size.width * shift, 0, size.width, size.height);
    else camera.clearViewOffset();
    invalidate();
  }, [camera, size, wide, shift, target, controls, invalidate]);

  useFrame((_, dt) => {
    if (!controls) return;
    const before = distance.current ?? target;
    distance.current = ease(before, target, dt);
    const y = ease(controls.target.y, height * 0.35, dt);
    const moving = distance.current !== before || y !== controls.target.y || intro.current < 1;
    controls.target.y = y;
    if (intro.current < 1) {
      intro.current = reducedMotion() ? 1 : Math.min(1, intro.current + Math.min(dt, 0.05) / 1.5);
      const t = MathUtils.smootherstep(intro.current, 0, 1);
      camera.position
        .setFromSphericalCoords(
          distance.current,
          MathUtils.lerp(START.polar, REST.polar, t),
          MathUtils.lerp(START.azimuth, REST.azimuth, t),
        )
        .add(controls.target);
    }
    controls.minDistance = controls.maxDistance = distance.current;
    controls.update();
    if (moving) invalidate();
  });
  return null;
}

export type MatSceneProps = {
  /** STL u milimetrima, Z gore, spušten na podlogu i centriran. */
  geometry: BufferGeometry | null;
  sizeMm: readonly [number, number, number];
  /** Koliko puta je model na podlozi veći od onog u fajlu. */
  factor: number;
};

export default function MatScene({ geometry, sizeMm, factor }: MatSceneProps) {
  const controls = useRef<OrbitControlsImpl>(null);
  const [w, d, h] = sizeMm.map((mm) => mm / 10);
  const half = Math.hypot(w, d) / 2;
  const reach = Math.max(half, h * 0.7);
  const gap = reach * 0.16 + 0.3;
  const dims = useMemo(
    () => ({
      width: [new Vector3(-w / 2, 0.03, d / 2 + gap), new Vector3(w / 2, 0.03, d / 2 + gap)],
      depth: [new Vector3(-w / 2 - gap, 0.03, d / 2), new Vector3(-w / 2 - gap, 0.03, -d / 2)],
    }),
    [w, d, gap],
  );

  const turn = (e: React.KeyboardEvent) => {
    const c = controls.current;
    const step = { ArrowLeft: 0.2, ArrowRight: -0.2 }[e.key];
    if (!c || !step) return;
    e.preventDefault();
    c.setAzimuthalAngle(c.getAzimuthalAngle() + step);
  };

  return (
    <div
      role="img"
      aria-label="Maketa na podlozi za sečenje, sa kotama u milimetrima. Strelice levo i desno je okreću."
      tabIndex={0}
      onKeyDown={turn}
      className="size-full outline-offset-[-3px] focus-visible:outline-3 focus-visible:outline-accent [&_canvas]:cursor-grab [&_canvas]:!touch-pan-y [&_canvas]:active:cursor-grabbing"
    >
      <Canvas
        flat
        shadows="soft"
        frameloop="demand"
        dpr={[1, 2]}
        camera={{ fov: FOV, near: 1, far: 2000, position: [0, 60, 0.1] }}
      >
        <hemisphereLight args={["#ffffff", "#9fc3b3", 1.55]} />
        <directionalLight
          key={Math.ceil(reach)}
          castShadow
          position={[reach * -1.6, reach * 3.2, reach * 1.1]}
          intensity={1.8}
          shadow-mapSize={[2048, 2048]}
          shadow-normalBias={0.03}
          shadow-camera-left={-reach * 2}
          shadow-camera-right={reach * 2}
          shadow-camera-top={reach * 2}
          shadow-camera-bottom={-reach * 2}
          shadow-camera-far={reach * 9}
        />
        <Mat />
        {geometry ? (
          <>
            <Model geometry={geometry} scale={factor / 10} />
            <Dimension from={dims.width[0]} to={dims.width[1]} mm={sizeMm[0]} />
            <Dimension from={dims.depth[0]} to={dims.depth[1]} mm={sizeMm[1]} />
          </>
        ) : null}
        <OrbitControls
          ref={controls}
          makeDefault
          enablePan={false}
          enableZoom={false}
          minPolarAngle={0}
          maxPolarAngle={1.45}
        />
        <Rig radius={2.8 + reach * 1.18} height={h} />
      </Canvas>
    </div>
  );
}
