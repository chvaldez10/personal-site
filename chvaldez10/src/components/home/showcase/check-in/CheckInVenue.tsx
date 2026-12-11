import {
  useFrame,
  useLoader,
  useThree,
  type ThreeEvent,
} from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import {
  BackSide,
  ImageLoader,
  MathUtils,
  Vector3,
  type MeshBasicMaterial,
  type ShaderMaterial,
} from "three";
import {
  panoramaFragment,
  panoramaVertex,
  venueFragment,
  venueVertex,
} from "./venueLighting";
import {
  entrance,
  getVenueFraming,
  venueDepth,
  venueFov,
  venuePanorama,
  type ScanState,
  type VenueView,
} from "./scenario";
import { readerGlowTexture, venueTexture } from "./venueTextures";

// Image coordinates, measured from the lower-left corner of the lit reader.
const reader = { x: 0.814, y: 0.308 };
// Keep the sign's full tap target in view when the lane pans toward an edge.
const gateEdgeInset = 64;
const yawLimit = Math.PI / 2;
const pitchLimit = Math.PI / 4;
const viewHeight = 2 * venueDepth * Math.tan(MathUtils.degToRad(venueFov / 2));

export type VenueProps = {
  photo: HTMLImageElement;
  advanceView: (delta: number) => VenueView;
  entryTrack: RefObject<HTMLDivElement | null>;
  scanState: ScanState;
  visibleFloorArrows: number;
  animate: boolean;
  onEnter: () => void;
  onScan: () => void;
};

function ReaderLight({ admitted }: { admitted: boolean }) {
  const texture = useMemo(() => readerGlowTexture(), []);
  const material = useRef<MeshBasicMaterial>(null);
  useEffect(() => () => texture.dispose(), [texture]);
  useFrame((_, delta) => {
    if (!material.current) return;
    material.current.opacity = MathUtils.damp(
      material.current.opacity,
      admitted ? 1 : 0.72,
      15,
      delta,
    );
  });

  return (
    <mesh position={[reader.x - 0.5, reader.y - 0.5, 0.01]} rotation-z={-0.26}>
      <planeGeometry args={[0.046, 0.05]} />
      <meshBasicMaterial
        ref={material}
        map={texture}
        color={admitted ? "#b7f7cd" : "#ff6d75"}
        opacity={0}
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

function VenueSurround({ heading }: { heading: number }) {
  const image = useLoader(ImageLoader, venuePanorama);
  const panorama = useMemo(() => venueTexture(image), [image]);
  useEffect(() => () => panorama.dispose(), [panorama]);
  const uniforms = useMemo(
    () => ({ panorama: { value: panorama }, heading: { value: heading } }),
    [panorama, heading],
  );

  return (
    <mesh renderOrder={-1}>
      <sphereGeometry args={[24, 48, 32]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={panoramaVertex}
        fragmentShader={panoramaFragment}
        side={BackSide}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

export default function CheckInVenue({
  photo,
  advanceView,
  entryTrack,
  scanState,
  visibleFloorArrows,
  animate,
  onEnter,
  onScan,
}: VenueProps) {
  const { width, height } = useThree((state) => state.size);
  const scanned = scanState === "admitted";
  const texture = useMemo(() => venueTexture(photo), [photo]);
  useEffect(() => () => texture.dispose(), [texture]);

  const elapsed = useRef(0);
  const projection = useMemo(() => new Vector3(), []);
  const uniforms = useMemo(
    () => ({
      photograph: { value: texture },
      elapsed: { value: 0 },
      floorProgress: { value: 0 },
      edgeBlend: { value: 0 },
    }),
    [texture],
  );
  const material = useRef<ShaderMaterial & { uniforms: typeof uniforms }>(null);

  const { centerX, frameWidth, frameHeight } = getVenueFraming(width, height);
  const units = viewHeight / Math.max(1, height);
  const entranceX = centerX + (entrance.x - 0.5) * frameWidth;
  const entranceY = (entrance.y - 0.5) * frameHeight;
  const heading = Math.atan2(entranceX * units, venueDepth);

  useFrame(({ camera }, delta) => {
    const current = advanceView(Math.min(delta, 0.035));
    camera.rotation.set(
      current.y * pitchLimit,
      -current.x * yawLimit,
      0,
      "YXZ",
    );

    const gate = entryTrack.current;
    if (gate) {
      camera.updateMatrixWorld();
      projection
        .set(entranceX * units, entranceY * units, -venueDepth)
        .project(camera);
      const screenX = (projection.x * 0.5 + 0.5) * width;
      const screenY = (0.5 - projection.y * 0.5) * height;
      const visible =
        projection.z >= -1 &&
        projection.z <= 1 &&
        screenX >= 0 &&
        screenX <= width &&
        screenY >= 140 &&
        screenY <= height;
      gate.parentElement?.toggleAttribute("data-offscreen", !visible);
      if (visible) {
        const x = MathUtils.clamp(
          screenX,
          gateEdgeInset,
          width - gateEdgeInset,
        );
        const pan = `${(x - width / 2 - entranceX).toFixed(1)}px ${(screenY - height / 2 + entranceY).toFixed(1)}px`;
        if (gate.style.getPropertyValue("--entry-pan") !== pan) {
          gate.style.setProperty("--entry-pan", pan);
        }
      }
    }

    if (!material.current) return;
    if (animate) elapsed.current += Math.min(delta, 0.05);
    const {
      elapsed: stageTime,
      floorProgress,
      edgeBlend,
    } = material.current.uniforms;
    stageTime.value = elapsed.current;
    edgeBlend.value = MathUtils.smoothstep(
      Math.max(Math.abs(current.x), Math.abs(current.y)),
      0.008,
      0.14,
    );
    floorProgress.value = animate
      ? Math.min(visibleFloorArrows, floorProgress.value + delta / 0.1)
      : visibleFloorArrows;
  });

  function pickEntrance(event: ThreeEvent<MouseEvent>) {
    const point = event.uv;
    if (!point) return;
    if (scanned) {
      if (
        point.x > 0.698 &&
        point.x < 0.747 &&
        point.y > 0.385 &&
        point.y < 0.585
      ) {
        onEnter();
      }
    } else if (
      scanState === "ready" &&
      Math.abs(point.x - reader.x) < 0.05 &&
      Math.abs(point.y - reader.y) < 0.081
    ) {
      onScan();
    }
  }

  return (
    <>
      <VenueSurround heading={heading} />
      <group
        position={[centerX * units, 0, -venueDepth]}
        scale={[frameWidth * units, frameHeight * units, 1]}
      >
        <mesh onClick={pickEntrance}>
          <planeGeometry args={[1, 1]} />
          <shaderMaterial
            ref={material}
            uniforms={uniforms}
            vertexShader={venueVertex}
            fragmentShader={venueFragment}
            transparent
            toneMapped={false}
          />
        </mesh>
        {scanState !== "ready" && <ReaderLight admitted={scanned} />}
      </group>
    </>
  );
}
