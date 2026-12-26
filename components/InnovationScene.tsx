import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { prefersReducedMotion } from '../utils/motion';
import { CalendarBoard, FinanceClock, FONT, makeTexture, PosTerminal, type Vec3 } from './innovation/objects';
import { at, Mist, Terrain, useRelief, type Relief, type TerrainUniforms } from './innovation/terrain';

/** Enquadramento de cada capítulo, a abertura e depois a ordem de INNOVATIONS. `narrow` é o recuo em telas estreitas. */
const SHOTS: { pos: Vec3; target: Vec3; narrow: number }[] = [
  { pos: [1.6, 5.0, 11.4], target: [0, 0.7, 0], narrow: 0.75 }, // abertura
  { pos: [1.2, 7.4, 9.6], target: [0.2, 0.9, 0.2], narrow: 1.35 }, // mapa do Convention
  { pos: [-3.3, 7.8, 11.6], target: [0.5, 0.9, 0], narrow: 1.5 }, // City Explorer
  { pos: [-1.5, 4.8, 7.2], target: [0.95, 3.1, -0.3], narrow: 1.0 }, // AgendaGuia
  { pos: [4.2, 4.6, 6.6], target: [1.5, 3.1, -0.3], narrow: 1.0 }, // PDV
  { pos: [0.4, 5.1, 7.4], target: [0.2, 3.4, 0.4], narrow: 0.95 }, // Finanças e ponto
];

const INTRO = 0;
const CONVENTION = 1;
const EXPLORER = 2;
const AGENDA = 3;
const PDV = 4;
const FINANCE = 5;

type Place = { name: string; u: number; v: number };

/** Posições em frações do mapa, conferidas no relevo. */
const PLACES: Record<string, Place> = {
  bau: { name: 'Pedra do Baú', u: 0.134, v: 0.222 },
  abernessia: { name: 'Abernéssia', u: 0.437, v: 0.563 },
  jaguaribe: { name: 'Jaguaribe', u: 0.487, v: 0.507 },
  capivari: { name: 'Capivari', u: 0.548, v: 0.42 },
  horto: { name: 'Horto Florestal', u: 0.896, v: 0.247 },
  itapeva: { name: 'Pico do Itapeva', u: 0.716, v: 0.717 },
};

type ChapterRef = React.MutableRefObject<number>;
type Shared = { chapter: ChapterRef; still: boolean; height: Relief };

/** Vai de 0 a 1 com um leve salto quando um dos capítulos está ativo. */
function useSpring(chapter: ChapterRef, ids: number[], delay = 0) {
  const s = useRef({ v: 0, speed: 0, wait: delay });
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.033);
    const on = ids.includes(chapter.current);
    const st = s.current;
    st.wait = on ? Math.max(0, st.wait - dt) : delay;
    const goal = on && st.wait === 0 ? 1 : 0;
    const damping = goal ? 11 : 20;
    st.speed += ((goal - st.v) * 95 - st.speed * damping) * dt;
    st.v += st.speed * dt;
    if (!goal && st.v < 0) {
      st.v = 0;
      st.speed = 0;
    }
  });
  return s;
}

/* ---------- Marcadores ---------- */

const ICONS = {
  hotel: 'M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8 M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4 M12 4v6 M2 18h20',
  food: 'M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2 M7 2v20 M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7',
  sight: 'm8 3 4 8 5-5 5 15H2L8 3z',
};

function pinTexture(color: string, icon: string) {
  return makeTexture(256, 256, (ctx) => {
    ctx.shadowColor = 'rgba(2,8,23,0.5)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(128, 122, 100, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(128, 122, 86, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(128 - 50, 122 - 50);
    ctx.scale(100 / 24, 100 / 24);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke(new Path2D(icon));
  });
}

/** Pino: disco com ícone, haste de luz e onda no chão. */
const Marker: React.FC<
  Shared & { u: number; v: number; color: string; texture: THREE.Texture; ids: number[]; order: number; size?: number; stem?: number }
> = ({ u, v, color, texture, ids, order, size = 0.42, stem = 0.55, chapter, still, height }) => {
  const [x, z] = at(u, v);
  const y = useMemo(() => height(x, z), [height, x, z]);
  const spring = useSpring(chapter, ids, 0.35 + order * 0.07);
  const root = useRef<THREE.Group>(null);
  const head = useRef<THREE.Sprite>(null);
  const beam = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const k = spring.current.v;
    if (!root.current || !head.current || !beam.current || !ring.current) return;
    root.current.visible = k > 0.01;
    const t = still ? 0 : clock.elapsedTime;
    const top = stem * k + Math.sin(t * 1.5 + order * 1.3) * 0.025;
    head.current.position.y = top + size * 0.35;
    head.current.scale.setScalar(Math.max(0.001, size * k));
    beam.current.scale.y = Math.max(0.001, top);
    beam.current.position.y = top / 2;
    const p = still ? 0.5 : (t * 0.45 + order * 0.21) % 1;
    ring.current.scale.setScalar(0.3 + p * 1.4);
    (ring.current.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.8 * Math.min(1, k);
  });
  return (
    <group ref={root} position={[x, y, z]}>
      <mesh ref={beam}>
        <cylinderGeometry args={[0.012, 0.012, 1, 8]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.85} />
      </mesh>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.07, 0]} renderOrder={5}>
        <ringGeometry args={[0.2, 0.235, 48]} />
        <meshBasicMaterial color={color} transparent depthTest={false} depthWrite={false} />
      </mesh>
      <sprite ref={head} renderOrder={12}>
        <spriteMaterial map={texture} transparent depthTest={false} toneMapped={false} />
      </sprite>
    </group>
  );
};

const PlaceLabel: React.FC<Shared & { place: Place; ids: number[]; order: number; lift?: number }> = ({
  place,
  ids,
  order,
  lift = 0.3,
  chapter,
  height,
}) => {
  const [x, z] = at(place.u, place.v);
  const y = useMemo(() => height(x, z), [height, x, z]);
  const ref = useRef<THREE.Sprite>(null);
  const k = useRef(0);
  const texture = useMemo(
    () =>
      makeTexture(640, 120, (ctx) => {
        ctx.font = `600 54px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(2,8,23,0.95)';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 9;
        ctx.strokeStyle = 'rgba(2,8,23,0.72)';
        ctx.lineJoin = 'round';
        ctx.strokeText(place.name, 320, 60, 620);
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(place.name, 320, 60, 620);
      }),
    [place]
  );
  useFrame((_, dt) => {
    k.current = THREE.MathUtils.damp(k.current, ids.includes(chapter.current) ? 1 : 0, 4 - order * 0.3, Math.min(dt, 0.1));
    if (!ref.current) return;
    ref.current.visible = k.current > 0.02;
    ref.current.position.y = y + lift + (1 - k.current) * 0.25;
    ref.current.material.opacity = k.current;
  });
  return (
    <sprite ref={ref} position={[x, y + lift, z]} scale={[2.1, 0.394, 1]} renderOrder={11}>
      <spriteMaterial map={texture} transparent depthTest={false} toneMapped={false} />
    </sprite>
  );
};

/** Categorias do mapa do Convention. As posições são ilustrativas. */
const LISTINGS: { u: number; v: number; kind: keyof typeof ICONS }[] = [
  { u: 0.548, v: 0.425, kind: 'food' },
  { u: 0.588, v: 0.352, kind: 'hotel' },
  { u: 0.499, v: 0.462, kind: 'hotel' },
  { u: 0.61, v: 0.452, kind: 'food' },
  { u: 0.444, v: 0.545, kind: 'food' },
  { u: 0.4, v: 0.47, kind: 'hotel' },
  { u: 0.67, v: 0.36, kind: 'sight' },
  { u: 0.716, v: 0.717, kind: 'sight' },
  { u: 0.896, v: 0.247, kind: 'sight' },
  { u: 0.134, v: 0.222, kind: 'sight' },
  { u: 0.55, v: 0.55, kind: 'hotel' },
  { u: 0.375, v: 0.66, kind: 'hotel' },
];

/** Os pinos já aparecem na abertura. */
const MAP_CHAPTERS = [INTRO, CONVENTION];

const KIND_COLOR = { hotel: '#2563eb', food: '#ea580c', sight: '#059669' };

const ConventionMap: React.FC<Shared> = (shared) => {
  const textures = useMemo(
    () => ({
      hotel: pinTexture(KIND_COLOR.hotel, ICONS.hotel),
      food: pinTexture(KIND_COLOR.food, ICONS.food),
      sight: pinTexture(KIND_COLOR.sight, ICONS.sight),
    }),
    []
  );
  return (
    <>
      {LISTINGS.map((p, i) => (
        <Marker
          key={i}
          {...shared}
          u={p.u}
          v={p.v}
          ids={MAP_CHAPTERS}
          order={i}
          color={KIND_COLOR[p.kind]}
          texture={textures[p.kind]}
          stem={0.45 + (i % 3) * 0.16}
        />
      ))}
    </>
  );
};

/* ---------- Rota do City Explorer ---------- */

const ROUTE: [number, number][] = [
  [0.134, 0.222],
  [0.19, 0.33],
  [0.27, 0.45],
  [0.35, 0.57],
  [0.437, 0.563],
  [0.487, 0.507],
  [0.548, 0.42],
  [0.63, 0.36],
  [0.74, 0.31],
  [0.82, 0.28],
  [0.896, 0.247],
];

const Jeep: React.FC = () => (
  <group scale={0.2}>
    <mesh position={[0, 0.42, 0]}>
      <boxGeometry args={[0.95, 0.42, 1.75]} />
      <meshStandardMaterial color="#f97316" roughness={0.35} metalness={0.2} />
    </mesh>
    <mesh position={[0, 0.83, 0.18]}>
      <boxGeometry args={[0.85, 0.44, 0.98]} />
      <meshStandardMaterial color="#0f172a" roughness={0.15} metalness={0.6} />
    </mesh>
    <mesh position={[0, 1.08, 0.18]}>
      <boxGeometry args={[0.9, 0.08, 1.04]} />
      <meshStandardMaterial color="#f97316" roughness={0.35} />
    </mesh>
    {[-0.3, 0.3].map((x) => (
      <mesh key={x} position={[x, 0.46, -0.89]}>
        <sphereGeometry args={[0.1, 12, 10]} />
        <meshBasicMaterial color="#fef9c3" />
      </mesh>
    ))}
    {[-0.5, 0.5].flatMap((x) =>
      [-0.56, 0.56].map((z) => (
        <mesh key={`${x}${z}`} position={[x, 0.22, z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.24, 0.24, 0.2, 18]} />
          <meshStandardMaterial color="#111827" roughness={0.8} />
        </mesh>
      ))
    )}
  </group>
);

const Route: React.FC<Shared> = ({ chapter, still, height }) => {
  const car = useRef<THREE.Group>(null);
  const reveal = useRef(0);
  const { curve, geometry } = useMemo(() => {
    const flat = new THREE.CatmullRomCurve3(
      ROUTE.map(([u, v]) => {
        const [x, z] = at(u, v);
        return new THREE.Vector3(x, 0, z);
      })
    );
    const pts = flat.getSpacedPoints(110);
    const raw = pts.map((p) => height(p.x, p.z));
    pts.forEach((p, i) => {
      // Média curta: a estrada não acompanha cada degrau do relevo.
      const near = raw.slice(Math.max(0, i - 2), i + 3);
      p.y = Math.max(raw[i], near.reduce((a, b) => a + b, 0) / near.length) + 0.07;
    });
    const c = new THREE.CatmullRomCurve3(pts);
    return { curve: c, geometry: new THREE.TubeGeometry(c, 420, 0.032, 8, false) };
  }, [height]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uTime: { value: 0 }, uShow: { value: 0 } },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
          uniform float uTime, uShow; varying vec2 vUv;
          void main() {
            if (vUv.x > uShow) discard;
            float flow = smoothstep(0.55, 1.0, fract(vUv.x * 16.0 - uTime * 0.9));
            float tip = smoothstep(uShow - 0.05, uShow, vUv.x) * step(uShow, 0.995);
            gl_FragColor = vec4(mix(vec3(1.0, 0.72, 0.12), vec3(1.0), max(flow * 0.75, tip)), 0.96);
            #include <colorspace_fragment>
          }`,
      }),
    []
  );
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material]
  );

  const p = useMemo(() => new THREE.Vector3(), []);
  const q = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock }, delta) => {
    const on = chapter.current === EXPLORER;
    const dt = Math.min(delta, 0.1);
    reveal.current = on
      ? Math.min(1, reveal.current + dt * (still ? 10 : 0.5))
      : THREE.MathUtils.damp(reveal.current, 0, 7, dt);
    const show = THREE.MathUtils.smootherstep(reveal.current, 0, 1);
    material.uniforms.uShow.value = show;
    material.uniforms.uTime.value = still ? 0 : clock.elapsedTime;
    if (!car.current) return;
    const t = still ? 0.62 : 0.5 - 0.5 * Math.cos(clock.elapsedTime * 0.16);
    const forward = still || Math.sin(clock.elapsedTime * 0.16) >= 0;
    car.current.visible = show > t && show > 0.05;
    curve.getPointAt(t, p);
    curve.getPointAt(THREE.MathUtils.clamp(t + (forward ? 0.006 : -0.006), 0, 1), q);
    car.current.position.copy(p);
    // O modelo aponta para -z e lookAt alinha +z: mira no ponto oposto.
    if (p.distanceToSquared(q) > 1e-6) car.current.lookAt(p.x * 2 - q.x, p.y * 2 - q.y, p.z * 2 - q.z);
  });

  return (
    <group>
      <mesh geometry={geometry} material={material} renderOrder={3} />
      <group ref={car}>
        <Jeep />
      </group>
    </group>
  );
};

/* ---------- Objetos dos sistemas ---------- */

/** Sobe da cidade girando, flutua e projeta um facho de luz no mapa. */
const Station: React.FC<
  Shared & { id: number; position: Vec3; rotationY?: number; scale?: number; glow: string; children: React.ReactNode }
> = ({ id, position, rotationY = 0, scale = 1, glow, chapter, still, height, children }) => {
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Mesh>(null);
  const ids = useMemo(() => [id], [id]);
  const spring = useSpring(chapter, ids, 0.2);
  const ground = useMemo(() => height(position[0], position[2]) + 0.12, [height, position]);
  const haloTexture = useMemo(
    () =>
      makeTexture(256, 256, (ctx) => {
        const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
        g.addColorStop(0, 'rgba(255,255,255,0.95)');
        g.addColorStop(0.35, 'rgba(255,255,255,0.35)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 256, 256);
      }),
    []
  );
  useFrame(({ clock }) => {
    const k = spring.current.v;
    if (!root.current || !body.current || !halo.current) return;
    const t = still ? 0 : clock.elapsedTime;
    root.current.visible = k > 0.01;
    body.current.scale.setScalar(Math.max(0.001, k * scale));
    body.current.position.y = THREE.MathUtils.lerp(ground, position[1], k) + Math.sin(t * 1.1) * 0.05;
    body.current.rotation.set(Math.sin(t * 0.7) * 0.035, rotationY + (1 - k) * 2.2 + Math.sin(t * 0.5) * 0.11, 0);
    (halo.current.material as THREE.MeshBasicMaterial).opacity = Math.min(1, k) * (0.5 + Math.sin(t * 2) * 0.08);
  });
  return (
    <group ref={root} position={[position[0], 0, position[2]]}>
      <group ref={body}>{children}</group>
      <mesh ref={halo} rotation={[-Math.PI / 2, 0, 0]} position={[0, ground, 0]} renderOrder={6}>
        <planeGeometry args={[4.2, 4.2]} />
        <meshBasicMaterial
          map={haloTexture}
          color={glow}
          transparent
          depthTest={false}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
};

/** Reflexos de estúdio para os materiais dos objetos. */
const Studio: React.FC = () => {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const target = pmrem.fromScene(new RoomEnvironment(gl), 0.04);
    scene.environment = target.texture;
    return () => {
      scene.environment = null;
      target.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
};

const Rig: React.FC<{
  progress: React.MutableRefObject<number>;
  chapter: ChapterRef;
  uniforms: TerrainUniforms;
  still: boolean;
}> = ({ progress, chapter, uniforms, still }) => {
  const { camera, size } = useThree();
  const state = useRef({ p: progress.current, mx: 0, my: 0 });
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

  const wide = size.width >= 1024;
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = wide ? 40 : 54;
    return () => cam.clearViewOffset();
  }, [camera, wide]);

  const pos = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1);
    const s = state.current;
    s.p = still ? Math.round(progress.current) : THREE.MathUtils.damp(s.p, progress.current, 4, dt);
    const i = THREE.MathUtils.clamp(Math.floor(s.p), 0, SHOTS.length - 1);
    const a = SHOTS[i];
    const b = SHOTS[Math.min(SHOTS.length - 1, i + 1)];
    // Permanece mais tempo em cada enquadramento e viaja no meio do trecho.
    const t = THREE.MathUtils.smootherstep(s.p - i, 0.15, 0.85);
    pos.fromArray(a.pos).lerp(tmp.fromArray(b.pos), t);
    look.fromArray(a.target).lerp(tmp.fromArray(b.target), t);
    pos.y += Math.sin(t * Math.PI) * 1.3;

    const u = uniforms;
    u.uTime.value = still ? 0 : clock.elapsedTime;
    u.uRise.value = still ? 1 : Math.min(1, u.uRise.value + dt * 0.42);
    const system = chapter.current >= AGENDA ? 1 : 0;
    u.uFocus.value = THREE.MathUtils.damp(u.uFocus.value, system, 3, dt);
    u.uPulse.value = still ? 0 : 1 - u.uFocus.value;

    // Órbita lenta, inclinação com o mouse e aproximação na abertura.
    pos.sub(look);
    if (!still) {
      s.mx = THREE.MathUtils.damp(s.mx, pointer.current.x, 3, dt);
      s.my = THREE.MathUtils.damp(s.my, pointer.current.y, 3, dt);
      pos.applyAxisAngle(THREE.Object3D.DEFAULT_UP, Math.sin(clock.elapsedTime * 0.13) * 0.09 - s.mx * 0.09);
      pos.y -= s.my * 0.3;
      pos.multiplyScalar(1 + (1 - THREE.MathUtils.smootherstep(u.uRise.value, 0, 1)) * 0.45);
    }
    const aspect = size.width / size.height;
    if (aspect < 1) pos.multiplyScalar(1 + (1 - aspect) * THREE.MathUtils.lerp(a.narrow, b.narrow, t));
    // Abre espaço para o texto: à esquerda no computador; no celular, em cima na abertura e embaixo nos capítulos.
    const { width: w, height: h } = size;
    const shift = THREE.MathUtils.lerp(-0.2, 0.19, THREE.MathUtils.smootherstep(s.p, 0.15, 0.85));
    (camera as THREE.PerspectiveCamera).setViewOffset(w, h, wide ? -w * 0.17 : 0, wide ? 0 : h * shift, w, h);
    camera.position.copy(pos.add(look));
    camera.lookAt(look);
  });
  return null;
};

type SceneProps = {
  /** Posição contínua do scroll em capítulos (0 = primeiro). */
  progress: React.MutableRefObject<number>;
  chapter: ChapterRef;
};

/** Avisa quando o relevo já está carregado e desenhado. */
const Ready: React.FC<{ onReady: () => void }> = ({ onReady }) => {
  useEffect(() => {
    const id = requestAnimationFrame(onReady);
    return () => cancelAnimationFrame(id);
  }, [onReady]);
  return null;
};

const AGENDA_POS: Vec3 = [0.4, 3.2, -0.4];
const PDV_POS: Vec3 = [1.2, 3.1, -0.4];
const FINANCE_POS: Vec3 = [0.2, 3.5, 0.4];

const World: React.FC<SceneProps & { still: boolean }> = ({ progress, chapter, still }) => {
  const { height } = useRelief();
  const { scene } = useThree();
  // Reflexo mais contido, para as cores dos objetos não lavarem.
  useEffect(() => {
    scene.traverse((o) => {
      const m = (o as THREE.Mesh).material;
      if (m instanceof THREE.MeshStandardMaterial) m.envMapIntensity = m.metalness > 0.5 ? 0.9 : 0.42;
    });
  }, [scene]);
  const uniforms = useMemo<TerrainUniforms>(
    () => ({
      uTime: { value: 0 },
      uRise: { value: still ? 1 : 0 },
      uFocus: { value: 0 },
      uPulse: { value: 0 },
      uCenter: { value: new THREE.Vector2(...at(PLACES.capivari.u, PLACES.capivari.v)) },
    }),
    [still]
  );
  const shared: Shared = { chapter, still, height };
  const p = PLACES;
  return (
    <>
      <Rig progress={progress} chapter={chapter} uniforms={uniforms} still={still} />
      <Terrain height={height} uniforms={uniforms} />
      <Mist still={still} uniforms={uniforms} />
      <ConventionMap {...shared} />
      <Route {...shared} />
      {[p.abernessia, p.jaguaribe, p.capivari, p.horto, p.itapeva, p.bau].map((place, i) => (
        <PlaceLabel key={place.name} place={place} ids={[EXPLORER]} order={i} lift={0.34} {...shared} />
      ))}
      <Station id={AGENDA} position={AGENDA_POS} rotationY={-0.2} scale={0.86} glow="#10b981" {...shared}>
        <CalendarBoard still={still} />
      </Station>
      <Station id={PDV} position={PDV_POS} rotationY={0.42} scale={0.86} glow="#3b82f6" {...shared}>
        <PosTerminal still={still} />
      </Station>
      <Station id={FINANCE} position={FINANCE_POS} rotationY={0} scale={0.86} glow="#fbbf24" {...shared}>
        <FinanceClock still={still} />
      </Station>
    </>
  );
};

const InnovationScene: React.FC<SceneProps & { active: boolean; onReady: () => void }> = ({ progress, chapter, active, onReady }) => {
  const still = useMemo(prefersReducedMotion, []);
  return (
    <Canvas
      camera={{ position: SHOTS[0].pos, fov: 40, near: 0.1, far: 80 }}
      dpr={[1, 1.75]}
      frameloop={active ? 'always' : 'never'}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      style={{ touchAction: 'pan-y' }}
    >
      <Studio />
      <directionalLight position={[-6, 9, 5]} intensity={1.25} color="#fff1d6" />
      <Suspense fallback={null}>
        <World progress={progress} chapter={chapter} still={still} />
        <Ready onReady={onReady} />
      </Suspense>
    </Canvas>
  );
};

export default InnovationScene;
