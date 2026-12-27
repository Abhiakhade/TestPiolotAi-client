import { memo, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Check WebGL support
function isWebGLAvailable() {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

// Robot face texture
function createFaceTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Eyes
  ctx.fillStyle = "#67e8f9";
  ctx.shadowColor = "#22d3ee";
  ctx.shadowBlur = 14;

  ctx.beginPath();
  ctx.ellipse(76, 45, 14, 19, 0, 0, Math.PI * 2);
  ctx.ellipse(180, 45, 14, 19, 0, 0, Math.PI * 2);
  ctx.fill();

  // Smile
  ctx.strokeStyle = "#67e8f9";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(128, 65, 25, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  return texture;
}

// Robot
function Robot({ isOpen, isThinking, isPaused }) {
  const root = useRef();
  const head = useRef();
  const leftArm = useRef();
  const rightArm = useRef();
  const antenna = useRef();

  const pointer = useRef({ x: 0, y: 0 });

  const materials = useMemo(() => {
    const faceTexture = createFaceTexture();

    return {
      faceTexture,
      shell: new THREE.MeshPhysicalMaterial({
        color: "#9d92f5",
        roughness: 0.25,
        metalness: 0.08,
        clearcoat: 0.9,
      }),
      trim: new THREE.MeshPhysicalMaterial({
        color: "#7669de",
        roughness: 0.3,
        metalness: 0.15,
      }),
      visor: new THREE.MeshPhysicalMaterial({
        color: "#151933",
        roughness: 0.12,
        metalness: 0.35,
        clearcoat: 1,
      }),
      glow: new THREE.MeshStandardMaterial({
        color: "#67e8f9",
        emissive: "#22d3ee",
        emissiveIntensity: 1.5,
      }),
      face: new THREE.MeshBasicMaterial({
        map: faceTexture,
        transparent: true,
        depthWrite: false,
      }),
    };
  }, []);

  // Pointer tracking
  useEffect(() => {
    const handlePointerMove = (event) => {
      const width = window.innerWidth || 1;
      const height = window.innerHeight || 1;

      pointer.current.x = THREE.MathUtils.clamp(
        (event.clientX / width) * 2 - 1,
        -1,
        1,
      );

      pointer.current.y = THREE.MathUtils.clamp(
        (event.clientY / height) * 2 - 1,
        -1,
        1,
      );
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, []);

  // Clean up materials
  useEffect(() => {
    return () => {
      Object.values(materials).forEach((item) => item?.dispose());
    };
  }, [materials]);

  // Animation
  useFrame((state, delta) => {
    if (isPaused) return;

    const time = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.04);

    const px = pointer.current.x;
    const py = pointer.current.y;

    if (root.current) {
      root.current.position.y = THREE.MathUtils.damp(
        root.current.position.y,
        (isOpen ? -0.1 : -0.18) + Math.sin(time * 2) * 0.045,
        5,
        dt,
      );

      root.current.rotation.y = THREE.MathUtils.damp(
        root.current.rotation.y,
        px * 0.2,
        4,
        dt,
      );
    }

    if (head.current) {
      head.current.rotation.x = THREE.MathUtils.damp(
        head.current.rotation.x,
        isThinking ? Math.sin(time * 7) * 0.08 : -py * 0.12,
        5,
        dt,
      );

      head.current.rotation.y = THREE.MathUtils.damp(
        head.current.rotation.y,
        px * 0.25,
        5,
        dt,
      );
    }

    if (leftArm.current) {
      leftArm.current.rotation.z = 0.4 + Math.sin(time * 2) * 0.04;
    }

    if (rightArm.current) {
      rightArm.current.rotation.z =
        (isOpen ? -1 : -1.15) + Math.sin(time * (isThinking ? 8 : 3)) * 0.18;
    }

    if (antenna.current) {
      const pulse = 1 + Math.sin(time * 4) * 0.1;
      antenna.current.scale.setScalar(isThinking ? pulse * 1.2 : pulse);
    }

    materials.glow.emissiveIntensity = isThinking
      ? 2 + Math.sin(time * 8) * 0.5
      : 1.5;
  });

  const m = materials;

  return (
    <group ref={root} position={[0, -0.18, 0]} scale={0.82}>
      {/* Body */}
      <mesh position={[0, -0.46, 0]} material={m.shell}>
        <capsuleGeometry args={[0.42, 0.34, 8, 20]} />
      </mesh>

      {/* Arms */}
      <group ref={leftArm} position={[-0.52, -0.32, 0]}>
        <mesh position={[0, -0.24, 0]} material={m.shell}>
          <capsuleGeometry args={[0.14, 0.24, 6, 12]} />
        </mesh>
      </group>

      <group
        ref={rightArm}
        position={[0.52, -0.32, 0]}
        rotation={[0, 0, -1.15]}
      >
        <mesh position={[0, -0.24, 0]} material={m.shell}>
          <capsuleGeometry args={[0.14, 0.24, 6, 12]} />
        </mesh>
      </group>

      {/* Head */}
      <group ref={head} position={[0, 0.44, 0]}>
        <mesh material={m.shell}>
          <capsuleGeometry args={[0.54, 0.26, 10, 24]} />
        </mesh>

        {/* Ears */}
        {[-0.64, 0.64].map((x) => (
          <mesh
            key={x}
            position={[x, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
            material={m.trim}
          >
            <cylinderGeometry args={[0.2, 0.2, 0.16, 16]} />
          </mesh>
        ))}

        {/* Antenna */}
        <mesh ref={antenna} position={[0, 0.86, 0]} material={m.glow}>
          <sphereGeometry args={[0.085, 16, 16]} />
        </mesh>

        {/* Visor */}
        <mesh
          position={[0, 0.02, 0.45]}
          scale={[1.05, 0.72, 0.35]}
          material={m.visor}
        >
          <sphereGeometry args={[0.44, 24, 20]} />
        </mesh>

        {/* Face */}
        <mesh position={[0, 0.02, 0.61]} material={m.face}>
          <planeGeometry args={[0.74, 0.37]} />
        </mesh>
      </group>
    </group>
  );
}

// Simple fallback
function RobotFallback({ onToggle, isOpen }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isOpen ? "Close AI assistant" : "Open AI assistant"}
      className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-violet-300 to-violet-600 shadow-lg transition-transform hover:scale-105"
    >
      <span className="text-3xl" aria-hidden="true">
        🤖
      </span>
    </button>
  );
}

// Main component
const Robot3D = memo(function Robot3D({
  isOpen = false,
  isThinking = false,
  isPaused = false,
  onToggle,
}) {
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    setWebglReady(isWebGLAvailable());
  }, []);

  if (!webglReady) {
    return <RobotFallback onToggle={onToggle} isOpen={isOpen} />;
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={isOpen ? "Close AI assistant" : "Open AI assistant"}
      aria-expanded={isOpen}
      onClick={onToggle}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onToggle?.();
        }
      }}
      className="h-full w-full cursor-pointer outline-none"
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.15, 3.6], fov: 36 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        }}
        frameloop={isPaused ? "never" : "always"}
      >
        <ambientLight intensity={0.9} />

        <directionalLight
          position={[3, 4, 3]}
          intensity={1.5}
          color="#fffbeb"
        />

        <directionalLight
          position={[-3, 2, -2]}
          intensity={0.7}
          color="#c4b5fd"
        />

        <Robot isOpen={isOpen} isThinking={isThinking} isPaused={isPaused} />
      </Canvas>
    </div>
  );
});

export default Robot3D;
