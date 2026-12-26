import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import {
  CanvasTexture,
  MathUtils,
  SRGBColorSpace,
  type Group,
  type MeshBasicMaterial,
} from "three";
import type { ScenePreviewProps } from "./ScenePreview";

export type Vector = [number, number, number];

export const showcaseColors = {
  ivory: "#fff0d6",
  ink: "#392c33",
  coral: "#ce5d44",
  wine: "#733245",
  peach: "#ebac75",
  gold: "#f5bd68",
};

const { ivory, ink, coral, wine, peach, gold } = showcaseColors;

export function Block({
  size,
  at = [0, 0, 0],
  color,
}: {
  size: Vector;
  at?: Vector;
  color: string;
}) {
  return (
    <mesh position={at} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.82} />
    </mesh>
  );
}

export function Label({
  text,
  color,
  at,
  width,
  height,
}: {
  text: string;
  color: string;
  at: Vector;
  width: number;
  height: number;
}) {
  const materialRef = useRef<MeshBasicMaterial>(null);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const material = materialRef.current;
    if (!material) return;
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = Math.round(512 * (height / width));
    const context = canvas.getContext("2d");
    if (!context) return;
    context.fillStyle = color;
    context.font = `bold ${Math.round(canvas.height * 0.68)}px Arial`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, canvas.width / 2, canvas.height / 2, canvas.width);

    const label = new CanvasTexture(canvas);
    label.colorSpace = SRGBColorSpace;
    material.map = label;
    material.opacity = 1;
    material.needsUpdate = true;
    invalidate();
    return () => {
      material.map = null;
      label.dispose();
    };
  }, [color, height, invalidate, text, width]);

  return (
    <mesh position={at}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial
        ref={materialRef}
        opacity={0}
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

const marqueeBulbs = [-1.68, -1.26, -0.84, -0.42, 0, 0.42, 0.84, 1.26, 1.68];
const showColors = [gold, "#ee9ba5", "#9dc4b6"];

function PrintedTicket({
  color,
  printCount,
  eventUrl,
}: {
  color: string;
  printCount: number;
  eventUrl?: string;
}) {
  const ticket = useRef<Group>(null);
  const elapsed = useRef(0);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    elapsed.current =
      printCount > 0 &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0
        : 1;
    invalidate();
  }, [invalidate, printCount]);

  useFrame((_, delta) => {
    if (!ticket.current) return;
    elapsed.current = Math.min(
      elapsed.current + Math.min(delta, 0.045) * 1.75,
      1,
    );
    const progress = MathUtils.smoothstep(elapsed.current, 0, 1);
    ticket.current.position.set(
      0.85,
      -0.05 - progress * 0.075,
      1.02 + progress * 0.38,
    );
    ticket.current.rotation.x = -0.13 + progress * 0.15;
    if (elapsed.current < 1) invalidate();
  });

  return (
    <group
      ref={ticket}
      onClick={
        eventUrl
          ? () => window.open(eventUrl, "_blank", "noopener,noreferrer")
          : undefined
      }
    >
      <Block size={[0.72, 0.028, 0.57]} color={ivory} />
      <Block size={[0.14, 0.012, 0.57]} color={color} at={[-0.28, 0.019, 0]} />
      {[0.09, 0.16, 0.21].map((offset) => (
        <Block
          key={offset}
          size={[0.28, 0.01, 0.019]}
          color={wine}
          at={[0.04, 0.02, offset - 0.22]}
        />
      ))}
    </group>
  );
}

export function BoxOfficeModel({
  show,
  printCount,
  eventTitle,
  eventUrl,
}: Pick<
  Extract<ScenePreviewProps, { kind: "box-office" }>,
  "show" | "printCount" | "eventTitle" | "eventUrl"
>) {
  const color = showColors[show % showColors.length];

  return (
    <>
      <Block size={[4.65, 0.17, 2.75]} color="#bf866c" at={[0, -0.79, 0.04]} />
      <Block size={[3.82, 2.46, 1.46]} color="#b75b54" at={[0, 0.49, -0.1]} />
      <Block size={[3.48, 0.64, 0.15]} color={wine} at={[0, -0.35, 0.68]} />
      {[-1.49, -1.33, -1.17, 1.17, 1.33, 1.49].map((x) => (
        <Block
          key={x}
          size={[0.035, 0.51, 0.025]}
          color="#ac6170"
          at={[x, -0.35, 0.77]}
        />
      ))}
      <Block size={[3.33, 1.15, 0.097]} color="#5e3c48" at={[0, 0.85, 0.66]} />
      <Block size={[3.08, 0.95, 0.042]} color="#8e666b" at={[0, 0.85, 0.72]} />
      <Block size={[0.092, 1.15, 0.12]} color={peach} at={[0.46, 0.85, 0.78]} />
      <Block size={[3.35, 0.09, 0.17]} color={peach} at={[0, 1.42, 0.75]} />
      <mesh position={[0.98, 0.93, 0.753]} rotation-z={-0.56}>
        <planeGeometry args={[0.14, 0.85]} />
        <meshBasicMaterial
          color="#ffe8e2"
          transparent
          opacity={0.28}
          depthWrite={false}
        />
      </mesh>
      <Block size={[1.42, 0.62, 0.075]} color={ink} at={[-0.56, 0.85, 0.79]} />
      <Block
        size={[1.27, 0.48, 0.011]}
        color={color}
        at={[-0.56, 0.85, 0.836]}
      />
      <Label
        text={eventTitle ? "NOW SHOWING" : "SHOWPASS"}
        color={ink}
        at={[-0.56, 0.93, 0.848]}
        width={1.08}
        height={0.18}
      />
      <Label
        text={eventTitle ?? "Calgary"}
        color={wine}
        at={[-0.56, 0.76, 0.85]}
        width={1.1}
        height={0.15}
      />
      <Block size={[3.98, 0.15, 0.53]} color={peach} at={[0, 0.22, 0.79]} />
      <Block size={[0.87, 0.19, 0.48]} color={ink} at={[0.85, 0.005, 0.96]} />
      <Block
        size={[0.76, 0.052, 0.015]}
        color="#241b23"
        at={[0.85, -0.018, 1.207]}
      />
      {eventTitle && printCount > 0 && (
        <PrintedTicket
          eventUrl={eventUrl}
          color={color}
          printCount={printCount}
        />
      )}
      <Block size={[4.22, 0.77, 1.92]} color={coral} at={[0, 1.86, -0.04]} />
      <Block size={[4.35, 0.14, 2.02]} color={wine} at={[0, 2.24, -0.04]} />
      <Block size={[3.68, 0.43, 0.055]} color={wine} at={[0, 1.9, 0.95]} />
      <Label
        text="SHOWPASS BOX OFFICE"
        color={ivory}
        at={[0, 1.91, 0.991]}
        width={3.23}
        height={0.31}
      />
      {marqueeBulbs.map((x) => (
        <mesh key={x} position={[x, 1.57, 0.938]}>
          <sphereGeometry args={[0.054, 10, 8]} />
          <meshStandardMaterial
            color={gold}
            emissive={gold}
            emissiveIntensity={eventTitle ? 1.5 : 0.65}
          />
        </mesh>
      ))}
    </>
  );
}
