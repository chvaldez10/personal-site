"use client";

import type { AlbumPaint } from "@/lib/kpop/album";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CanvasTexture, MathUtils, SRGBColorSpace, type Group } from "three";
import KpopTurntable from "./KpopTurntable";

function RecordSleeve({
  palette,
  color,
  name,
  logo,
}: {
  color: string;
  palette?: AlbumPaint;
  name: string;
  logo?: HTMLImageElement;
}) {
  const cover = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1024;
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.scale(2, 2);
    const gradient = context.createLinearGradient(0, 0, 512, 512);
    gradient.addColorStop(0, palette?.light ?? "#fff2fa");
    gradient.addColorStop(0.46, palette?.base ?? color);
    gradient.addColorStop(1, palette?.shade ?? "#775493");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 512, 512);
    if (palette) {
      const glow = context.createRadialGradient(512, 512, 0, 512, 512, 460);
      glow.addColorStop(0, palette.glow);
      glow.addColorStop(1, palette.glow + "00");
      context.fillStyle = glow;
      context.fillRect(0, 0, 512, 512);
    }
    context.strokeStyle = "#ffffff70";
    context.lineWidth = 2;
    context.strokeRect(24, 24, 464, 464);
    if (logo) {
      const scale = Math.min(300 / logo.naturalWidth, 260 / logo.naturalHeight);
      const width = logo.naturalWidth * scale;
      const height = logo.naturalHeight * scale;
      context.drawImage(
        logo,
        (512 - width) / 2,
        (512 - height) / 2,
        width,
        height,
      );
    } else {
      context.fillStyle = "#321b43";
      context.font = "800 68px system-ui";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(name, 256, 256, 412);
    }
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  }, [color, name, logo, palette]);

  useEffect(() => () => cover?.dispose(), [cover]);

  return (
    <group
      position={[-1.51, -0.23, -0.72]}
      rotation={[-0.13, 0.13, 0.07]}
      scale={0.8}
    >
      <mesh>
        <boxGeometry args={[2.56, 2.5, 0.075]} />
        <meshStandardMaterial
          color={palette?.shade ?? color}
          roughness={0.62}
        />
      </mesh>
      <mesh position={[0, 0, 0.04]}>
        <planeGeometry args={[2.52, 2.46]} />
        <meshBasicMaterial
          map={cover}
          color={cover ? "#ffffff" : color}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function Stage({
  orbit,
  palette,
  name,
  logo,
  color,
  reduceMotion,
  ...props
}: Omit<Parameters<typeof KpopTurntable>[0], "labelColor" | "onEjected"> & {
  palette?: AlbumPaint;
  name: string;
  logo?: HTMLImageElement;
  reduceMotion: boolean;
  orbit: { yaw: number; pitch: number };
}) {
  const [artwork, setArtwork] = useState({ name, color, palette, logo });
  const switching = artwork.name !== name;
  if (
    !switching &&
    (artwork.color !== color ||
      artwork.palette !== palette ||
      artwork.logo !== logo)
  ) {
    setArtwork({ name, color, palette, logo });
  }
  const showSelectedArtwork = useCallback(() => {
    setArtwork({ name, color, palette, logo });
  }, [name, color, palette, logo]);
  const scale = useThree(({ size }) =>
    Math.min(1, size.width / (1.45 * Math.max(1, size.height))),
  );
  const scene = useRef<Group>(null);
  const [initialRotation] = useState<[number, number, number]>(() => [
    orbit.pitch,
    orbit.yaw,
    -0.035,
  ]);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    invalidate();
  }, [invalidate, orbit.pitch, orbit.yaw]);

  useFrame(({ invalidate }, delta) => {
    if (!scene.current) return;
    const rotation = scene.current.rotation;
    const distance =
      Math.abs(rotation.x - orbit.pitch) + Math.abs(rotation.y - orbit.yaw);
    if (reduceMotion || distance < 0.001) {
      rotation.x = orbit.pitch;
      rotation.y = orbit.yaw;
      return;
    }
    rotation.x = MathUtils.damp(rotation.x, orbit.pitch, 18, delta);
    rotation.y = MathUtils.damp(rotation.y, orbit.yaw, 18, delta);
    invalidate();
  });

  return (
    <group
      ref={scene}
      position={[0, 0.12, 0]}
      rotation={initialRotation}
      scale={scale}
    >
      <RecordSleeve
        palette={artwork.palette}
        logo={artwork.logo}
        color={artwork.color}
        name={artwork.name}
      />
      <KpopTurntable
        {...props}
        engaged={props.engaged && !switching}
        color={artwork.color}
        labelColor={artwork.palette?.base ?? artwork.color}
        onEjected={switching ? showSelectedArtwork : undefined}
      />
    </group>
  );
}

export default function KpopDiscCanvas(props: Parameters<typeof Stage>[0]) {
  return (
    <Canvas
      resize={{ scroll: false }}
      camera={{ position: [0, 3.9, 8.2], fov: 33 }}
      dpr={[1, 1.5]}
      frameloop="demand"
    >
      <ambientLight intensity={1.45} />
      <directionalLight position={[-2, 4, 4]} intensity={2.6} />
      <directionalLight position={[3, -2, 1]} color="#b9a1ff" intensity={1.7} />
      <Stage {...props} />
    </Canvas>
  );
}
