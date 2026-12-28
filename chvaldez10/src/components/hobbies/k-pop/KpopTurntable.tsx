import { useFirstFrame } from "@/components/ui/useFirstFrame";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Color, MathUtils, type Group, type ShaderMaterial } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const recordRadius = 1.45;
const radiansPerSecond = (2 * Math.PI * (100 / 3)) / 60;
const transferSeconds = 1.65;
const alignedAt = 0.46;
const seatedAt = 0.8;
const hoveringRecord: [number, number, number] = [0.32, 0.2, 0.64];
const hoveringPitch = -0.13;
const seatedRecord: [number, number, number] = [0, 0, 0.01];

const vertexShader = `
  varying vec2 recordPosition;
  void main() {
    recordPosition = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform vec3 tint;
  uniform float rotation;
  varying vec2 recordPosition;
  void main() {
    float radius = length(recordPosition);
    float angle = atan(recordPosition.y, recordPosition.x);
    float groovePhase = radius * 310.0;
    float grooveDetail = 1.0 - smoothstep(0.65, 2.2, fwidth(groovePhase));
    float grooves = 0.5 + 0.5 * cos(groovePhase) * grooveDetail;
    float bands = smoothstep(0.92, 0.99, cos(radius * 41.0));
    float sheen = pow(0.5 + 0.5 * cos((angle + rotation) * 2.0 - 0.5), 7.0);
    vec3 surface = tint * (0.94 + grooves * 0.08 - bands * 0.07);
    surface = mix(surface, vec3(1.0), 0.16 * sheen);
    surface *= 1.0 - 0.12 * smoothstep(1.40, 1.45, radius);
    gl_FragColor = vec4(surface, 1.0);
    #include <colorspace_fragment>
  }
`;

const shadowShader = `
  varying vec2 recordPosition;
  void main() {
    float distanceFromCenter = length(recordPosition / vec2(2.4, 2.12));
    float opacity = 0.52 * (1.0 - smoothstep(0.32, 1.0, distanceFromCenter));
    gl_FragColor = vec4(0.01, 0.008, 0.015, opacity);
    #include <colorspace_fragment>
  }
`;

const armLength = 1.54;
const restingAngle = -1.48;
const playingAngle = -1.9;

function Tonearm({ insertion }: { insertion: RefObject<number> }) {
  const arm = useRef<Group>(null);
  useFrame(() => {
    if (!arm.current) return;
    const swing = MathUtils.smoothstep(insertion.current, seatedAt, 1);
    arm.current.rotation.z = MathUtils.lerp(restingAngle, playingAngle, swing);
    arm.current.rotation.y = -Math.sin(Math.PI * swing) * 0.045;
  });

  return (
    <group position={[1.62, 1.04, 0.07]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.08, 24]} />
        <meshStandardMaterial color="#212125" roughness={0.5} />
      </mesh>
      <group ref={arm} rotation={[0, 0, restingAngle]}>
        <mesh position={[armLength / 2, 0, 0.035]}>
          <boxGeometry args={[armLength, 0.055, 0.055]} />
          <meshStandardMaterial
            color="#b8b5bf"
            metalness={0.55}
            roughness={0.33}
          />
        </mesh>
        <mesh position={[armLength - 0.05, 0, 0.02]}>
          <boxGeometry args={[0.22, 0.115, 0.075]} />
          <meshStandardMaterial color="#242127" roughness={0.5} />
        </mesh>
        <mesh position={[armLength, 0, -0.045]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 0.05, 8]} />
          <meshStandardMaterial color="#b8b5bf" />
        </mesh>
      </group>
    </group>
  );
}

export default function KpopTurntable({
  color,
  labelColor,
  engaged,
  inView,
  onEjected,
  onReady,
}: {
  color: string;
  labelColor: string;
  engaged: boolean;
  inView: boolean;
  onEjected?: () => void;
  onReady: (ready: boolean) => void;
}) {
  const record = useRef<Group>(null);
  const recordMaterial = useRef<ShaderMaterial>(null);
  const speed = useRef(0);
  const insertion = useRef(0);
  const deck = useMemo(
    () => new RoundedBoxGeometry(3.6, 3.2, 0.22, 3, 0.09),
    [],
  );
  const uniforms = useMemo(
    () => ({
      tint: { value: new Color(color) },
      rotation: { value: 0 },
    }),
    [color],
  );

  useFirstFrame(onReady);
  useEffect(() => () => onReady(false), [onReady]);
  useEffect(() => () => deck.dispose(), [deck]);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    invalidate();
  }, [invalidate, engaged, inView, onEjected]);
  useFrame(({ invalidate }, delta) => {
    if (!record.current) return;
    const step = Math.min(delta, 0.1);
    const targetInsertion =
      engaged && (inView || insertion.current > 0) ? 1 : 0;
    if (insertion.current !== targetInsertion) {
      // Keep the playback-triggered transfer in both motion settings.
      insertion.current = MathUtils.clamp(
        insertion.current + (targetInsertion ? step : -step) / transferSeconds,
        0,
        1,
      );
      // Lift clear of the spindle before sliding sideways on the reverse trip.
      const slide = MathUtils.smoothstep(insertion.current, 0, alignedAt);
      const lower = MathUtils.smoothstep(
        insertion.current,
        alignedAt,
        seatedAt,
      );
      record.current.position.set(
        MathUtils.lerp(hoveringRecord[0], seatedRecord[0], slide),
        MathUtils.lerp(hoveringRecord[1], seatedRecord[1], slide),
        MathUtils.lerp(hoveringRecord[2], seatedRecord[2], lower),
      );
      record.current.rotation.x = (1 - slide) * hoveringPitch;
      invalidate();
    }
    const targetSpeed =
      engaged && inView && insertion.current >= seatedAt ? radiansPerSecond : 0;
    const next = MathUtils.damp(
      speed.current,
      targetSpeed,
      targetSpeed ? 8 : 11,
      step,
    );
    speed.current = next < 0.015 ? 0 : next;
    const ejected = !engaged && insertion.current === 0 && speed.current === 0;
    record.current.rotation.z = ejected
      ? 0
      : record.current.rotation.z - speed.current * step;
    if (recordMaterial.current) {
      recordMaterial.current.uniforms.rotation.value =
        record.current.rotation.z;
    }
    if (speed.current > 0) invalidate();
    if (ejected) onEjected?.();
  });

  return (
    <group
      rotation={[-Math.PI / 2, 0, -0.12]}
      position={[0.93, -0.85, 0.54]}
      scale={0.82}
    >
      <mesh position={[0.16, -0.06, -0.34]}>
        <planeGeometry args={[4.8, 4.24]} />
        <shaderMaterial
          vertexShader={vertexShader}
          fragmentShader={shadowShader}
          transparent
          depthWrite={false}
        />
      </mesh>
      <mesh geometry={deck} position={[0.15, 0, -0.2]}>
        <meshStandardMaterial
          color="#5a535b"
          roughness={0.65}
          metalness={0.22}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[1.65, -1.21, -0.075]}>
        <cylinderGeometry args={[0.09, 0.09, 0.03, 24]} />
        <meshStandardMaterial color="#28242a" roughness={0.7} />
      </mesh>
      <mesh position={[1.43, -1.21, -0.084]}>
        <circleGeometry args={[0.025, 12]} />
        <meshBasicMaterial color={engaged ? labelColor : "#6f6773"} />
      </mesh>
      <mesh position={[0, 0, -0.07]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.49, 1.49, 0.1, 96]} />
        <meshStandardMaterial
          color="#4e4751"
          metalness={0.55}
          roughness={0.38}
        />
      </mesh>
      <group
        ref={record}
        position={hoveringRecord}
        rotation={[hoveringPitch, 0, 0]}
      >
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.013]}>
          <cylinderGeometry
            args={[recordRadius, recordRadius, 0.024, 96, 1, true]}
          />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
        <mesh>
          <ringGeometry args={[0.49, recordRadius, 96]} />
          <shaderMaterial
            ref={recordMaterial}
            vertexShader={vertexShader}
            fragmentShader={fragmentShader}
            uniforms={uniforms}
          />
        </mesh>
        <mesh position={[0, 0, 0.005]}>
          <ringGeometry args={[0.035, 0.49, 64]} />
          <meshBasicMaterial color={labelColor} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.25, 0.01]}>
          <planeGeometry args={[0.46, 0.075]} />
          <meshStandardMaterial color="#211a25" roughness={0.8} />
        </mesh>
        <mesh position={[0, -0.18, 0.01]}>
          <planeGeometry args={[0.25, 0.035]} />
          <meshStandardMaterial color="#211a25" roughness={0.8} />
        </mesh>
      </group>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.055]}>
        <cylinderGeometry args={[0.035, 0.035, 0.09, 24]} />
        <meshStandardMaterial
          color="#e2dce7"
          metalness={0.6}
          roughness={0.25}
        />
      </mesh>
      <Tonearm insertion={insertion} />
    </group>
  );
}
