import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import type { ShaderMaterial } from "three";
import { venueFragment, venueVertex } from "./venueLighting";
import type { VenuePhoto, VenueView } from "./scenario";
import { readerGlowTexture, venueTexture } from "./venueTextures";

const photoAspect = 1672 / 941;
const zoom = 1.035;
// Image coordinates, measured from the lower-left corner of the lit reader.
const reader = { x: 0.814, y: 0.308 };

export type VenueProps = {
  photo: VenuePhoto;
  view: VenueView;
  scanned: boolean;
  animate: boolean;
  onEnter: () => void;
  onScan: () => void;
};

function ReaderLight() {
  const texture = useMemo(() => readerGlowTexture(), []);
  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh position={[reader.x - 0.5, reader.y - 0.5, 0.01]} rotation-z={-0.26}>
      <planeGeometry args={[0.046, 0.05]} />
      <meshBasicMaterial
        map={texture}
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

export default function CheckInVenue({
  photo,
  view,
  scanned,
  animate,
  onEnter,
  onScan,
}: VenueProps) {
  const { width, height } = useThree((state) => state.size);
  const texture = useMemo(() => venueTexture(photo.element), [photo]);
  useEffect(() => () => texture.dispose(), [texture]);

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

  useFrame((_, delta) => {
    if (!material.current) return;
    if (animate) elapsed.current += Math.min(delta, 0.05);
    material.current.uniforms.elapsed.value = elapsed.current;
    material.current.uniforms.admitted.value = scanned;
  });

  // Mirror the still's object-fit, object-position, and zoom at a neutral view.
  const fit = Math.max(width / photoAspect, height);
  const frameWidth = fit * photoAspect * zoom;
  const frameHeight = fit * zoom;
  const position = width <= 700 ? 0.86 : width / height <= 1.25 ? 0.66 : 0.5;
  const centerX = (width - fit * photoAspect) * (position - 0.5) * zoom;
  const roomX = Math.max(0, (frameWidth - width) / 2 - Math.abs(centerX));
  const roomY = Math.max(0, (frameHeight - height) / 2);
  const x = centerX - view.x * Math.min(roomX, width * 0.12);
  const y = view.y * Math.min(roomY, height * 0.1);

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
      Math.abs(point.x - reader.x) < 0.05 &&
      Math.abs(point.y - reader.y) < 0.081
    ) {
      onScan();
    }
  }

  return (
    <group position={[x, y, 0]} scale={[frameWidth, frameHeight, 1]}>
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
      {scanned && <ReaderLight />}
    </group>
  );
}
