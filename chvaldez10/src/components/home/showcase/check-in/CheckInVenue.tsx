import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import {
  MathUtils,
  type Group,
  type MeshBasicMaterial,
  type ShaderMaterial,
} from "three";
import { venueFragment, venueVertex } from "./venueLighting";
import type { ScanState, VenueView } from "./scenario";
import { readerGlowTexture, venueTexture } from "./venueTextures";

const photoAspect = 16 / 9;
const zoom = 1.035;
const panResponse = 24;
// Image coordinates, measured from the lower-left corner of the lit reader.
const reader = { x: 0.814, y: 0.308 };

export type VenueProps = {
  photo: HTMLImageElement;
  viewTarget: RefObject<VenueView>;
  entryTrack: RefObject<HTMLDivElement | null>;
  scanState: ScanState;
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

export default function CheckInVenue({
  photo,
  viewTarget,
  entryTrack,
  scanState,
  animate,
  onEnter,
  onScan,
}: VenueProps) {
  const { width, height } = useThree((state) => state.size);
  const scanned = scanState === "admitted";
  const texture = useMemo(() => venueTexture(photo), [photo]);
  useEffect(() => () => texture.dispose(), [texture]);

  const scene = useRef<Group>(null);
  const offset = useRef<VenueView>({ x: 0, y: 0 });
  const elapsed = useRef(0);
  const uniforms = useMemo(
    () => ({
      photograph: { value: texture },
      elapsed: { value: 0 },
      admitted: { value: false },
    }),
    [texture],
  );
  const material = useRef<ShaderMaterial & { uniforms: typeof uniforms }>(null);

  // Mirror the still's object-fit, object-position, and zoom at a neutral view.
  const fit = Math.max(width / photoAspect, height);
  const frameWidth = fit * photoAspect * zoom;
  const frameHeight = fit * zoom;
  const position = width <= 700 ? 0.86 : width / height <= 1.25 ? 0.66 : 0.5;
  const centerX = (width - fit * photoAspect) * (position - 0.5) * zoom;
  const roomX = Math.max(0, (frameWidth - width) / 2 - Math.abs(centerX));
  const roomY = Math.max(0, (frameHeight - height) / 2);
  const travelX = Math.min(roomX, width * 0.12);
  const travelY = Math.min(roomY, height * 0.1);

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.035);
    const target = viewTarget.current;
    const current = offset.current;
    current.x = MathUtils.damp(current.x, target.x, panResponse, step);
    current.y = MathUtils.damp(current.y, target.y, panResponse, step);
    const panX = -current.x * travelX;
    const panY = current.y * travelY;
    scene.current?.position.set(centerX + panX, panY, 0);

    const gate = entryTrack.current;
    if (gate) {
      const pan = `${panX.toFixed(1)}px ${(-panY).toFixed(1)}px`;
      if (gate.style.getPropertyValue("--entry-pan") !== pan) {
        gate.style.setProperty("--entry-pan", pan);
      }
    }

    if (!material.current) return;
    if (animate) elapsed.current += Math.min(delta, 0.05);
    material.current.uniforms.elapsed.value = elapsed.current;
    material.current.uniforms.admitted.value = scanned;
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
    <group ref={scene} scale={[frameWidth, frameHeight, 1]}>
      <mesh onClick={pickEntrance}>
        <planeGeometry args={[1, 1]} />
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={venueVertex}
          fragmentShader={venueFragment}
          toneMapped={false}
        />
      </mesh>
      {scanState !== "ready" && <ReaderLight admitted={scanned} />}
    </group>
  );
}
