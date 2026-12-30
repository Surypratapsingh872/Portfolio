import { useMemo, useRef, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function CrimsonParticles() {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 420;

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const c1 = new THREE.Color('#ff2e55');
    const c2 = new THREE.Color('#881337');
    const c3 = new THREE.Color('#f5f2f3');

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 18;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 11;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 2;

      const pick = Math.random();
      const chosen = pick > 0.78 ? c3 : pick > 0.35 ? c1 : c2;
      col[i * 3] = chosen.r;
      col[i * 3 + 1] = chosen.g;
      col[i * 3 + 2] = chosen.b;
    }
    return { positions: pos, colors: col };
  }, []);

  useFrame((state, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;
    pts.rotation.y += delta * 0.025;
    pts.rotation.x = THREE.MathUtils.lerp(pts.rotation.x, state.pointer.y * 0.08, 0.04);
    pts.rotation.z = THREE.MathUtils.lerp(pts.rotation.z, -state.pointer.x * 0.05, 0.04);
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.052}
        vertexColors
        transparent
        opacity={0.72}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export function HeroCanvas3D() {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSmall = window.innerWidth < 640;
    if (!reduced && !isSmall) {
      setAllowed(true);
    }
  }, []);

  if (!allowed) {
    return (
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden opacity-60"
        aria-hidden="true"
      >
        <div className="absolute -right-24 top-12 h-80 w-80 rounded-full bg-[#e11d48]/18 blur-[110px]" />
        <div className="absolute -left-24 bottom-12 h-80 w-80 rounded-full bg-[#881337]/25 blur-[120px]" />
      </div>
    );
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-0 opacity-85" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 7], fov: 55 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
      >
        <CrimsonParticles />
      </Canvas>
    </div>
  );
}
