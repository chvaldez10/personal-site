"use client";

import { Canvas } from "@react-three/fiber";
import { useFirstFrame } from "@/components/ui/useFirstFrame";
import CheckInVenue, { type VenueProps } from "./CheckInVenue";
import { venueFov } from "./scenario";

const camera = {
  fov: venueFov,
  position: [0, 0, 0] as [number, number, number],
  near: 0.1,
  far: 40,
};

function FirstFrame({ onReady }: { onReady: (ready: boolean) => void }) {
  useFirstFrame(onReady);
  return null;
}

export default function CheckInCanvas({
  onReady,
  animate,
  ...venue
}: VenueProps & {
  onReady: (ready: boolean) => void;
}) {
  return (
    <Canvas
      camera={camera}
      frameloop={animate ? "always" : "demand"}
      dpr={[1, 2]}
      gl={{ alpha: false, antialias: false, powerPreference: "low-power" }}
      resize={{ scroll: false }}
    >
      <CheckInVenue {...venue} animate={animate} />
      <FirstFrame onReady={onReady} />
    </Canvas>
  );
}
