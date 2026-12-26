import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { prefersReducedMotion } from '../utils/motion';
import { rest } from '../utils/useStageProgress';
import route from '../assets/mapa/rota.json';
import { CalendarBoard, FinanceClock, PosTerminal } from './innovation/objects';
import { FONT, makeTexture, type Vec3 } from './innovation/shapes';
import { DeliveryKit, Solutions } from './innovation/showcase';
import { at, Mist, Terrain, Town, useRelief, type Relief, type TerrainUniforms } from './innovation/terrain';
import { Jeep } from './innovation/vehicles';

/** Enquadramento da abertura e de cada capítulo, na ordem de INNOVATIONS. `narrow` é o recuo em telas estreitas e `zoom`, a ampliação no celular em pé. */
const SHOTS: { pos: Vec3; target: Vec3; narrow: number; zoom: number }[] = [
  { pos: [-1.5, 4.6, 8.0], target: [0.35, 3.45, 0], narrow: 0.75, zoom: 1.07 }, // abertura
  { pos: [-2.2, 7.6, 11.2], target: [1.1, 0.8, -0.3], narrow: 1.0, zoom: 1 }, // City Explorer
  { pos: [4.2, 4.6, 6.6], target: [1.5, 3.1, -0.3], narrow: 1.0, zoom: 1.3 }, // PDV
  { pos: [-1.5, 4.8, 7.2], target: [0.95, 3.1, -0.3], narrow: 1.0, zoom: 1.35 }, // AgendaGuia
  { pos: [2.6, 4.5, 6.9], target: [0.55, 3.0, 0], narrow: 0.95, zoom: 1.12 }, // Delivery
  { pos: [0.4, 5.1, 7.4], target: [0.2, 3.4, 0.4], narrow: 0.95, zoom: 1.25 }, // Contas
];

const INTRO = 0;
const EXPLORER = 1;
const PDV = 2;
const AGENDA = 3;
const DELIVERY = 4;
const FINANCE = 5;

/** Altura do piso de luz dos sistemas. */
const FLOOR = 1.75;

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
type Shared = { chapter: ChapterRef; still: boolean };
/** Posição suavizada do scroll, escrita pela câmera. */
type ScrollRef = React.MutableRefObject<number>;

/** Vai de 0 a 1 com um leve salto quando o capítulo está ativo. */
function useSpring(chapter: ChapterRef, id: number, delay = 0) {
  const s = useRef({ v: 0, speed: 0, wait: delay });
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.033);
    const on = chapter.current === id;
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

/* ---------- Mapa ---------- */

/** Etiqueta com pino. Mantém o tamanho na tela a qualquer distância. */
const PlaceLabel: React.FC<{ place: Place; order: number; height: Relief; uniforms: TerrainUniforms; car: THREE.Vector3 }> = ({
  place,
  order,
  height,
  uniforms,
  car,
}) => {
  const [x, z] = at(place.u, place.v);
  const y = useMemo(() => height(x, z), [height, x, z]);
  const ref = useRef<THREE.Group>(null);
  const sprite = useRef<THREE.Sprite>(null);
  const { map, ratio } = useMemo(() => {
    const probe = document.createElement('canvas').getContext('2d')!;
    probe.font = `700 46px ${FONT}`;
    const w = Math.ceil(probe.measureText(place.name).width) + 128;
    const texture = makeTexture(w, 128, (ctx) => {
      ctx.fillStyle = 'rgba(255,255,255,0.97)';
      ctx.beginPath();
      ctx.roundRect(2, 2, w - 4, 92, 46);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w / 2 - 17, 90);
      ctx.lineTo(w / 2 + 17, 90);
      ctx.lineTo(w / 2, 122);
      ctx.fill();
      ctx.fillStyle = '#f26a12';
      ctx.beginPath();
      ctx.arc(50, 48, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(50, 48, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.font = `700 46px ${FONT}`;
      ctx.textBaseline = 'middle';
      ctx.fillText(place.name, 92, 50);
    });
    return { map: texture, ratio: w / 128 };
  }, [place]);
  useEffect(() => () => map.dispose(), [map]);
  const world = useMemo(() => new THREE.Vector3(x, y, z), [x, y, z]);
  useFrame(({ camera, size }) => {
    if (!ref.current || !sprite.current) return;
    const from = 0.72 + order * 0.035;
    let k = THREE.MathUtils.smootherstep(uniforms.uRise.value, from, from + 0.12);
    // Na vista geral do computador, o Baú fica atrás do texto.
    if (place === PLACES.bau && size.width >= 1024) k *= 1 - THREE.MathUtils.smoothstep(camera.position.y, 4.5, 5.5);
    // De perto, some enquanto o jipe passa por baixo dela.
    if (camera.position.distanceTo(world) < 5) k *= THREE.MathUtils.smoothstep(car.distanceTo(world), 0.4, 0.75);
    ref.current.visible = k > 0.01;
    const h = camera.position.distanceTo(world) * (size.width < 1024 ? 0.052 : 0.042) * k;
    sprite.current.scale.set(Math.max(0.001, h * ratio), Math.max(0.001, h), 1);
  });
  return (
    <group ref={ref} position={[x, y + 0.05, z]}>
      <sprite ref={sprite} center={new THREE.Vector2(0.5, 0)} renderOrder={11}>
        <spriteMaterial map={map} transparent depthTest={false} toneMapped={false} />
      </sprite>
    </group>
  );
};

/** Estrada assentada no relevo e o jipe que a percorre. `follow` recebe a posição dele para a câmera. */
const Route: React.FC<Shared & { height: Relief; uniforms: TerrainUniforms; follow: THREE.Vector3 }> = ({
  chapter,
  still,
  height,
  uniforms,
  follow,
}) => {
  const car = useRef<THREE.Group>(null);
  const speed = useRef(0);
  const run = useRef({ t: 0.36, dir: 1, reveal: 0, pause: 0 });
  const { curve, geometry } = useMemo(() => {
    const flat = new THREE.CatmullRomCurve3(
      (route as [number, number][]).map(([u, v]) => {
        const [x, z] = at(u, v);
        return new THREE.Vector3(x, 0, z);
      })
    );
    const pts = flat.getSpacedPoints(260);
    const raw = pts.map((p) => height(p.x, p.z));
    pts.forEach((p, i) => {
      // Média curta: a estrada não acompanha cada degrau do relevo.
      const near = raw.slice(Math.max(0, i - 4), i + 5);
      p.y = Math.max(raw[i], near.reduce((a, b) => a + b, 0) / near.length) + 0.022;
    });
    const c = new THREE.CatmullRomCurve3(pts);
    // Faixa plana, com a largura sempre na horizontal.
    const n = 700;
    const half = 0.085;
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    const p = new THREE.Vector3();
    const tan = new THREE.Vector3();
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      c.getPointAt(t, p);
      c.getTangentAt(t, tan);
      const l = Math.hypot(tan.x, tan.z) || 1;
      const sx = (-tan.z / l) * half;
      const sz = (tan.x / l) * half;
      for (const side of [-1, 1]) {
        const x = p.x + sx * side;
        const z = p.z + sz * side;
        pos.push(x, Math.max(p.y, height(x, z) + 0.014), z);
        uv.push(t, side * 0.5 + 0.5);
      }
      if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return { curve: c, geometry: g };
  }, [height]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
        uniforms: { uTime: { value: 0 }, uShow: { value: 0 }, uLength: { value: 1 } },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
          uniform float uTime, uShow, uLength; varying vec2 vUv;
          void main() {
            if (vUv.x > uShow) discard;
            float side = abs(vUv.y - 0.5) * 2.0;
            float border = smoothstep(0.66, 0.74, side);
            float dash = (1.0 - smoothstep(0.09, 0.13, side)) * step(0.45, fract(vUv.x * uLength * 4.5));
            float flow = smoothstep(0.8, 1.0, fract(vUv.x * uLength * 0.45 - uTime * 0.35));
            vec3 c = mix(vec3(0.035, 0.04, 0.055), vec3(1.0, 0.98, 0.9), dash);
            c = mix(c, vec3(1.0, 0.5, 0.05), border);
            c += vec3(1.0, 0.6, 0.15) * flow * 0.55;
            gl_FragColor = vec4(c, 1.0 - smoothstep(0.93, 1.0, side));
            #include <colorspace_fragment>
          }`,
      }),
    []
  );
  useEffect(() => {
    material.uniforms.uLength.value = curve.getLength();
  }, [material, curve]);
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material]
  );

  const p = useMemo(() => new THREE.Vector3(), []);
  const q = useMemo(() => new THREE.Vector3(), []);
  const heading = useRef<THREE.Quaternion | null>(null);
  const goal = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock, camera }, delta) => {
    const on = chapter.current === EXPLORER;
    const dt = Math.min(delta, 0.1);
    const r = run.current;
    const open = on && uniforms.uRise.value > 0.75;
    r.reveal = open ? Math.min(1, r.reveal + dt * (still ? 10 : 0.6)) : THREE.MathUtils.damp(r.reveal, 0, 7, dt);
    const show = THREE.MathUtils.smootherstep(r.reveal, 0, 1);
    material.uniforms.uShow.value = show;
    material.uniforms.uTime.value = still ? 0 : clock.elapsedTime;
    if (!car.current) return;

    // Acelera, freia nas pontas e faz o retorno.
    const edge = r.dir > 0 ? 0.97 - r.t : r.t - 0.03;
    const cruise = !still && on && r.reveal > 0.9 ? Math.min(1, 0.12 + edge * 14) : 0;
    speed.current = THREE.MathUtils.damp(speed.current, cruise, 2.5, dt);
    r.t = THREE.MathUtils.clamp(r.t + (r.dir * speed.current * dt * 0.42) / material.uniforms.uLength.value, 0, 1);
    if (edge <= 0.001) r.dir *= -1;

    car.current.visible = show > r.t && show > 0.05;
    curve.getPointAt(r.t, p);
    curve.getPointAt(THREE.MathUtils.clamp(r.t + r.dir * 0.008, 0, 1), q);
    car.current.position.copy(p);
    follow.copy(p);
    if (p.distanceToSquared(q) > 1e-6) {
      // O modelo aponta para -z e lookAt alinha +z: mira no ponto oposto.
      goal.position.copy(p);
      goal.lookAt(p.x * 2 - q.x, p.y * 2 - q.y, p.z * 2 - q.z);
      if (!heading.current) heading.current = goal.quaternion.clone();
      heading.current.slerp(goal.quaternion, 1 - Math.exp(-5 * dt));
      car.current.quaternion.copy(heading.current);
    }
    // Cabe em uma pista e meia da estrada; de longe cresce só até a largura dela.
    const d = camera.position.distanceTo(p);
    car.current.scale.setScalar(0.095 * THREE.MathUtils.clamp(d / 4, 1, 1.4));
  });

  return (
    <group>
      <mesh geometry={geometry} material={material} renderOrder={3} />
      <group ref={car}>
        <Jeep speed={speed} still={still} />
      </group>
    </group>
  );
};

const CityMap: React.FC<Shared & { follow: THREE.Vector3; near: React.MutableRefObject<number>; ground: React.MutableRefObject<Relief | null> }> = ({
  chapter,
  still,
  follow,
  near,
  ground,
}) => {
  const { height } = useRelief();
  useEffect(() => {
    ground.current = height;
  }, [ground, height]);
  const root = useRef<THREE.Group>(null);
  const uniforms = useMemo<TerrainUniforms>(
    () => ({
      uTime: { value: 0 },
      uRise: { value: 0 },
      uCenter: { value: new THREE.Vector2(...at(PLACES.capivari.u, PLACES.capivari.v)) },
    }),
    []
  );
  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1);
    const on = near.current > 0.55;
    const u = uniforms.uRise;
    u.value = still ? (on ? 1 : 0) : on ? Math.min(1, u.value + dt * 0.5) : Math.max(0, u.value - dt * 1.6);
    uniforms.uTime.value = still ? 0 : clock.elapsedTime;
    if (root.current) root.current.visible = u.value > 0.002;
  });
  const p = PLACES;
  return (
    <group ref={root}>
      <Terrain height={height} uniforms={uniforms} />
      <Town height={height} uniforms={uniforms} />
      <Mist still={still} uniforms={uniforms} />
      <Route chapter={chapter} still={still} height={height} uniforms={uniforms} follow={follow} />
      {[p.capivari, p.abernessia, p.horto, p.itapeva, p.bau].map((place, i) => (
        <PlaceLabel key={place.name} place={place} order={i} height={height} uniforms={uniforms} car={follow} />
      ))}
    </group>
  );
};

/* ---------- Palco dos sistemas ---------- */

/** Sobe do piso girando, flutua e projeta luz embaixo de si. */
const Station: React.FC<
  Shared & { id: number; scroll: ScrollRef; position: Vec3; rotationY?: number; scale?: number; glow: string; children: React.ReactNode }
> = ({ id, position, rotationY = 0, scale = 1, glow, chapter, scroll, still, children }) => {
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Mesh>(null);
  const spring = useSpring(chapter, id, 0.2);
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
  useFrame(({ clock, size }) => {
    const k = spring.current.v;
    if (!root.current || !body.current || !halo.current) return;
    const t = still ? 0 : clock.elapsedTime;
    root.current.visible = k > 0.01;
    body.current.scale.setScalar(Math.max(0.001, k * scale));
    body.current.position.y = THREE.MathUtils.lerp(FLOOR, position[1], k) + Math.sin(t * 1.1) * 0.05;
    // No celular em pé, o objeto sobe junto com o dedo.
    if (!still && size.width < 1024 && size.width < size.height) {
      body.current.position.y += THREE.MathUtils.clamp(rest(scroll.current) - id, -1, 1) * 2.6;
    }
    body.current.rotation.set(Math.sin(t * 0.7) * 0.035, rotationY + (1 - k) * 2.2 + Math.sin(t * 0.5) * 0.11, 0);
    (halo.current.material as THREE.MeshBasicMaterial).opacity = Math.min(1, k) * (0.5 + Math.sin(t * 2) * 0.08);
  });
  return (
    <group ref={root} position={[position[0], 0, position[2]]}>
      <group ref={body}>{children}</group>
      <mesh ref={halo} rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR, 0]} renderOrder={6}>
        <planeGeometry args={[6.5, 6.5]} />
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

/** Piso com anéis de luz, que some quando o mapa aparece. */
const Floor: React.FC<{ near: React.MutableRefObject<number>; still: boolean }> = ({ near, still }) => {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uTime: { value: 0 }, uShow: { value: 1 } },
        vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
          uniform float uTime, uShow; varying vec2 vP;
          void main() {
            float d = length(vP);
            float w = fwidth(d);
            float ring = 1.0 - smoothstep(0.0, w * 1.6, abs(fract(d * 0.9 - 0.5) - 0.5) / 0.9);
            float wave = exp(-pow((d - fract(uTime * 0.12) * 9.0) * 1.6, 2.0));
            float fade = 1.0 - smoothstep(1.5, 8.0, d);
            float a = ring * (0.16 + wave * 0.5) * fade;
            gl_FragColor = vec4(0.62, 0.8, 1.0, a * uShow);
          }`,
      }),
    []
  );
  useEffect(() => () => material.dispose(), [material]);
  useFrame(({ clock }) => {
    material.uniforms.uTime.value = still ? 2 : clock.elapsedTime;
    material.uniforms.uShow.value = 1 - THREE.MathUtils.smoothstep(near.current, 0.1, 0.55);
  });
  return (
    <mesh material={material} rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR - 0.02, 0]}>
      <planeGeometry args={[18, 18]} />
    </mesh>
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

/** Segundos na vista geral antes do primeiro ciclo, duração do ciclo e quanto a câmera se aproxima (1 = colada no jipe). */
const MAP_HOLD = 3;
const MAP_LOOP = 16;
const MAP_CLOSER = 0.36;

const aspectOf = (size: { width: number; height: number }) => size.width / size.height;

const Rig: React.FC<{
  progress: React.MutableRefObject<number>;
  /** 0 a 1: quanto a câmera já chegou ao mapa. */
  near: React.MutableRefObject<number>;
  follow: THREE.Vector3;
  /** Altura do relevo, depois que o mapa carrega. */
  ground: React.MutableRefObject<Relief | null>;
  still: boolean;
  scroll: ScrollRef;
}> = ({ progress, scroll, near, follow, ground, still }) => {
  const { camera, size } = useThree();
  const state = useRef({ p: progress.current, mx: 0, my: 0, chase: 0, wait: 0 });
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

  // Texto ao lado da cena: computador ou celular deitado.
  const wide = size.width >= 1024 || size.width / size.height > 1.4;
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = wide ? 40 : 54;
    cam.updateProjectionMatrix();
    return () => cam.clearViewOffset();
  }, [camera, wide]);

  const pos = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const car = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1);
    const s = state.current;
    s.p = still ? Math.round(progress.current) : THREE.MathUtils.damp(s.p, progress.current, aspectOf(size) < 1 ? 9 : 4, dt);
    scroll.current = s.p;
    const i = THREE.MathUtils.clamp(Math.floor(s.p), 0, SHOTS.length - 1);
    const a = SHOTS[i];
    const b = SHOTS[Math.min(SHOTS.length - 1, i + 1)];
    // Permanece mais tempo em cada enquadramento e viaja no meio do trecho.
    const t = THREE.MathUtils.smootherstep(s.p - i, 0.15, 0.85);
    pos.fromArray(a.pos).lerp(tmp.fromArray(b.pos), t);
    look.fromArray(a.target).lerp(tmp.fromArray(b.target), t);
    pos.y += Math.sin(t * Math.PI) * 0.7;
    near.current = THREE.MathUtils.clamp(1 - Math.abs(s.p - EXPLORER), 0, 1);

    const aspect = aspectOf(size);
    // Celulares: o texto da abertura ficou mais baixo; a cena ocupa o meio da tela.
    const short = aspect < 1 && size.height < 740;
    const tight = aspect < 1 && size.height < 620;
    const mapZoom = aspect < 1 ? THREE.MathUtils.clamp(1 - Math.abs(s.p - EXPLORER), 0, 1) : 0;
    if (aspect < 1) {
      pos.sub(look);
      const pull = THREE.MathUtils.lerp(a.narrow, b.narrow, t);
      // No mapa do celular, a câmera chega perto para o relevo ocupar a tela.
      const narrowScale = (1 + (1 - aspect) * pull) / THREE.MathUtils.lerp(a.zoom, b.zoom, t);
      pos.multiplyScalar(THREE.MathUtils.lerp(narrowScale, 0.96, mapZoom));
      if (mapZoom < 0.98) {
        if (tight) pos.multiplyScalar(1.34 - 0.2 * Math.min(1, s.p));
        else if (short) pos.multiplyScalar(1.16 - 0.16 * Math.min(1, s.p));
      }
      pos.add(look);
    }

    if (wide && aspect < 1.55) pos.sub(look).multiplyScalar(1.55 / aspect).add(look);

    // No mapa: vista geral, uma aproximação leve na direção do jipe e a volta, em ciclo. Nunca chega perto dele.
    s.wait = near.current > 0.9 ? s.wait + dt : 0;
    const loop = Math.max(0, s.wait - MAP_HOLD) / MAP_LOOP;
    const closer = MAP_CLOSER * (0.5 - 0.5 * Math.cos(loop * Math.PI * 2));
    s.chase = still ? 0 : THREE.MathUtils.damp(s.chase, closer, 5, dt);
    if (s.chase === 0 || car.lengthSq() === 0) car.copy(follow);
    car.lerp(follow, 1 - Math.exp(-3 * dt));
    const c = s.chase;
    if (c > 0.001) {
      const turn = -0.45 + Math.sin(clock.elapsedTime * 0.09) * 0.35;
      const far = aspect < 1 ? 1.05 : 1;
      tmp.set(Math.sin(turn) * 2.3 * far, 1.5 * far, Math.cos(turn) * 2.3 * far).add(car);
      // Não deixa a câmera atravessar um morro.
      if (ground.current) tmp.y = Math.max(tmp.y, ground.current(tmp.x, tmp.z) + 0.6);
      pos.lerp(tmp, c);
      look.lerp(car, c);
    }

    // Órbita lenta e inclinação com o mouse.
    pos.sub(look);
    if (!still) {
      s.mx = THREE.MathUtils.damp(s.mx, pointer.current.x, 3, dt);
      s.my = THREE.MathUtils.damp(s.my, pointer.current.y, 3, dt);
      pos.applyAxisAngle(THREE.Object3D.DEFAULT_UP, Math.sin(clock.elapsedTime * 0.13) * 0.07 - s.mx * 0.09);
      pos.y -= s.my * 0.3;
    }
    // Abre espaço para o texto: à esquerda no computador; no celular, a cena fica acima do texto.
    const { width: w, height: h } = size;
    const introShift = aspect < 1 ? (tight ? 0.24 : short ? 0.17 : 0.13) : -0.22;
    const chapterShift = THREE.MathUtils.lerp(introShift, aspect < 1 ? 0.14 : 0.18, THREE.MathUtils.smootherstep(s.p, 0.15, 0.85));
    // Sobe o mapa para o relevo ficar acima do título do capítulo.
    const shift = THREE.MathUtils.lerp(chapterShift, 0.17, mapZoom);
    const cam = camera as THREE.PerspectiveCamera;
    const fov = wide ? 40 : THREE.MathUtils.lerp(54, 48, mapZoom);
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    cam.setViewOffset(w, h, wide ? -w * 0.18 : 0, wide ? 0 : h * shift, w, h);
    camera.position.copy(pos.add(look));
    camera.lookAt(look);
  });
  return null;
};

/** Avisa quando a maior parte dos quadros recentes está lenta. */
const SpeedGuard: React.FC<{ onSlow: () => void }> = ({ onSlow }) => {
  const s = useRef({ warm: 0, frames: 0, slow: 0 });
  useFrame((_, delta) => {
    const w = s.current;
    // Ignora o carregamento e as pausas da aba.
    if (delta > 0.25 || (w.warm += delta) < 3) return;
    w.frames++;
    if (delta > 0.03) w.slow++;
    if (w.frames < 60) return;
    if (w.slow > 40) {
      onSlow();
      w.warm = 2;
    }
    w.frames = 0;
    w.slow = 0;
  });
  return null;
};

type SceneProps = {
  /** Posição contínua do scroll em capítulos (0 = primeiro). */
  progress: React.MutableRefObject<number>;
  chapter: ChapterRef;
};

/** Avisa quando os objetos já estão carregados e desenhados. */
const Ready: React.FC<{ onReady: () => void }> = ({ onReady }) => {
  useEffect(() => {
    const id = requestAnimationFrame(onReady);
    return () => cancelAnimationFrame(id);
  }, [onReady]);
  return null;
};

const INTRO_POS: Vec3 = [0, 2.75, 0];
const PDV_POS: Vec3 = [1.2, 3.1, -0.4];
const AGENDA_POS: Vec3 = [0.4, 3.2, -0.4];
const DELIVERY_POS: Vec3 = [0.3, 3.1, 0];
const FINANCE_POS: Vec3 = [0.2, 3.5, 0.4];

/** Reflexo mais contido, para as cores dos objetos não lavarem. */
const SoftReflections: React.FC = () => {
  const { scene } = useThree();
  useEffect(() => {
    scene.traverse((o) => {
      const m = (o as THREE.Mesh).material;
      if (m instanceof THREE.MeshStandardMaterial) m.envMapIntensity = m.metalness > 0.5 ? 0.9 : 0.42;
    });
  }, [scene]);
  return null;
};

const InnovationScene: React.FC<SceneProps & { active: boolean; onReady: () => void }> = ({
  progress,
  chapter,
  active,
  onReady,
}) => {
  const still = useMemo(prefersReducedMotion, []);
  const near = useRef(0);
  const scroll = useRef(0);
  // Equilíbrio entre nitidez e leveza; desce até 2x se o aparelho não acompanhar.
  const [maxDpr, setMaxDpr] = useState(2.5);
  const onSlow = useCallback(() => setMaxDpr((d) => Math.max(2, d - 0.25)), []);
  const ground = useRef<Relief | null>(null);
  const follow = useMemo(() => new THREE.Vector3(), []);
  // O mapa é a parte mais pesada: só carrega depois que a abertura está na tela.
  const [withMap, setWithMap] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setWithMap(true), 900);
    return () => window.clearTimeout(id);
  }, []);
  const shared: Shared = { chapter, still };
  const stage = { ...shared, scroll };
  return (
    <Canvas
      camera={{ position: SHOTS[0].pos, fov: 40, near: 0.1, far: 80 }}
      dpr={[1, maxDpr]}
      frameloop={active ? 'always' : 'never'}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      style={{ touchAction: 'pan-y' }}
    >
      <Studio />
      <SpeedGuard onSlow={onSlow} />
      <directionalLight position={[-6, 9, 5]} intensity={1.6} color="#fff1d6" />
      <Rig progress={progress} scroll={scroll} near={near} follow={follow} ground={ground} still={still} />
      <Floor near={near} still={still} />
      <Suspense fallback={null}>
        <Station id={INTRO} position={INTRO_POS} rotationY={-0.12} glow="#3b82f6" {...stage}>
          <Solutions still={still} />
        </Station>
        <Station id={PDV} position={PDV_POS} rotationY={0.42} scale={0.86} glow="#3b82f6" {...stage}>
          <PosTerminal still={still} />
        </Station>
        <Station id={AGENDA} position={AGENDA_POS} rotationY={-0.2} scale={0.86} glow="#10b981" {...stage}>
          <CalendarBoard still={still} />
        </Station>
        <Station id={DELIVERY} position={DELIVERY_POS} rotationY={0.2} scale={0.95} glow="#f97316" {...stage}>
          <DeliveryKit still={still} />
        </Station>
        <Station id={FINANCE} position={FINANCE_POS} rotationY={0} scale={0.86} glow="#fbbf24" {...stage}>
          <FinanceClock still={still} />
        </Station>
        <SoftReflections />
        <Ready onReady={onReady} />
      </Suspense>
      {withMap && (
        <Suspense fallback={null}>
          <CityMap follow={follow} near={near} ground={ground} {...shared} />
          <SoftReflections />
        </Suspense>
      )}
    </Canvas>
  );
};

export default InnovationScene;
