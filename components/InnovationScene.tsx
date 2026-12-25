import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { prefersReducedMotion } from '../utils/motion';

type Vec3 = [number, number, number];

/** `narrow` diz quanto a câmera recua em telas estreitas. Enquadramento de cada capítulo, na mesma ordem de INNOVATIONS (constants/innovations.ts). */
const SHOTS: { pos: Vec3; target: Vec3; narrow?: number }[] = [
  { pos: [0.6, 8.2, 12.6], target: [0.2, 0.7, 0], narrow: 1.35 }, // mapa do Convention
  { pos: [2.2, 3.3, 5.0], target: [1.1, 1.75, -0.4] }, // Clube de Vantagens
  { pos: [-6.4, 7.0, 10.6], target: [-0.3, 0.8, 0], narrow: 1.35 }, // City Explorer
  { pos: [-5.8, 3.7, 8.6], target: [-3.5, 2.3, 2.6] }, // AgendaGuia
  { pos: [6.2, 3.9, 9.2], target: [4.0, 2.55, 2.4] }, // PDV
  { pos: [0.6, 4.3, 10.6], target: [0, 2.4, 4.4] }, // Finanças e ponto
];

const CONVENTION = 0;
const CLUB = 1;
const EXPLORER = 2;
const AGENDA = 3;
const PDV = 4;
const FINANCE = 5;

type Place = { name: string; x: number; z: number; label?: boolean };

/** Posições aproximadas: é uma representação artística da cidade, não um mapa de navegação. */
const PLACES: Place[] = [
  { name: 'Abernéssia', x: -2.1, z: 1.25, label: true },
  { name: 'Jaguaribe', x: -0.6, z: 0.45, label: true },
  { name: 'Capivari', x: 0.95, z: -0.4, label: true },
  { name: 'Horto Florestal', x: 3.9, z: -2.0, label: true },
  { name: 'Pico do Itapeva', x: 2.6, z: 2.5, label: true },
  { name: 'Pedra do Baú', x: -4.6, z: -1.9, label: true },
];

const PARTNERS: Place[] = [
  { name: '', x: -1.6, z: 0.4 },
  { name: '', x: -2.7, z: 0.6 },
  { name: '', x: 0.2, z: 0.9 },
  { name: '', x: 0.4, z: -1.2 },
  { name: '', x: 1.8, z: -0.9 },
  { name: '', x: 1.7, z: 0.5 },
  { name: '', x: 2.8, z: -1.0 },
  { name: '', x: -0.9, z: -0.8 },
];

const PEAKS: [number, number, number, number][] = [
  // x, z, altura, largura
  [2.6, 2.5, 1.55, 1.15],
  [-4.6, -1.9, 1.75, 0.62],
  [-3.9, -2.5, 0.95, 0.75],
  [-1.4, -3.3, 1.15, 1.35],
  [1.6, -3.6, 1.25, 1.25],
  [4.6, 0.6, 0.95, 1.1],
  [-3.6, 3.4, 0.95, 1.3],
  [0.1, 3.7, 0.85, 1.25],
];

const RADIUS = 6.6;

function hash(x: number, z: number) {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function noise(x: number, z: number) {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const u = THREE.MathUtils.smoothstep(x - xi, 0, 1);
  const v = THREE.MathUtils.smoothstep(z - zi, 0, 1);
  return THREE.MathUtils.lerp(
    THREE.MathUtils.lerp(hash(xi, zi), hash(xi + 1, zi), u),
    THREE.MathUtils.lerp(hash(xi, zi + 1), hash(xi + 1, zi + 1), u),
    v
  );
}

/** Distância ao vale que liga as três vilas. */
function valleyDistance(x: number, z: number) {
  const ax = -2.6, az = 1.5, bx = 1.9, bz = -0.9;
  const t = THREE.MathUtils.clamp(
    ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2),
    0,
    1
  );
  return Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az));
}

function heightAt(x: number, z: number) {
  let h = 0.18 + noise(x * 0.9 + 9, z * 0.9 + 4) * 0.5 + noise(x * 2.3, z * 2.3) * 0.2;
  for (const [px, pz, ph, pw] of PEAKS) {
    h += ph * Math.exp(-((x - px) ** 2 + (z - pz) ** 2) / (2 * pw * pw * 0.55));
  }
  h *= 0.25 + 0.75 * THREE.MathUtils.smoothstep(valleyDistance(x, z), 0.35, 1.7);
  return h * (1 - THREE.MathUtils.smoothstep(Math.hypot(x, z), RADIUS - 1.5, RADIUS));
}

function makeTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d')!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

const FONT = 'Sora, Inter, system-ui, sans-serif';

function roundRectShape(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

const RoundedSlab: React.FC<{
  size: Vec3;
  radius?: number;
  position?: Vec3;
  children: React.ReactNode;
}> = ({ size, radius = 0.1, position, children }) => {
  const [w, h, d] = size;
  const geometry = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(roundRectShape(w, h, radius), {
      depth: d,
      bevelEnabled: true,
      bevelSize: 0.02,
      bevelThickness: 0.02,
      bevelSegments: 3,
      curveSegments: 8,
    });
    g.translate(0, 0, -d / 2);
    return g;
  }, [w, h, d, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} position={position}>
      {children}
    </mesh>
  );
};

const Terrain: React.FC = () => {
  const { land, trees } = useMemo(() => {
    const plane = new THREE.PlaneGeometry(RADIUS * 2, RADIUS * 2, 92, 92);
    plane.rotateX(-Math.PI / 2);
    const geo = plane.toNonIndexed();
    plane.dispose();

    const src = geo.attributes.position as THREE.BufferAttribute;
    const kept: number[] = [];
    const colors: number[] = [];
    const low = new THREE.Color('#0f4c4a');
    const mid = new THREE.Color('#1f8a6d');
    const high = new THREE.Color('#9fd8e6');
    const c = new THREE.Color();

    for (let i = 0; i < src.count; i += 3) {
      const tri = [0, 1, 2].map((k) => [src.getX(i + k), src.getZ(i + k)]);
      const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3;
      const cz = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
      if (Math.hypot(cx, cz) > RADIUS - 0.05) continue;
      const h = heightAt(cx, cz);
      if (h < 0.75) c.copy(low).lerp(mid, h / 0.75);
      else c.copy(mid).lerp(high, Math.min(1, (h - 0.75) / 1.25));
      c.offsetHSL(0, 0, (hash(cx, cz) - 0.5) * 0.035);
      for (const [x, z] of tri) {
        kept.push(x, heightAt(x, z), z);
        colors.push(c.r, c.g, c.b);
      }
    }
    geo.dispose();

    const landGeo = new THREE.BufferGeometry();
    landGeo.setAttribute('position', new THREE.Float32BufferAttribute(kept, 3));
    landGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    landGeo.computeVertexNormals();

    const treeSpots: { x: number; y: number; z: number; s: number }[] = [];
    for (let i = 0; i < 900 && treeSpots.length < 240; i++) {
      const a = hash(i, 1) * Math.PI * 2;
      const r = Math.sqrt(hash(i, 2)) * (RADIUS - 1.2);
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      const y = heightAt(x, z);
      if (y > 1.25 || valleyDistance(x, z) < 0.55) continue;
      treeSpots.push({ x, y, z, s: 0.7 + hash(i, 3) * 0.7 });
    }
    return { land: landGeo, trees: treeSpots };
  }, []);

  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const crownRef = useRef<THREE.InstancedMesh>(null);
  const capRef = useRef<THREE.InstancedMesh>(null);

  // Araucárias: tronco fino e copa em taça, no alto.
  useEffect(() => {
    const m = new THREE.Object3D();
    trees.forEach((t, i) => {
      const place = (ref: React.RefObject<THREE.InstancedMesh>, dy: number) => {
        m.position.set(t.x, t.y + dy * t.s, t.z);
        m.scale.setScalar(t.s);
        m.updateMatrix();
        ref.current?.setMatrixAt(i, m.matrix);
      };
      place(trunkRef, 0.12);
      place(crownRef, 0.25);
      place(capRef, 0.31);
    });
    [trunkRef, crownRef, capRef].forEach((r) => {
      if (r.current) r.current.instanceMatrix.needsUpdate = true;
    });
  }, [trees]);

  useEffect(() => () => land.dispose(), [land]);

  return (
    <group>
      <mesh geometry={land}>
        <meshStandardMaterial vertexColors flatShading roughness={0.85} metalness={0.05} />
      </mesh>
      <mesh position={[0, -0.42, 0]}>
        <cylinderGeometry args={[RADIUS, RADIUS * 0.82, 0.84, 72, 1]} />
        <meshStandardMaterial color="#0b2447" roughness={0.6} metalness={0.25} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <ringGeometry args={[RADIUS - 0.03, RADIUS + 0.04, 96]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.8} />
      </mesh>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, trees.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.012, 0.018, 0.26, 5]} />
        <meshStandardMaterial color="#4b3a2f" />
      </instancedMesh>
      <instancedMesh ref={crownRef} args={[undefined, undefined, trees.length]} frustumCulled={false}>
        <coneGeometry args={[0.12, 0.1, 7]} />
        <meshStandardMaterial color="#0d6b4f" flatShading />
      </instancedMesh>
      <instancedMesh ref={capRef} args={[undefined, undefined, trees.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.13, 0.05, 0.05, 7]} />
        <meshStandardMaterial color="#17916a" flatShading />
      </instancedMesh>
    </group>
  );
};

/** Anima 0→1 quando o capítulo está ativo. */
function useReveal(chapter: React.MutableRefObject<number>, ids: number[], rest = 0) {
  const value = useRef(rest);
  useFrame((_, dt) => {
    const goal = ids.includes(chapter.current) ? 1 : rest;
    value.current = THREE.MathUtils.damp(value.current, goal, 5, Math.min(dt, 0.1));
  });
  return value;
}

type ChapterProps = { chapter: React.MutableRefObject<number>; still: boolean };

const Pin: React.FC<ChapterProps & { place: Place; color: string; ids: number[]; order: number }> = ({
  place,
  color,
  ids,
  order,
  chapter,
  still,
}) => {
  const group = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Mesh>(null);
  const reveal = useReveal(chapter, ids);
  const y = useMemo(() => heightAt(place.x, place.z), [place]);
  const label = useMemo(
    () =>
      place.label
        ? makeTexture(512, 112, (ctx) => {
            ctx.font = `700 50px ${FONT}`;
            const w = Math.min(500, ctx.measureText(place.name).width + 64);
            ctx.fillStyle = 'rgba(4,12,34,0.86)';
            ctx.strokeStyle = 'rgba(255,255,255,0.28)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.roundRect(256 - w / 2, 10, w, 92, 46);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#fff';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(place.name, 256, 59, 440);
          })
        : null,
    [place]
  );

  useFrame(({ clock }) => {
    const g = group.current;
    if (!g) return;
    const s = THREE.MathUtils.clamp(reveal.current * 1.7 - order * 0.07, 0, 1);
    g.visible = s > 0.01;
    g.scale.setScalar(Math.max(0.001, s));
    const t = still ? 0 : clock.elapsedTime;
    g.position.y = y + (1 - s) * 0.9 + Math.sin(t * 1.6 + order) * 0.025;
    if (halo.current) {
      const p = still ? 0.4 : (t * 0.55 + order * 0.17) % 1;
      halo.current.scale.setScalar(0.4 + p * 1.5);
      (halo.current.material as THREE.MeshBasicMaterial).opacity = 0.65 * (1 - p);
    }
  });

  const k = place.label ? 1 : 0.62;
  return (
    <group ref={group} position={[place.x, y, place.z]}>
      <group scale={k}>
        <mesh position={[0, 0.2, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.13, 0.4, 20]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.45, 0]}>
          <sphereGeometry args={[0.16, 24, 18]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.45, 0]} scale={[1, 1, 1.06]}>
          <sphereGeometry args={[0.075, 16, 12]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
      <mesh ref={halo} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <ringGeometry args={[0.2, 0.25, 40]} />
        <meshBasicMaterial color={color} transparent depthWrite={false} />
      </mesh>
      {label && (
        <sprite position={[0, 0.94, 0]} scale={[1.75, 0.383, 1]} renderOrder={10}>
          <spriteMaterial map={label} transparent depthTest={false} />
        </sprite>
      )}
    </group>
  );
};

const Route: React.FC<ChapterProps> = ({ chapter, still }) => {
  const reveal = useReveal(chapter, [EXPLORER]);
  const traveller = useRef<THREE.Mesh>(null);
  const { curve, geometry } = useMemo(() => {
    const stops = [PLACES[5], PLACES[0], PLACES[1], PLACES[2], PLACES[3]];
    const pts: THREE.Vector3[] = [];
    stops.forEach((p, i) => {
      const next = stops[i + 1];
      const steps = next ? 8 : 1;
      for (let k = 0; k < steps; k++) {
        const t = k / steps;
        const x = next ? THREE.MathUtils.lerp(p.x, next.x, t) : p.x;
        const z = (next ? THREE.MathUtils.lerp(p.z, next.z, t) : p.z) + Math.sin(t * Math.PI) * 0.18;
        pts.push(new THREE.Vector3(x, heightAt(x, z) + 0.12, z));
      }
    });
    const c = new THREE.CatmullRomCurve3(pts);
    return { curve: c, geometry: new THREE.TubeGeometry(c, 220, 0.04, 8, false) };
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const total = geometry.index!.count;

  useFrame(({ clock }) => {
    geometry.setDrawRange(0, Math.floor((total * reveal.current) / 48) * 48);
    if (!traveller.current) return;
    traveller.current.visible = reveal.current > 0.95;
    curve.getPointAt(still ? 0.6 : (clock.elapsedTime * 0.09) % 1, traveller.current.position);
  });

  return (
    <group>
      <mesh geometry={geometry}>
        <meshBasicMaterial color="#fbbf24" />
      </mesh>
      <mesh ref={traveller}>
        <sphereGeometry args={[0.11, 20, 16]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
};

/** Grupo que sobe do terreno e flutua enquanto o capítulo está ativo. */
const Station: React.FC<
  ChapterProps & { id: number; position: Vec3; rotationY?: number; children: React.ReactNode }
> = ({ id, position, rotationY = 0, chapter, still, children }) => {
  const ref = useRef<THREE.Group>(null);
  const reveal = useReveal(chapter, [id]);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const s = reveal.current;
    const t = still ? 0 : clock.elapsedTime;
    g.visible = s > 0.01;
    g.scale.setScalar(Math.max(0.001, s));
    g.position.set(position[0], position[1] - (1 - s) * 1.6 + Math.sin(t * 1.1) * 0.06, position[2]);
    g.rotation.set(Math.sin(t * 0.7) * 0.03, rotationY + (1 - s) * 1.4 + Math.sin(t * 0.5) * 0.09, 0);
  });
  return <group ref={ref}>{children}</group>;
};

const ClubCard: React.FC = () => {
  const face = useMemo(
    () =>
      makeTexture(1024, 640, (ctx) => {
        const g = ctx.createLinearGradient(0, 0, 1024, 640);
        g.addColorStop(0, '#1d4ed8');
        g.addColorStop(0.6, '#0284c7');
        g.addColorStop(1, '#059669');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 1024, 640);
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.beginPath();
        ctx.moveTo(0, 640);
        [[180, 430], [330, 540], [520, 330], [700, 520], [850, 420], [1024, 560]].forEach(([x, y]) =>
          ctx.lineTo(x, y)
        );
        ctx.lineTo(1024, 640);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = `700 66px ${FONT}`;
        ctx.fillText('Clube de Vantagens', 64, 128);
        ctx.font = `500 38px ${FONT}`;
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fillText('Campos do Jordão', 64, 190);
        ctx.font = `800 210px ${FONT}`;
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'right';
        ctx.fillText('%', 960, 560);
      }),
    []
  );
  return (
    <group rotation={[-0.12, 0, 0.08]}>
      <RoundedSlab size={[2.3, 1.44, 0.05]} radius={0.14}>
        <meshStandardMaterial color="#1e40af" roughness={0.3} metalness={0.4} />
      </RoundedSlab>
      <mesh position={[0, 0, 0.055]}>
        <planeGeometry args={[2.16, 1.35]} />
        <meshBasicMaterial map={face} toneMapped={false} />
      </mesh>
    </group>
  );
};

const CalendarBoard: React.FC<{ still: boolean }> = ({ still }) => {
  const cells = useRef<Array<THREE.Mesh | null>>([]);
  const booked = [1, 3, 7, 8, 12, 14, 16, 19];
  useFrame(({ clock }) => {
    const step = still ? booked.length : Math.floor((clock.elapsedTime * 1.4) % (booked.length + 3));
    booked.forEach((cell, order) => {
      const m = cells.current[cell];
      if (!m) return;
      const on = order < step;
      m.position.z = THREE.MathUtils.lerp(m.position.z, on ? 0.2 : 0.09, 0.14);
      const mat = m.material as THREE.MeshStandardMaterial;
      mat.color.lerp(new THREE.Color(on ? (order % 3 === 0 ? '#f59e0b' : '#10b981') : '#dbeafe'), 0.14);
    });
  });
  return (
    <group>
      <RoundedSlab size={[2.5, 2.2, 0.08]} radius={0.14}>
        <meshStandardMaterial color="#f8fafc" emissive="#cfe0f5" emissiveIntensity={0.35} roughness={0.45} />
      </RoundedSlab>
      <RoundedSlab size={[2.5, 0.42, 0.12]} radius={0.12} position={[0, 0.92, 0.03]}>
        <meshStandardMaterial color="#2563eb" roughness={0.35} />
      </RoundedSlab>
      {[-0.75, 0.75].map((x) => (
        <mesh key={x} position={[x, 1.17, 0.03]}>
          <torusGeometry args={[0.1, 0.028, 10, 24]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}
      {Array.from({ length: 20 }).map((_, i) => (
        <mesh
          key={i}
          ref={(m) => (cells.current[i] = m)}
          position={[-0.92 + (i % 5) * 0.46, 0.43 - Math.floor(i / 5) * 0.42, 0.09]}
        >
          <boxGeometry args={[0.38, 0.32, 0.08]} />
          <meshStandardMaterial color="#dbeafe" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
};

const PosTerminal: React.FC<{ still: boolean }> = ({ still }) => {
  const receipt = useRef<THREE.Mesh>(null);
  const screen = useMemo(
    () =>
      makeTexture(768, 512, (ctx) => {
        ctx.fillStyle = '#071032';
        ctx.fillRect(0, 0, 768, 512);
        ctx.fillStyle = '#fff';
        ctx.font = `700 44px ${FONT}`;
        ctx.fillText('Caixa aberto', 44, 78);
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.arc(708, 64, 14, 0, 7);
        ctx.fill();
        const bars = [120, 190, 150, 240, 210, 290];
        bars.forEach((h, i) => {
          ctx.fillStyle = i === 5 ? '#34d399' : '#2563eb';
          ctx.beginPath();
          ctx.roundRect(48 + i * 116, 460 - h, 84, h, 12);
          ctx.fill();
        });
      }),
    []
  );
  const paper = useMemo(
    () =>
      makeTexture(256, 384, (ctx) => {
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, 256, 384);
        ctx.fillStyle = '#94a3b8';
        for (let i = 0; i < 9; i++) ctx.fillRect(28, 40 + i * 28, i % 3 === 2 ? 120 : 200, 9);
        ctx.fillStyle = '#0f172a';
        for (let i = 0; i < 30; i++) ctx.fillRect(28 + i * 6.7, 310, hash(i, 4) > 0.5 ? 4 : 2, 48);
      }),
    []
  );
  useFrame(({ clock }) => {
    if (!receipt.current) return;
    const p = still ? 1 : Math.min(1, ((clock.elapsedTime * 0.3) % 1.4) / 0.8);
    receipt.current.position.y = 0.55 + p * 0.68;
  });
  return (
    <group>
      <mesh ref={receipt} position={[0.62, 1.2, -0.05]}>
        <planeGeometry args={[0.7, 1.05]} />
        <meshBasicMaterial map={paper} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <RoundedSlab size={[2.4, 1.65, 0.14]} radius={0.13}>
        <meshStandardMaterial color="#e2e8f0" roughness={0.35} metalness={0.25} />
      </RoundedSlab>
      <mesh position={[0, 0, 0.1]}>
        <planeGeometry args={[2.18, 1.43]} />
        <meshBasicMaterial map={screen} toneMapped={false} />
      </mesh>
      <mesh position={[0, -1.0, -0.1]}>
        <cylinderGeometry args={[0.13, 0.17, 0.5, 20]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, -1.26, 0]}>
        <cylinderGeometry args={[0.72, 0.78, 0.1, 40]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.4} roughness={0.35} />
      </mesh>
    </group>
  );
};

const FinanceClock: React.FC<{ still: boolean }> = ({ still }) => {
  const minute = useRef<THREE.Group>(null);
  const hour = useRef<THREE.Group>(null);
  const bars = useRef<Array<THREE.Mesh | null>>([]);
  const heights = [0.6, 0.85, 0.72, 1.15, 1.45];
  useFrame(({ clock }) => {
    const t = still ? 2 : clock.elapsedTime;
    if (minute.current) minute.current.rotation.z = -t * 0.8;
    if (hour.current) hour.current.rotation.z = -t * 0.8 / 12 - 1;
    bars.current.forEach((b, i) => {
      if (!b) return;
      const h = heights[i] * (still ? 1 : 0.92 + Math.sin(t * 1.3 + i) * 0.08);
      b.scale.y = h;
      b.position.y = -0.95 + h / 2;
    });
  });
  return (
    <group>
      <group position={[-1.0, 0.1, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.92, 0.92, 0.14, 56]} />
          <meshStandardMaterial color="#f8fafc" emissive="#cfe0f5" emissiveIntensity={0.35} roughness={0.4} />
        </mesh>
        <mesh>
          <torusGeometry args={[0.92, 0.075, 16, 64]} />
          <meshStandardMaterial color="#2563eb" roughness={0.3} metalness={0.3} />
        </mesh>
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.sin(a) * 0.74, Math.cos(a) * 0.74, 0.09]} rotation={[0, 0, -a]}>
              <boxGeometry args={[0.035, i % 3 === 0 ? 0.15 : 0.08, 0.02]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
          );
        })}
        <group ref={hour} position={[0, 0, 0.11]}>
          <mesh position={[0, 0.18, 0]}>
            <boxGeometry args={[0.07, 0.42, 0.03]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
        </group>
        <group ref={minute} position={[0, 0, 0.14]}>
          <mesh position={[0, 0.27, 0]}>
            <boxGeometry args={[0.045, 0.62, 0.03]} />
            <meshStandardMaterial color="#059669" />
          </mesh>
        </group>
      </group>
      {heights.map((h, i) => (
        <mesh key={i} ref={(m) => (bars.current[i] = m)} position={[0.35 + i * 0.36, 0, 0]}>
          <boxGeometry args={[0.26, 1, 0.26]} />
          <meshStandardMaterial
            color={i === 4 ? '#34d399' : '#3b82f6'}
            emissive={i === 4 ? '#059669' : '#1d4ed8'}
            emissiveIntensity={0.3}
            roughness={0.35}
          />
        </mesh>
      ))}
    </group>
  );
};

const Rig: React.FC<{ progress: React.MutableRefObject<number>; still: boolean }> = ({ progress, still }) => {
  const { camera, size } = useThree();
  const state = useRef({ p: progress.current, look: new THREE.Vector3(), mx: 0, my: 0 });
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  // Abre espaço para o texto: à esquerda no computador, embaixo no celular.
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const wide = size.width >= 1024;
    cam.fov = wide ? 40 : 56;
    cam.setViewOffset(
      size.width,
      size.height,
      wide ? -size.width * 0.19 : 0,
      wide ? 0 : size.height * 0.2,
      size.width,
      size.height
    );
    cam.updateProjectionMatrix();
    return () => cam.clearViewOffset();
  }, [camera, size]);

  const a = useMemo(() => new THREE.Vector3(), []);
  const b = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const s = state.current;
    s.p = still ? Math.round(progress.current) : THREE.MathUtils.damp(s.p, progress.current, 4.5, dt);
    const i = Math.min(SHOTS.length - 1, Math.max(0, Math.floor(s.p)));
    const next = SHOTS[Math.min(SHOTS.length - 1, i + 1)];
    // Permanece mais tempo em cada enquadramento e viaja no meio do trecho.
    const t = THREE.MathUtils.smootherstep(s.p - i, 0.2, 0.8);
    a.fromArray(SHOTS[i].pos).lerp(b.fromArray(next.pos), t);
    a.y += Math.sin(t * Math.PI) * 1.1;
    s.look.fromArray(SHOTS[i].target).lerp(b.fromArray(next.target), t);
    if (!still) {
      s.mx = THREE.MathUtils.damp(s.mx, pointer.current.x, 3, dt);
      s.my = THREE.MathUtils.damp(s.my, pointer.current.y, 3, dt);
      a.x += s.mx * 0.45;
      a.y -= s.my * 0.25;
    }
    // Em telas estreitas a câmera recua para a cena caber na largura.
    const aspect = size.width / size.height;
    if (aspect < 1) a.sub(s.look).multiplyScalar(1 + (1 - aspect) * THREE.MathUtils.lerp(SHOTS[i].narrow ?? 0.75, next.narrow ?? 0.75, t)).add(s.look);
    camera.position.copy(a);
    camera.lookAt(s.look);
  });
  return null;
};

const InnovationScene: React.FC<{
  /** Posição contínua do scroll em capítulos (0 = primeiro). */
  progress: React.MutableRefObject<number>;
  chapter: React.MutableRefObject<number>;
  active: boolean;
}> = ({ progress, chapter, active }) => {
  const still = useMemo(prefersReducedMotion, []);
  const shared = { chapter, still };
  return (
    <Canvas
      camera={{ position: SHOTS[0].pos, fov: 40, near: 0.1, far: 60 }}
      dpr={[1, 1.6]}
      frameloop={active ? 'always' : 'never'}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      style={{ touchAction: 'pan-y' }}
    >
      <hemisphereLight args={['#bfe3ff', '#0b2447', 1.5]} />
      <directionalLight position={[6, 9, 5]} intensity={2.4} color="#fff3dc" />
      <directionalLight position={[-7, 4, -6]} intensity={1.1} color="#38bdf8" />
      <Rig progress={progress} still={still} />
      <Terrain />
      {PLACES.map((p, i) => (
        <Pin key={p.name} place={p} order={i} color="#38bdf8" ids={[CONVENTION]} {...shared} />
      ))}
      {PARTNERS.map((p, i) => (
        <Pin key={`c${i}`} place={p} order={i} color="#f59e0b" ids={[CONVENTION, CLUB]} {...shared} />
      ))}
      {PLACES.map((p, i) => (
        <Pin key={`e-${p.name}`} place={p} order={i} color="#10b981" ids={[EXPLORER]} {...shared} />
      ))}
      <Route {...shared} />
      <Station id={CLUB} position={[1.1, 1.95, -0.4]} rotationY={0.2} {...shared}>
        <ClubCard />
      </Station>
      <Station id={AGENDA} position={[-3.5, 2.4, 2.6]} rotationY={-0.32} {...shared}>
        <CalendarBoard still={still} />
      </Station>
      <Station id={PDV} position={[4.0, 2.2, 2.4]} rotationY={0.3} {...shared}>
        <PosTerminal still={still} />
      </Station>
      <Station id={FINANCE} position={[0, 2.5, 4.4]} {...shared}>
        <FinanceClock still={still} />
      </Station>
    </Canvas>
  );
};

export default InnovationScene;
