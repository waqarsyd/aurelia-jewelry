"use client";

import { Environment, OrbitControls, useEnvironment } from "@react-three/drei";
import { Canvas, useFrame, useThree, type RootState } from "@react-three/fiber";
import { Component, Suspense, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { CatmullRomCurve3, MathUtils, PerspectiveCamera, PointLight, Vector3 } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { assemblyModel } from "../../data/ring-model";
import type { Configuration } from "../../data/products";
import { details, partNames, separation, type MotionFrame, type PartName } from "../story/choreography";
import { RingAssembly, type PartNodes } from "./RingAssembly";
import { lightingFiles } from "./studioLighting";

export type CameraAction = "in" | "out" | "reset" | "engraving";
export type SceneAdvance = RootState["advance"];

type SceneProps = {
  config: Configuration;
  interactive: boolean;
  frame: RefObject<MotionFrame>;
  advance: RefObject<SceneAdvance | null>;
  command: RefObject<CameraAction | null>;
  labels: RefObject<Partial<Record<PartName, HTMLDivElement>>>;
  surface: RefObject<HTMLDivElement | null>;
  onReady: () => void;
  onUnavailable: () => void;
};

const stops = [0, .2, .5, .62, .75, .95, 1];
const spline = new CatmullRomCurve3([
  new Vector3(2.6, 1.45, 4.1),
  new Vector3(2.15, 1.58, 4.15),
  new Vector3(1.4, 1.04, 5.20),
  new Vector3(-1.05, 1.55, 5.2),
  new Vector3(-2.25, 1.14, 4.92),
  new Vector3(1.38, 1.41, 4.42),
  new Vector3(1.38, 1.41, 4.42),
]);
const lookup = (progress: number) => {
  const next = stops.findIndex((stop) => stop > progress);
  if (next < 1) return progress;
  return (next - 1 + MathUtils.inverseLerp(stops[next - 1], stops[next], progress)) / (stops.length - 1);
};

function useViewportLens() {
  const { camera, size } = useThree();
  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera) || !size.width || !size.height) return;
    const mobile = size.width <= 760;
    const compact = size.height < 700;
    const x = mobile ? 0 : -size.width * .203;
    const y = size.height * (mobile ? (compact ? .17 : .194) : .027);
    camera.setViewOffset(size.width, size.height, x, y, size.width, size.height);
  }, [camera, size]);
}

function TrackLabels({ nodes, frame, labels }: Pick<SceneProps, "frame" | "labels"> & { nodes: RefObject<PartNodes> }) {
  const anchor = useRef(new Vector3());
  useFrame(({ camera, size }) => {
    const { reduced, progress } = frame.current;
    const visible = !reduced && size.width > 900 && progress > .24 && progress < .86;
    if (visible) camera.updateMatrixWorld();
    for (const name of partNames) {
      const label = labels.current[name];
      const node = nodes.current[name];
      if (!label || !node) continue;
      if (!visible) {
        label.style.opacity = "0";
        continue;
      }
      node.getWorldPosition(anchor.current);
      if (name === "SideAccentStones") anchor.current.x += .75;
      if (name === "BandShank") anchor.current.y -= .45;
      if (name === "InnerEngravingRing") anchor.current.y -= .24;
      anchor.current.project(camera);
      const x = (anchor.current.x + 1) * size.width / 2;
      const y = (1 - anchor.current.y) * size.height / 2;
      const shown = y > 78 && y < size.height - 95 && x > size.width * .44 && x < size.width - 30;
      const opacity = shown ? MathUtils.smoothstep(separation(progress), .08, .48) : 0;
      label.style.opacity = opacity.toFixed(3);
      label.dataset.direction = x > size.width - 205 ? "left" : details[name].direction;
      label.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    }
  });
  return null;
}

function World({ config, interactive, frame, advance, command, labels, surface, onReady, onUnavailable }: SceneProps) {
  const environment = useEnvironment({ files: lightingFiles.Studio });
  const controller = useRef<OrbitControlsImpl>(null);
  const flash = useRef<PointLight>(null);
  const nodes = useRef<PartNodes>({});
  const trackedCamera = useRef(new Vector3());
  const target = useRef(new Vector3());
  const offset = useRef(new Vector3());
  const initialized = useRef(false);
  const lastInteractive = useRef(false);
  const { camera, gl, size, advance: renderFrame } = useThree();
  useViewportLens();

  useEffect(() => {
    advance.current = renderFrame;
    onReady();
    const onLost = (event: Event) => { event.preventDefault(); onUnavailable(); };
    gl.domElement.addEventListener("webglcontextlost", onLost);
    return () => {
      advance.current = null;
      gl.domElement.removeEventListener("webglcontextlost", onLost);
    };
  }, [advance, gl, onReady, onUnavailable, renderFrame]);

  useEffect(() => {
    const element = surface.current;
    if (!element || !interactive) return;
    function nativeScroll(event: WheelEvent) {
      const orbit = controller.current;
      if (!orbit || event.ctrlKey || event.metaKey) return;
      orbit.enableZoom = false;
      queueMicrotask(() => { orbit.enableZoom = true; });
    }
    element.addEventListener("wheel", nativeScroll, { capture: true, passive: true });
    return () => element.removeEventListener("wheel", nativeScroll, true);
  }, [interactive, surface]);

  useFrame((_, delta) => {
    const { progress, reduced } = frame.current;
    if (flash.current) flash.current.intensity = reduced ? 0 : 14 * Math.exp(-Math.pow((progress - .932) / .007, 2));
    const orbit = controller.current;
    if (!orbit) return;
    const mobile = size.width <= 760;
    const spread = reduced ? 0 : separation(progress);
    if (!interactive) {
      spline.getPoint(lookup(reduced ? 0 : progress), trackedCamera.current);
      trackedCamera.current.multiplyScalar((mobile ? 1.26 : 1) * (1 + spread * .30));
      const amount = initialized.current && !reduced ? 1 - Math.exp(-Math.max(0, delta) * 11) : 1;
      initialized.current = true;
      camera.position.lerp(trackedCamera.current, amount);
      target.current.set(0, .16 + .44 * spread, 0);
      orbit.target.lerp(target.current, amount);
      camera.lookAt(orbit.target);
    } else if (!lastInteractive.current) {
      orbit.update();
    }

    if (interactive && command.current) {
      const action = command.current;
      command.current = null;
      if (action === "reset" || action === "engraving") {
        camera.position.set(action === "reset" ? 1.38 : -.15, action === "reset" ? 1.41 : 3.25, action === "reset" ? 4.42 : 3.4);
        if (mobile) camera.position.multiplyScalar(1.26);
        orbit.target.set(0, action === "reset" ? .16 : -.22, 0);
      } else {
        offset.current.copy(camera.position).sub(orbit.target);
        offset.current.setLength(MathUtils.clamp(offset.current.length() * (action === "in" ? .83 : 1.21), 2.5, 9));
        camera.position.copy(orbit.target).add(offset.current);
      }
      orbit.update();
    }
    lastInteractive.current = interactive;
  }, -2);

  return <>
    <Environment map={environment} environmentIntensity={1.45} environmentRotation={[0, -.20, 0]} />
    <pointLight ref={flash} position={[1.3, 1.8, 2.0]} color="#fff0c9" intensity={0} />
    <directionalLight color="#ffdcab" intensity={1.3} position={[2, 4, 3]} />
    <directionalLight color="#becdff" intensity={.85} position={[-2, 2, -3]} />
    <RingAssembly story config={config} environment={environment} frame={frame} nodes={nodes}
      modelUrl={assemblyModel.url} modelNames={assemblyModel.names} />
    <TrackLabels nodes={nodes} frame={frame} labels={labels} />
    <OrbitControls ref={controller} domElement={surface.current ?? undefined} enabled={interactive} enablePan={false}
      enableDamping dampingFactor={.11} minDistance={2.5} maxDistance={9} rotateSpeed={.61} zoomSpeed={.68} />
  </>;
}

class SceneBoundary extends Component<{ children: ReactNode; onUnavailable: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onUnavailable(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function ScrollScene(props: SceneProps) {
  const [enabled, setEnabled] = useState(false);
  const { onUnavailable } = props;
  useEffect(() => {
    const probe = document.createElement("canvas").getContext("webgl2");
    if (!probe) { onUnavailable(); return; }
    probe.getExtension("WEBGL_lose_context")?.loseContext();
    setEnabled(true);
  }, [onUnavailable]);
  if (!enabled) return null;
  return <SceneBoundary onUnavailable={onUnavailable}>
    <Canvas aria-label="Three-dimensional Aurelia solitaire" role="img" frameloop="never"
      dpr={[1, 2]} gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      camera={{ position: [2.6, 1.45, 4.1], fov: 37, near: .1, far: 40 }} fallback="The 3D scene requires WebGL.">
      <Suspense fallback={null}><World {...props} /></Suspense>
    </Canvas>
  </SceneBoundary>;
}
