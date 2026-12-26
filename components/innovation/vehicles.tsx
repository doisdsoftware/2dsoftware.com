import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import explorerLogo from '../../logo/city-explorer.webp';
import { makeTexture, RoundedSlab, type Vec3 } from './objects';

/** Perfil lateral com espessura, centrado na largura. x do desenho = comprimento. */
const Profile: React.FC<{
  draw: (s: THREE.Shape) => void;
  width: number;
  bevel?: number;
  children: React.ReactNode;
}> = ({ draw, width, bevel = 0.035, children }) => {
  const geometry = useMemo(() => {
    const s = new THREE.Shape();
    draw(s);
    const depth = width - bevel * 2;
    const g = new THREE.ExtrudeGeometry(s, {
      depth,
      bevelEnabled: true,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 4,
      curveSegments: 20,
    });
    g.translate(0, 0, -depth / 2);
    g.rotateY(-Math.PI / 2);
    return g;
  }, [draw, width, bevel]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry}>{children}</mesh>;
};

const FRONT = -0.62;
const REAR = 0.6;

const jeepBody = (s: THREE.Shape) => {
  s.moveTo(-1.0, 0.34);
  s.lineTo(-1.02, 0.66);
  s.quadraticCurveTo(-1.0, 0.76, -0.88, 0.78);
  s.lineTo(-0.36, 0.83);
  s.lineTo(0.96, 0.83);
  s.quadraticCurveTo(1.02, 0.82, 1.02, 0.74);
  s.lineTo(1.0, 0.34);
  s.lineTo(REAR + 0.31, 0.34);
  s.absarc(REAR, 0.32, 0.31, 0.06, Math.PI - 0.06, false);
  s.lineTo(FRONT + 0.31, 0.34);
  s.absarc(FRONT, 0.32, 0.31, 0.06, Math.PI - 0.06, false);
  s.closePath();
};

const jeepGlass = (s: THREE.Shape) => {
  s.moveTo(-0.34, 0.82);
  s.lineTo(-0.17, 1.24);
  s.lineTo(0.92, 1.24);
  s.lineTo(0.96, 0.82);
  s.closePath();
};

const Wheel: React.FC<{ position: Vec3; spin: (m: THREE.Group | null) => void }> = ({ position, spin }) => (
  <group ref={spin} position={position}>
    <group rotation={[0, 0, Math.PI / 2]}>
      <mesh>
        <cylinderGeometry args={[0.2, 0.2, 0.2, 28]} />
        <meshStandardMaterial color="#14181f" roughness={0.9} />
      </mesh>
      {[-0.055, 0.055].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.2, 0.052, 10, 28]} />
          <meshStandardMaterial color="#1b2029" roughness={0.92} />
        </mesh>
      ))}
      <mesh>
        <cylinderGeometry args={[0.135, 0.135, 0.225, 20]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.75} roughness={0.28} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} rotation={[0, (i / 5) * Math.PI * 2, 0]} position={[0, 0, 0]}>
          <boxGeometry args={[0.235, 0.232, 0.035]} />
          <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
    </group>
  </group>
);

/** Jipe de passeio. Aponta para -z e tem cerca de 2 unidades de comprimento. */
export const Jeep: React.FC<{ speed: React.MutableRefObject<number>; still: boolean }> = ({ speed, still }) => {
  const wheels = useRef<Array<THREE.Group | null>>([]);
  const body = useRef<THREE.Group>(null);
  const dust = useRef<THREE.Group>(null);
  const logo = useLoader(THREE.TextureLoader, explorerLogo);
  const puff = useMemo(
    () =>
      makeTexture(64, 64, (ctx) => {
        const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, 'rgba(255,255,255,0.9)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 64, 64);
      }),
    []
  );
  useEffect(() => {
    logo.colorSpace = THREE.SRGBColorSpace;
    logo.needsUpdate = true;
  }, [logo]);
  useEffect(() => () => puff.dispose(), [puff]);

  useFrame(({ clock }, delta) => {
    const v = still ? 0 : speed.current;
    const t = clock.elapsedTime;
    wheels.current.forEach((w) => {
      if (w) w.rotation.x -= v * delta * 9;
    });
    if (body.current) {
      const shake = Math.min(1, v);
      body.current.position.y = Math.sin(t * 13) * 0.012 * shake;
      body.current.rotation.z = Math.sin(t * 5.3) * 0.022 * shake;
      body.current.rotation.x = Math.sin(t * 4.1) * 0.014 * shake;
    }
    dust.current?.children.forEach((c, i) => {
      const s = c as THREE.Sprite;
      const k = (t * 1.1 + i / 7) % 1;
      s.position.set((i % 2 ? 0.34 : -0.34) + Math.sin(i * 9) * 0.1, 0.14 + k * 0.4, 0.95 + k * 1.5);
      s.scale.setScalar(0.25 + k * 0.8);
      s.material.opacity = still ? 0 : (1 - k) * 0.42 * Math.min(1, v);
    });
  });

  const paint = <meshStandardMaterial color="#f26a12" roughness={0.28} metalness={0.25} />;
  const dark = <meshStandardMaterial color="#1e2530" roughness={0.6} metalness={0.3} />;
  const chrome = <meshStandardMaterial color="#cbd5e1" roughness={0.25} metalness={0.85} />;

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} renderOrder={2}>
        <planeGeometry args={[1.9, 3]} />
        <meshBasicMaterial map={puff} color="#000000" transparent opacity={0.6} depthWrite={false} />
      </mesh>
      <group ref={body}>
        <Profile draw={jeepBody} width={0.96}>
          {paint}
        </Profile>
        <Profile draw={jeepGlass} width={0.84} bevel={0.02}>
          <meshStandardMaterial color="#0b1b2e" roughness={0.08} metalness={0.7} />
        </Profile>
        {/* Colunas e teto */}
        {[-0.41, 0.41].map((x) => (
          <group key={x}>
            <mesh position={[x, 1.03, -0.26]} rotation={[0.385, 0, 0]}>
              <boxGeometry args={[0.07, 0.47, 0.06]} />
              {paint}
            </mesh>
            {[0.18, 0.58, 0.93].map((z) => (
              <mesh key={z} position={[x, 1.03, z]}>
                <boxGeometry args={[0.07, 0.44, 0.06]} />
                {paint}
              </mesh>
            ))}
          </group>
        ))}
        <group position={[0, 1.27, 0.38]} rotation={[-Math.PI / 2, 0, 0]}>
          <RoundedSlab size={[0.9, 1.2, 0.05]} radius={0.08}>
            <meshStandardMaterial color="#fff7ec" roughness={0.35} />
          </RoundedSlab>
        </group>
        {/* Bagageiro com malas */}
        {[-0.38, 0.38].map((x) => (
          <mesh key={x} position={[x, 1.38, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.98, 8]} />
            {dark}
          </mesh>
        ))}
        {[-0.06, 0.26, 0.58, 0.9].map((z) => (
          <mesh key={z} position={[0, 1.38, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.014, 0.014, 0.76, 8]} />
            {dark}
          </mesh>
        ))}
        <mesh position={[-0.13, 1.48, 0.28]}>
          <boxGeometry args={[0.42, 0.18, 0.36]} />
          <meshStandardMaterial color="#8b5a2b" roughness={0.7} />
        </mesh>
        <mesh position={[0.18, 1.46, 0.68]}>
          <boxGeometry args={[0.36, 0.15, 0.3]} />
          <meshStandardMaterial color="#0f766e" roughness={0.7} />
        </mesh>
        {/* Frente: grade, faróis e para-choque */}
        <mesh position={[0, 0.6, -1.055]}>
          <boxGeometry args={[0.5, 0.2, 0.03]} />
          {dark}
        </mesh>
        {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[i * 0.066, 0.6, -1.074]}>
            <boxGeometry args={[0.026, 0.17, 0.02]} />
            {chrome}
          </mesh>
        ))}
        {[-0.35, 0.35].map((x) => (
          <group key={x} position={[x, 0.61, -1.06]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh>
              <cylinderGeometry args={[0.095, 0.095, 0.05, 24]} />
              {chrome}
            </mesh>
            <mesh position={[0, -0.02, 0]}>
              <cylinderGeometry args={[0.075, 0.075, 0.05, 24]} />
              <meshStandardMaterial color="#fffbe6" emissive="#fff1b8" emissiveIntensity={1.3} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.38, -1.1]}>
          <boxGeometry args={[0.98, 0.1, 0.12]} />
          {dark}
        </mesh>
        <mesh position={[0, 0.38, 1.08]}>
          <boxGeometry args={[0.98, 0.1, 0.1]} />
          {dark}
        </mesh>
        {[-0.41, 0.41].map((x) => (
          <mesh key={x} position={[x, 0.62, 1.05]}>
            <boxGeometry args={[0.09, 0.15, 0.03]} />
            <meshStandardMaterial color="#ef4444" emissive="#b91c1c" emissiveIntensity={0.8} />
          </mesh>
        ))}
        {/* Estepe */}
        <group position={[0, 0.76, 1.13]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.23, 0.23, 0.13, 28]} />
            <meshStandardMaterial color="#1b2029" roughness={0.9} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.13, 0.13, 0.15, 20]} />
            <meshStandardMaterial color="#fff7ec" roughness={0.4} />
          </mesh>
        </group>
        {/* Para-lamas, estribo, retrovisores e emblema */}
        {[-1, 1].map((side) => (
          <group key={side}>
            {[FRONT, REAR].map((z) => (
              <mesh key={z} position={[side * 0.47, 0.32, z]} rotation={[0, Math.PI / 2, 0]}>
                <torusGeometry args={[0.32, 0.045, 10, 24, Math.PI]} />
                {dark}
              </mesh>
            ))}
            <mesh position={[side * 0.5, 0.31, 0]}>
              <boxGeometry args={[0.13, 0.035, 0.56]} />
              {dark}
            </mesh>
            <mesh position={[side * 0.55, 0.95, -0.28]}>
              <boxGeometry args={[0.12, 0.1, 0.04]} />
              {dark}
            </mesh>
            {[-0.2, 0.19].map((z) => (
              <mesh key={z} position={[side * 0.482, 0.6, z]}>
                <boxGeometry args={[0.006, 0.4, 0.012]} />
                <meshStandardMaterial color="#a63f06" />
              </mesh>
            ))}
            <mesh position={[side * 0.487, 0.61, 0]} rotation={[0, (side * Math.PI) / 2, 0]}>
              <planeGeometry args={[0.27, 0.27]} />
              <meshBasicMaterial map={logo} transparent toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>
      {[
        [-0.43, FRONT],
        [0.43, FRONT],
        [-0.43, REAR],
        [0.43, REAR],
      ].map(([x, z], i) => (
        <Wheel key={i} position={[x, 0.25, z]} spin={(m) => (wheels.current[i] = m)} />
      ))}
      <group ref={dust}>
        {Array.from({ length: 7 }).map((_, i) => (
          <sprite key={i}>
            <spriteMaterial map={puff} color="#e7d6b8" transparent depthWrite={false} />
          </sprite>
        ))}
      </group>
    </group>
  );
};

const scooterRear = (s: THREE.Shape) => {
  s.moveTo(0.02, 0.36);
  s.lineTo(0.1, 0.66);
  s.quadraticCurveTo(0.35, 0.78, 0.86, 0.72);
  s.quadraticCurveTo(0.98, 0.6, 0.82, 0.46);
  s.quadraticCurveTo(0.5, 0.28, 0.02, 0.3);
  s.closePath();
};

const scooterFront = (s: THREE.Shape) => {
  s.moveTo(0.04, 0.3);
  s.lineTo(-0.34, 0.3);
  s.quadraticCurveTo(-0.46, 0.34, -0.52, 0.56);
  s.lineTo(-0.62, 0.98);
  s.lineTo(-0.52, 1.0);
  s.lineTo(-0.38, 0.52);
  s.quadraticCurveTo(-0.33, 0.38, -0.22, 0.38);
  s.lineTo(0.04, 0.38);
  s.closePath();
};

/** Moto de entrega com baú. Aponta para -z. */
export const Scooter: React.FC<{ still: boolean }> = ({ still }) => {
  const wheels = useRef<Array<THREE.Group | null>>([]);
  const body = useRef<THREE.Group>(null);
  const label = useMemo(
    () =>
      makeTexture(256, 256, (ctx) => {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 16;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        // Sacola de pedido
        ctx.strokeRect(66, 96, 124, 112);
        ctx.beginPath();
        ctx.arc(128, 96, 34, Math.PI, 0);
        ctx.stroke();
      }),
    []
  );
  useEffect(() => () => label.dispose(), [label]);
  useFrame(({ clock }, delta) => {
    if (still) return;
    wheels.current.forEach((w) => {
      if (w) w.rotation.x -= delta * 9;
    });
    if (body.current) body.current.position.y = Math.sin(clock.elapsedTime * 11) * 0.008;
  });
  const red = <meshStandardMaterial color="#ef4b1f" roughness={0.25} metalness={0.2} />;
  const dark = <meshStandardMaterial color="#1f2937" roughness={0.6} />;
  return (
    <group>
      <group ref={body}>
        <Profile draw={scooterRear} width={0.36} bevel={0.08}>
          {red}
        </Profile>
        <Profile draw={scooterFront} width={0.42} bevel={0.03}>
          {red}
        </Profile>
        <mesh position={[0, 0.8, 0.3]} scale={[1, 0.42, 1.7]}>
          <sphereGeometry args={[0.18, 24, 16]} />
          {dark}
        </mesh>
        <mesh position={[0, 0.72, -0.56]} rotation={[0.24, 0, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.92, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0, 1.13, -0.5]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.025, 0.025, 0.62, 10]} />
          {dark}
        </mesh>
        {[-0.3, 0.3].map((x) => (
          <mesh key={x} position={[x, 1.13, -0.5]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, 0.14, 12]} />
            <meshStandardMaterial color="#0f172a" roughness={0.9} />
          </mesh>
        ))}
        <mesh position={[0, 1.08, -0.6]}>
          <sphereGeometry args={[0.12, 24, 18]} />
          {red}
        </mesh>
        <mesh position={[0, 1.08, -0.69]} scale={[1, 1, 0.45]}>
          <sphereGeometry args={[0.09, 20, 14]} />
          <meshStandardMaterial color="#fffbe6" emissive="#fff1b8" emissiveIntensity={1.1} />
        </mesh>
        <mesh position={[0, 0.27, -0.7]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.27, 0.05, 10, 24, Math.PI]} />
          {red}
        </mesh>
        {/* Baú */}
        <group position={[0, 1.13, 0.72]}>
          <RoundedSlab size={[0.62, 0.6, 0.6]} radius={0.07}>
            <meshStandardMaterial color="#f97316" roughness={0.45} />
          </RoundedSlab>
          <mesh position={[0, 0.17, 0]}>
            <boxGeometry args={[0.67, 0.03, 0.66]} />
            <meshStandardMaterial color="#9a3412" roughness={0.5} />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.335, -0.08, 0]} rotation={[0, (side * Math.PI) / 2, 0]}>
              <planeGeometry args={[0.42, 0.42]} />
              <meshBasicMaterial map={label} transparent toneMapped={false} />
            </mesh>
          ))}
        </group>
      </group>
      {[-0.7, 0.62].map((z, i) => (
        <group key={z} ref={(m) => (wheels.current[i] = m)} position={[0, 0.25, z]}>
          <group rotation={[0, Math.PI / 2, 0]}>
            <mesh>
              <torusGeometry args={[0.19, 0.06, 12, 32]} />
              <meshStandardMaterial color="#14181f" roughness={0.9} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.135, 0.135, 0.09, 24]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.7} roughness={0.3} />
            </mesh>
            {[0, 1, 2, 3, 4].map((k) => (
              <mesh key={k} position={[Math.cos(k * 1.257) * 0.08, Math.sin(k * 1.257) * 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.024, 0.024, 0.1, 12]} />
                <meshStandardMaterial color="#334155" roughness={0.6} />
              </mesh>
            ))}
          </group>
        </group>
      ))}
    </group>
  );
};
