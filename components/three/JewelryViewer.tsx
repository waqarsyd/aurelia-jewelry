"use client";

import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, OrbitControls, useEnvironment } from "@react-three/drei";
import { MathUtils, Vector3, type Group } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useReducedMotion } from "framer-motion";
import { MaisonJewelry } from "./MaisonJewelry";
import { Jewelry } from "./Jewelry";
import { RingAssembly, type PartNodes } from "./RingAssembly";
import { lightingFiles } from "./studioLighting";
import { assemblyModel } from "../../data/ring-model";
import { solitaire, type Configuration, type Lighting, type Product } from "../../data/products";
import { separation, type MotionFrame } from "../story/choreography";

export type CameraAction = "reset" | "left" | "right" | "in" | "out" | "engraving" | "crown" | "profile";
export type ARLaunch = () => Promise<void>;
type ViewerProps = {
  product: Product;
  config: Configuration;
  light: Lighting;
  exploded: boolean;
  autoRotate: boolean;
  paused?: boolean;
  command?: { action: CameraAction; id: number };
  onReady: () => void;
  onUnavailable: () => void;
  onARReady: (launch: ARLaunch | null) => void;
};

const cameraStart = [2.12, 1.45, 4.22] as const;

function World({ product, config, light, exploded, autoRotate, paused, command, onReady, onUnavailable, onARReady }: ViewerProps) {
  const environment = useEnvironment({ files: lightingFiles[light] });
  const orbit = useRef<OrbitControlsImpl>(null);
  const model = useRef<Group>(null);
  const parts = useRef<PartNodes>({});
  const motion = useRef<MotionFrame>({ progress: .2, seconds: 0, reduced: false });
  const offset = useRef(new Vector3());
  const previousZoom = useRef(1);
  const blend = useRef({ from: .2, to: .2, started: 0 });
  const lastCommand = useRef(0);
  const [presenting, setPresenting] = useState(false);
  const { camera, gl, invalidate } = useThree();
  const reduced = useReducedMotion();
  const isRing = product.category === "Rings";
  const flagship = product.sku === solitaire.sku;

  useEffect(() => {
    onReady();
    const lost = (event: Event) => { event.preventDefault(); onUnavailable(); };
    gl.domElement.addEventListener("webglcontextlost", lost);
    return () => gl.domElement.removeEventListener("webglcontextlost", lost);
  }, [gl, onReady, onUnavailable]);

  useEffect(() => {
    for (const files of Object.values(lightingFiles)) useEnvironment.preload({ files });
  }, []);

  useEffect(() => {
    if (!navigator.xr) return;
    let session: XRSession | undefined;
    let disposed = false;
    const start = () => setPresenting(true);
    const end = () => { setPresenting(false); session = undefined; invalidate(); };
    const launch = async () => {
      if (!navigator.xr || session) return;
      const requested = await navigator.xr.requestSession("immersive-ar");
      if (disposed) { await requested.end(); return; }
      session = requested;
      try {
        gl.xr.setReferenceSpaceType("local");
        await gl.xr.setSession(session);
      } catch (error) {
        await requested.end().catch(() => undefined);
        session = undefined;
        throw error;
      }
    };
    void navigator.xr.isSessionSupported("immersive-ar").then((supported) => {
      if (!disposed && supported) onARReady(launch);
    }).catch(() => undefined);
    gl.xr.addEventListener("sessionstart", start);
    gl.xr.addEventListener("sessionend", end);
    return () => {
      disposed = true;
      onARReady(null);
      gl.xr.removeEventListener("sessionstart", start);
      gl.xr.removeEventListener("sessionend", end);
      void session?.end().catch(() => undefined);
    };
  }, [gl, invalidate, onARReady]);

  useEffect(() => {
    let restore: ReturnType<typeof setTimeout>;
    function onWheel(event: WheelEvent) {
      const controls = orbit.current;
      if (!controls || event.ctrlKey || event.metaKey) return;
      controls.enableZoom = false;
      clearTimeout(restore);
      restore = setTimeout(() => { controls.enableZoom = true; }, 0);
    }
    gl.domElement.addEventListener("wheel", onWheel, { capture: true, passive: true });
    return () => {
      clearTimeout(restore);
      gl.domElement.removeEventListener("wheel", onWheel, true);
    };
  }, [gl]);

  useEffect(() => {
    blend.current = {
      from: motion.current.progress,
      to: isRing && exploded && !presenting ? .5 : .2,
      started: performance.now(),
    };
    invalidate();
  }, [exploded, isRing, presenting, invalidate]);

  useEffect(() => { invalidate(); }, [command, autoRotate, invalidate]);

  useFrame(() => {
    const controller = orbit.current;
    const display = model.current;
    if (!controller || !display) return;
    const ar = gl.xr.isPresenting;
    const size = isRing ? .011 : product.category === "Earrings" ? .022 : .045;
    display.scale.setScalar(ar ? size : 1);
    display.position.set(0, ar ? -.035 : 0, ar ? -.24 : 0);

    const { from, to, started } = blend.current;
    const elapsed = reduced || ar || from === to ? 1 : MathUtils.clamp((performance.now() - started) / 650, 0, 1);
    motion.current.progress = MathUtils.lerp(from, to, elapsed);
    const assembly = elapsed < 1 ? "moving" : to === .5 ? "exploded" : "assembled";
    if (gl.domElement.dataset.assembly !== assembly) gl.domElement.dataset.assembly = assembly;
    if (elapsed < 1) invalidate();
    if (ar) return;

    const spread = separation(motion.current.progress);
    const zoom = 1 + spread * .48;
    if (zoom !== previousZoom.current) {
      offset.current.copy(camera.position).sub(controller.target);
      offset.current.multiplyScalar(zoom / previousZoom.current);
      camera.position.copy(controller.target).add(offset.current);
      previousZoom.current = zoom;
      controller.update();
    }

    if (autoRotate && !reduced && !paused) invalidate();
    if (!command || command.id === lastCommand.current) return;
    lastCommand.current = command.id;
    const action = command.action;
    if (action === "reset") {
      camera.position.set(...cameraStart).multiplyScalar(zoom);
      controller.target.set(0, isRing ? .17 : 0, 0);
    } else if (action === "crown") {
      camera.position.set(0, isRing ? 3.8 : 1.2, 3.15).multiplyScalar(zoom);
      controller.target.set(0, isRing ? .67 : -.15, 0);
    } else if (action === "profile") {
      camera.position.set(4.4, 1.0, .7).multiplyScalar(zoom);
      controller.target.set(0, .13, 0);
    } else if (action === "engraving") {
      camera.position.set(-.15, 3.20, 3.35);
      controller.target.set(0, -.22, 0);
    } else {
      offset.current.copy(camera.position).sub(controller.target);
      if (action === "left" || action === "right") {
        const angle = action === "left" ? -.34 : .34;
        const { x, y, z } = offset.current;
        offset.current.set(x * Math.cos(angle) + z * Math.sin(angle), y, -x * Math.sin(angle) + z * Math.cos(angle));
      } else {
        offset.current.setLength(MathUtils.clamp(offset.current.length() * (action === "in" ? .83 : 1.2), 2.4, 9));
      }
      camera.position.copy(controller.target).add(offset.current);
    }
    controller.update();
  }, -2);

  return <>
    <Environment map={environment} environmentIntensity={1.35} environmentRotation={[0, -.20, 0]} />
    <directionalLight color="#ffdcab" intensity={light === "Day" ? .6 : 1.05} position={[2, 4, 3]} />
    {product.maison && <directionalLight color={light === "Warm Evening" ? "#e5af7a" : "#f0e5d4"} intensity={.42} position={[0, -2.5, 2]} />}
    <directionalLight color="#becdff" intensity={light === "Warm Evening" ? .3 : .75} position={[-2, 2, -3]} />
    <group ref={model}>
      {isRing ? <RingAssembly maison={Boolean(product.maison)} config={config} environment={environment} frame={motion} nodes={parts}
        modelUrl={flagship ? assemblyModel.url : undefined} modelNames={assemblyModel.names} />
        : product.maison && !product.model ? <MaisonJewelry product={product} config={config} />
        : <Jewelry config={config} product={product} environment={environment} />}
    </group>
    <OrbitControls ref={orbit} domElement={gl.domElement} target={[0, isRing ? .17 : 0, 0]}
      enabled={!paused && !presenting} autoRotate={autoRotate && !reduced && !paused && !presenting} autoRotateSpeed={.7} enablePan={false} enableDamping dampingFactor={.12}
      minDistance={2.4} maxDistance={9} rotateSpeed={.72} zoomSpeed={.7} />
  </>;
}

class ViewerBoundary extends Component<{ children: ReactNode; onUnavailable: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onUnavailable(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function JewelryViewer(props: ViewerProps) {
  const [available, setAvailable] = useState(false);
  const { onUnavailable } = props;
  useEffect(() => {
    const context = document.createElement("canvas").getContext("webgl2");
    if (!context) { onUnavailable(); return; }
    context.getExtension("WEBGL_lose_context")?.loseContext();
    setAvailable(true);
  }, [onUnavailable]);
  if (!available) return null;

  return <ViewerBoundary onUnavailable={onUnavailable}>
    <Canvas aria-label="Interactive 3D jewelry preview" role="img"
      camera={{ position: [...cameraStart], fov: 37, near: .01, far: 40 }} dpr={[1, 2]} frameloop="demand"
      fallback="The 3D preview requires WebGL." gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}>
      <Suspense fallback={null}><World {...props} /></Suspense>
    </Canvas>
  </ViewerBoundary>;
}
