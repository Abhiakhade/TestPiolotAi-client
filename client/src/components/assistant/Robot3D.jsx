// client/src/components/assistant/Robot3D.jsx
import { useCallback, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

const { damp } = THREE.MathUtils;

// Hoisted so Canvas does not receive new objects on every render.
const CAMERA = { position: [0, 0.14, 3.25], fov: 36 };
const GL_OPTIONS = {
  alpha: true,
  antialias: true,
  powerPreference: "high-performance",
};
const DPR = [1, 1.75];

const BLINK_CLOSE_SECONDS = 0.125;
const BLINK_MIN_GAP = 2.4;
const BLINK_RANDOM_GAP = 3.2;
const EYE_CLOSED_SCALE = 0.06;

function nextBlinkAfter(time) {
  return time + BLINK_MIN_GAP + Math.random() * BLINK_RANDOM_GAP;
}

function createMaterials() {
  return {
    armor: new THREE.MeshPhysicalMaterial({
      color: "#1b2240",
      metalness: 0.78,
      roughness: 0.22,
      clearcoat: 0.9,
      clearcoatRoughness: 0.14,
    }),
    darkMetal: new THREE.MeshStandardMaterial({
      color: "#0e1326",
      metalness: 0.88,
      roughness: 0.34,
    }),
    accentTrim: new THREE.MeshStandardMaterial({
      color: "#312e81",
      metalness: 0.7,
      roughness: 0.28,
    }),
    cyanGlow: new THREE.MeshStandardMaterial({
      color: "#67e8f9",
      emissive: "#22d3ee",
      emissiveIntensity: 2.2,
      roughness: 0.15,
      toneMapped: false,
    }),
    indigoGlow: new THREE.MeshStandardMaterial({
      color: "#818cf8",
      emissive: "#6366f1",
      emissiveIntensity: 1.6,
      roughness: 0.25,
    }),
  };
}

function RobotMesh({
  isOpen,
  isHovered,
  isTyping,
  pulseAck,
  paused,
  reducedMotion,
}) {
  const rootRef = useRef(null);
  const headRef = useRef(null);
  const leftArmRef = useRef(null);
  const rightArmRef = useRef(null);
  const eyesRef = useRef(null);
  const leftEyeMatRef = useRef(null);
  const rightEyeMatRef = useRef(null);
  const chestBarRef = useRef(null);
  const shadowRef = useRef(null);

  const pointerRef = useRef({ x: 0, y: 0 });
  const gesturePhaseRef = useRef(0);
  const ackBoostRef = useRef(0);
  // Blink timing lives in the frame loop, so it stops with `paused` and
  // never schedules timers or triggers React re-renders.
  const blinkRef = useRef({ nextAt: null, closeUntil: -1 });

  const materials = useMemo(createMaterials, []);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  useEffect(() => {
    if (pulseAck > 0) ackBoostRef.current = 1;
  }, [pulseAck]);

  useEffect(() => {
    const onMove = (e) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      pointerRef.current = { x: nx, y: ny };
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, rawDelta) => {
    if (paused) return;

    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const motion = !reducedMotion;
    const pointer = pointerRef.current;

    ackBoostRef.current = damp(ackBoostRef.current, 0, 3.5, delta);

    // Float and root motion
    const floatAmp = motion ? (isHovered ? 0.15 : 0.1) : 0;
    const floatY = Math.sin(t * 1.7) * floatAmp;

    if (rootRef.current) {
      const root = rootRef.current;
      root.position.y = damp(root.position.y, floatY - 0.06, 4.5, delta);

      const targetYaw =
        (isOpen ? -0.26 : 0.14) + (motion ? pointer.x * 0.24 : 0);
      root.rotation.y = damp(root.rotation.y, targetYaw, 3.5, delta);

      const targetScale = isHovered ? 1.13 : 1.07;
      root.scale.setScalar(damp(root.scale.x, targetScale, 6, delta));
    }

    // Head: look toward the pointer, nod on acknowledgement
    if (headRef.current) {
      const head = headRef.current;
      const nod = ackBoostRef.current * 0.22;
      const targetX =
        (motion ? -pointer.y * 0.18 + Math.sin(t * 1.15) * 0.04 : 0) + nod;
      const targetY = motion ? pointer.x * 0.3 + Math.cos(t * 0.85) * 0.07 : 0;
      head.rotation.x = damp(head.rotation.x, targetX, 5, delta);
      head.rotation.y = damp(head.rotation.y, targetY, 5, delta);
    }

    // Arms
    gesturePhaseRef.current += delta * (isTyping ? 5.8 : 1.15);
    const wave = motion ? Math.sin(gesturePhaseRef.current) : 0;
    const occasionalWave =
      motion && !isTyping && Math.sin(t * 0.42) > 0.88
        ? Math.sin(t * 9.5) * 0.38
        : 0;

    if (leftArmRef.current) {
      const target = 0.24 + (isTyping ? wave * 0.22 : wave * 0.08);
      leftArmRef.current.rotation.z = damp(
        leftArmRef.current.rotation.z,
        target,
        5,
        delta,
      );
    }
    if (rightArmRef.current) {
      const target = -0.24 - (isTyping ? -wave * 0.22 : occasionalWave);
      rightArmRef.current.rotation.z = damp(
        rightArmRef.current.rotation.z,
        target,
        5,
        delta,
      );
    }

    // Eye glow (a light effect, so it runs even with reduced motion)
    const glow = isTyping
      ? 2.4 + Math.sin(t * 11) * 0.75
      : 1.9 + Math.sin(t * 2.5) * 0.35 + ackBoostRef.current * 0.8;
    if (leftEyeMatRef.current) leftEyeMatRef.current.emissiveIntensity = glow;
    if (rightEyeMatRef.current) rightEyeMatRef.current.emissiveIntensity = glow;

    // Blink
    const blink = blinkRef.current;
    if (motion) {
      if (blink.nextAt === null) blink.nextAt = nextBlinkAfter(t);
      if (t >= blink.nextAt) {
        blink.closeUntil = t + BLINK_CLOSE_SECONDS;
        blink.nextAt = nextBlinkAfter(blink.closeUntil);
      }
    }
    if (eyesRef.current) {
      eyesRef.current.scale.y =
        motion && t < blink.closeUntil ? EYE_CLOSED_SCALE : 1;
    }

    // Chest indicator
    if (chestBarRef.current) {
      const target = isTyping ? 0.75 + Math.abs(Math.sin(t * 6)) * 0.45 : 1;
      chestBarRef.current.scale.x = damp(
        chestBarRef.current.scale.x,
        target,
        8,
        delta,
      );
    }

    // Ground shadow shrinks as the robot rises
    if (shadowRef.current) {
      const s = 1 - floatY * 0.6;
      shadowRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <>
      {/* Grounded glow shadow */}
      <mesh
        ref={shadowRef}
        position={[0, -1.06, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[0.62, 32]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.42} />
      </mesh>

      <group ref={rootRef} position={[0, -0.06, 0]} scale={1.07}>
        {/* Orbital ring */}
        <mesh position={[0, -0.92, 0]} rotation={[Math.PI / 2.15, 0, 0]}>
          <torusGeometry args={[0.72, 0.024, 12, 48]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#6366f1"
            emissiveIntensity={1.35}
            transparent
            opacity={0.65}
          />
        </mesh>

        {/* Torso */}
        <mesh material={materials.armor} position={[0, -0.34, 0]}>
          <capsuleGeometry args={[0.41, 0.4, 12, 24]} />
        </mesh>
        <mesh material={materials.accentTrim} position={[0, -0.32, 0.36]}>
          <boxGeometry args={[0.46, 0.22, 0.12]} />
        </mesh>
        <mesh
          ref={chestBarRef}
          material={materials.cyanGlow}
          position={[0, -0.32, 0.43]}
        >
          <boxGeometry args={[0.26, 0.055, 0.03]} />
        </mesh>

        {/* Neck */}
        <mesh material={materials.darkMetal} position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.14, 0.19, 0.2, 16]} />
        </mesh>

        {/* Head */}
        <group ref={headRef} position={[0, 0.62, 0]}>
          <mesh material={materials.armor}>
            <sphereGeometry args={[0.55, 32, 32]} />
          </mesh>

          {/* Ear pods */}
          <mesh
            material={materials.accentTrim}
            position={[-0.56, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.15, 0.15, 0.12, 16]} />
          </mesh>
          <mesh material={materials.cyanGlow} position={[-0.63, 0, 0]}>
            <sphereGeometry args={[0.045, 12, 12]} />
          </mesh>
          <mesh
            material={materials.accentTrim}
            position={[0.56, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.15, 0.15, 0.12, 16]} />
          </mesh>
          <mesh material={materials.cyanGlow} position={[0.63, 0, 0]}>
            <sphereGeometry args={[0.045, 12, 12]} />
          </mesh>

          {/* Visor */}
          <mesh material={materials.darkMetal} position={[0, 0.02, 0.37]}>
            <boxGeometry args={[0.74, 0.34, 0.32]} />
          </mesh>

          {/* Eyes (scaled vertically by the blink logic in useFrame) */}
          <group ref={eyesRef} position={[0, 0.04, 0.54]}>
            <mesh position={[-0.18, 0, 0]}>
              <capsuleGeometry args={[0.068, 0.08, 8, 16]} />
              <meshStandardMaterial
                ref={leftEyeMatRef}
                color="#67e8f9"
                emissive="#22d3ee"
                emissiveIntensity={2.1}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0.18, 0, 0]}>
              <capsuleGeometry args={[0.068, 0.08, 8, 16]} />
              <meshStandardMaterial
                ref={rightEyeMatRef}
                color="#67e8f9"
                emissive="#22d3ee"
                emissiveIntensity={2.1}
                toneMapped={false}
              />
            </mesh>
          </group>

          {/* Antenna */}
          <mesh material={materials.darkMetal} position={[0, 0.63, 0]}>
            <cylinderGeometry args={[0.026, 0.036, 0.23, 12]} />
          </mesh>
          <mesh material={materials.indigoGlow} position={[0, 0.77, 0]}>
            <sphereGeometry args={[0.082, 16, 16]} />
          </mesh>
        </group>

        {/* Left arm */}
        <group ref={leftArmRef} position={[-0.56, -0.2, 0]}>
          <mesh material={materials.accentTrim}>
            <sphereGeometry args={[0.15, 16, 16]} />
          </mesh>
          <mesh material={materials.darkMetal} position={[0, -0.26, 0]}>
            <capsuleGeometry args={[0.082, 0.23, 8, 16]} />
          </mesh>
          <mesh material={materials.cyanGlow} position={[0, -0.47, 0]}>
            <sphereGeometry args={[0.085, 16, 16]} />
          </mesh>
        </group>

        {/* Right arm */}
        <group ref={rightArmRef} position={[0.56, -0.2, 0]}>
          <mesh material={materials.accentTrim}>
            <sphereGeometry args={[0.15, 16, 16]} />
          </mesh>
          <mesh material={materials.darkMetal} position={[0, -0.26, 0]}>
            <capsuleGeometry args={[0.082, 0.23, 8, 16]} />
          </mesh>
          <mesh material={materials.cyanGlow} position={[0, -0.47, 0]}>
            <sphereGeometry args={[0.085, 16, 16]} />
          </mesh>
        </group>
      </group>
    </>
  );
}

export default function Robot3D({
  isOpen = false,
  isHovered = false,
  isTyping = false,
  pulseAck = 0,
  paused = false,
  reducedMotion = false,
  onContextLost,
}) {
  // Keep the latest callback without re-attaching the DOM listener.
  const onContextLostRef = useRef(onContextLost);
  useEffect(() => {
    onContextLostRef.current = onContextLost;
  }, [onContextLost]);

  const canvasElRef = useRef(null);

  const handleContextLost = useCallback((e) => {
    // Preventing default lets the browser try to restore the context.
    e.preventDefault();
    onContextLostRef.current?.();
  }, []);

  const handleCreated = useCallback(
    ({ gl }) => {
      const canvas = gl.domElement;
      canvasElRef.current = canvas;
      canvas.addEventListener("webglcontextlost", handleContextLost);
    },
    [handleContextLost],
  );

  useEffect(() => {
    return () => {
      canvasElRef.current?.removeEventListener(
        "webglcontextlost",
        handleContextLost,
      );
    };
  }, [handleContextLost]);

  return (
    <Canvas
      aria-hidden="true"
      dpr={DPR}
      camera={CAMERA}
      gl={GL_OPTIONS}
      frameloop={paused ? "demand" : "always"}
      onCreated={handleCreated}
      className="h-full w-full pointer-events-none"
    >
      <ambientLight intensity={0.58} color="#a5b4fc" />
      <directionalLight position={[3, 4, 4]} intensity={1.9} color="#e0f2fe" />
      <pointLight position={[-2.5, 1.2, 2]} intensity={1.7} color="#6366f1" />
      <pointLight position={[0, -1.2, 1.5]} intensity={1.2} color="#22d3ee" />

      <Environment resolution={128} frames={1}>
        <Lightformer
          form="ring"
          intensity={1.5}
          color="#818cf8"
          position={[0, 4, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={8}
        />
        <Lightformer
          form="circle"
          intensity={2.1}
          color="#38bdf8"
          position={[4, 1, 3]}
          scale={3}
        />
      </Environment>

      <RobotMesh
        isOpen={isOpen}
        isHovered={isHovered}
        isTyping={isTyping}
        pulseAck={pulseAck}
        paused={paused}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}
