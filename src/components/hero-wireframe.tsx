"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Bounds,
  Center,
  ContactShadows,
  OrbitControls,
  PerspectiveCamera,
  useBounds,
} from "@react-three/drei";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { Vector3, type BufferGeometry, type Group } from "three";
import { Minus, Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

function SpinGroup({ children }: { children: React.ReactNode }) {
  const ref = useRef<Group>(null);
  useFrame((_, delta) => {
    const g = ref.current;
    if (g) g.rotation.y += delta * 0.45;
  });
  return <group ref={ref}>{children}</group>;
}

/** Posle promene modela / STL-a ponovo uklopi kameru u Bounds. */
function FitCamera({ tick }: { tick: number }) {
  const api = useBounds();
  useLayoutEffect(() => {
    api.refresh().clip().fit();
  }, [tick, api]);
  return null;
}

/** Maketa kuće koja se vrti dok posetilac ne učita svoj STL. */
const HOUSE_STL = "/3d/kuca.stl";

function StlModel({
  url,
  onError,
  onLoaded,
}: {
  url: string;
  onError: (message: string | null) => void;
  onLoaded: () => void;
}) {
  const [geometry, setGeometry] = useState<BufferGeometry | null>(null);

  useEffect(() => {
    let alive = true;
    let loaded: BufferGeometry | null = null;
    setGeometry(null);
    onError(null);

    const loader = new STLLoader();
    loader
      .loadAsync(url)
      .then((geo) => {
        if (!alive) {
          geo.dispose();
          return;
        }
        loaded = geo;
        // STL je Z-gore, three.js Y-gore; svaki model svodimo na istu veličinu da kamera i podloga odgovaraju.
        geo.rotateX(-Math.PI / 2);
        geo.computeBoundingBox();
        const size = geo.boundingBox!.getSize(new Vector3());
        const s = 3 / Math.max(size.x, size.y, size.z, 1e-6);
        geo.scale(s, s, s);
        geo.center();
        geo.computeVertexNormals();
        setGeometry(geo);
        queueMicrotask(onLoaded);
      })
      .catch((e: unknown) => {
        if (!alive) return;
        onError(e instanceof Error ? e.message : "Greška pri učitavanju STL");
      });

    return () => {
      alive = false;
      if (loaded) loaded.dispose();
    };
  }, [url, onError, onLoaded]);

  if (!geometry) {
    return (
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.25, 0.25, 0.25]} />
        <meshStandardMaterial
          color="#b8c4cc"
          wireframe
          roughness={1}
          metalness={0}
        />
      </mesh>
    );
  }

  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial
        color="#3d6f7e"
        roughness={0.42}
        metalness={0.18}
      />
    </mesh>
  );
}

export type HeroZoomApi = {
  zoomIn: () => void;
  zoomOut: () => void;
};

function ZoomableControls({
  onReady,
}: {
  onReady: (api: HeroZoomApi | null) => void;
}) {
  const ref = useRef<OrbitControlsImpl>(null);

  useEffect(() => {
    const publish = () => {
      const c = ref.current;
      if (!c) {
        onReady(null);
        return;
      }
      onReady({
        zoomIn: () => {
          c.dollyIn(0.82);
          c.update();
        },
        zoomOut: () => {
          c.dollyOut(0.82);
          c.update();
        },
      });
    };

    publish();
    const id = requestAnimationFrame(publish);
    return () => {
      cancelAnimationFrame(id);
      onReady(null);
    };
  }, [onReady]);

  return (
    <OrbitControls
      ref={ref}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={0.35}
      maxDistance={120}
      enablePan
      enableRotate
      zoomSpeed={0.85}
      target={[0, 0, 0]}
    />
  );
}

function Scene({
  stlUrl,
  fitTick,
  onStlError,
  onStlLoaded,
  onZoomReady,
}: {
  stlUrl: string | null;
  fitTick: number;
  onStlError: (message: string | null) => void;
  onStlLoaded: () => void;
  onZoomReady: (api: HeroZoomApi | null) => void;
}) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[6, 4, 8]} fov={42} near={0.1} far={250} />
      <ambientLight intensity={0.78} />
      <hemisphereLight args={["#ffffff", "#b8c5d4", 0.65]} />
      {/* Glavno svetlo sa prednje strane + blage ispune sa strane / odozgo da model bude čitljiv sa svih strana. */}
      <directionalLight
        castShadow
        position={[8, 6, 14]}
        intensity={0.88}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.00025}
        shadow-normalBias={0.02}
        shadow-camera-near={0.5}
        shadow-camera-far={48}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
      />
      <directionalLight position={[-10, 5, -8]} intensity={0.52} />
      <directionalLight position={[2, 12, 4]} intensity={0.4} />
      <directionalLight position={[10, 3, -6]} intensity={0.38} />
      <pointLight position={[6, 6, 10]} intensity={0.35} distance={55} decay={2} />
      <pointLight position={[-6, 5, 6]} intensity={0.28} distance={50} decay={2} />
      {/* Podloga van Bounds da ne remeti auto-fit. */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -2.85, 0]}
        receiveShadow
      >
        <planeGeometry args={[48, 48]} />
        <meshStandardMaterial
          color="#ede9e3"
          roughness={0.92}
          metalness={0.02}
        />
      </mesh>
      <ContactShadows
        position={[0, -2.84, 0]}
        opacity={0.45}
        scale={14}
        blur={2.2}
        far={5.5}
        color="#1a2a32"
      />
      {/* observe=false: rotacija ne menja AABB svaki frame (izbegava treperenje / ponovno fitovanje). */}
      <Bounds margin={1.25} maxDuration={0.35} observe={false}>
        <FitCamera tick={fitTick} />
        <SpinGroup>
          <Center>
            <StlModel
              url={stlUrl ?? HOUSE_STL}
              onError={onStlError}
              onLoaded={onStlLoaded}
            />
          </Center>
        </SpinGroup>
      </Bounds>
      <ZoomableControls onReady={onZoomReady} />
    </>
  );
}

export function HeroWireframe() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [stlUrl, setStlUrl] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [fitTick, setFitTick] = useState(0);
  const [zoom, setZoom] = useState<HeroZoomApi | null>(null);
  const [heroInView, setHeroInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [pointerEngaged, setPointerEngaged] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => setHeroInView(e.isIntersecting),
      { root: null, rootMargin: "64px", threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!heroInView) setPointerEngaged(false);
  }, [heroInView]);

  const canvasLive = (heroInView && tabVisible) || pointerEngaged;

  const bumpFit = useCallback(() => {
    setFitTick((t) => t + 1);
  }, []);

  useEffect(
    () => () => {
      if (stlUrl) URL.revokeObjectURL(stlUrl);
    },
    [stlUrl],
  );

  useEffect(() => {
    bumpFit();
  }, [stlUrl, bumpFit]);

  const onFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setLoadError(null);
    setStlUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
  }, []);

  const handleStlError = useCallback((message: string | null) => {
    setLoadError(message);
    if (message) {
      setStlUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    }
  }, []);

  const onZoomReady = useCallback((api: HeroZoomApi | null) => {
    setZoom(api);
  }, []);

  return (
    <div
      ref={rootRef}
      className="relative h-[min(52vh,440px)] w-full overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-card via-card to-primary/[0.07] shadow-lg shadow-primary/10 ring-1 ring-black/5"
      role="img"
      aria-label="3D prikaz makete ili učitanog STL modela"
      onPointerDown={() => setPointerEngaged(true)}
    >
      <div
        className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-accent/25 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-16 -left-16 size-56 rounded-full bg-primary/20 blur-3xl"
        aria-hidden
      />

      <Canvas
        shadows
        frameloop={canvasLive ? "always" : "never"}
        dpr={[1, 1.5]}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "default",
        }}
      >
        <color attach="background" args={["#fdfcfa"]} />
        <Scene
          stlUrl={stlUrl}
          fitTick={fitTick}
          onStlError={handleStlError}
          onStlLoaded={bumpFit}
          onZoomReady={onZoomReady}
        />
      </Canvas>

      <div
        className="pointer-events-none absolute inset-0 z-[1] mix-blend-multiply"
        style={{
          backgroundImage:
            "linear-gradient(oklch(0.42 0.095 232 / 0.1) 1px, transparent 1px), linear-gradient(90deg, oklch(0.42 0.095 232 / 0.1) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          opacity: 0.45,
        }}
        aria-hidden
      />

      <input
        ref={fileRef}
        type="file"
        accept=".stl,.STL,model/stl"
        className="sr-only"
        aria-hidden
        tabIndex={-1}
        onChange={onFile}
      />
      <Button
        type="button"
        size="sm"
        variant="secondary"
        onClick={() => fileRef.current?.click()}
        className="absolute left-3 top-3 z-[3] rounded-full border border-primary/20 bg-card/95 px-4 text-xs font-semibold shadow-md backdrop-blur-sm hover:bg-card"
      >
        <Upload className="mr-1.5 size-3.5" strokeWidth={2} />
        Učitaj svoj STL
      </Button>

      <p className="pointer-events-none absolute bottom-3 left-3 z-[3] max-w-[11rem] rounded-xl bg-card/90 px-3 py-2 text-[11px] leading-snug text-muted-foreground shadow-sm backdrop-blur-sm sm:max-w-[15rem]">
        Prevucite da okrenete model. Zum je na točkiću i dugmadima desno.
      </p>

      <div className="pointer-events-none absolute bottom-3 right-3 z-[3] flex gap-2">
        <div className="pointer-events-auto flex overflow-hidden rounded-full border border-primary/20 bg-card/95 shadow-md backdrop-blur-sm">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-10 rounded-none rounded-l-full hover:bg-primary/10"
            aria-label="Odzumiraj"
            disabled={!zoom}
            onClick={() => zoom?.zoomOut()}
          >
            <Minus className="size-4" strokeWidth={2} />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-10 rounded-none rounded-r-full hover:bg-primary/10"
            aria-label="Zumiraj"
            disabled={!zoom}
            onClick={() => zoom?.zoomIn()}
          >
            <Plus className="size-4" strokeWidth={2} />
          </Button>
        </div>
      </div>

      {loadError ? (
        <p className="absolute bottom-12 left-0 right-0 z-[3] px-4 text-center text-xs text-destructive">
          {loadError}
        </p>
      ) : null}
    </div>
  );
}
