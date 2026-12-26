import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { crisp, FONT, makeTexture, RoundedSlab, roundRectShape, type Vec3 } from './shapes';

/** Segundos em que cada projeto fica na tela, já com a troca. */
const SLIDE = 2.8;

/** Plano de cantos arredondados com UV de 0 a 1. */
const RoundedPlane: React.FC<{
  size: [number, number];
  radius: number;
  position?: Vec3;
  material?: THREE.Material;
  children?: React.ReactNode;
}> = ({ size, radius, position, material, children }) => {
  const [w, h] = size;
  const geometry = useMemo(() => {
    const g = new THREE.ShapeGeometry(roundRectShape(w, h, radius), 10);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / w + 0.5, uv.getY(i) / h + 0.5);
    return g;
  }, [w, h, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} position={position} {...(material ? { material } : {})}>
      {children}
    </mesh>
  );
};

/** Tela que troca entre projetos reais. Todas usam o mesmo relógio, então notebook e celular mudam juntos. */
export const Slideshow: React.FC<{
  images: string[];
  size: [number, number];
  radius: number;
  still: boolean;
  delay?: number;
}> = ({ images, size, radius, still, delay = 0 }) => {
  const gl = useThree((s) => s.gl);
  const maps = useLoader(THREE.TextureLoader, images);
  const material = useMemo(() => {
    maps.forEach((m) => {
      m.colorSpace = THREE.SRGBColorSpace;
      m.anisotropy = gl.capabilities.getMaxAnisotropy();
      m.needsUpdate = true;
      // Envia já para a placa de vídeo: a primeira troca não engasga.
      gl.initTexture(m);
    });
    return new THREE.ShaderMaterial({
      uniforms: { a: { value: maps[0] }, b: { value: maps[1] }, k: { value: 0 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform sampler2D a, b; uniform float k; varying vec2 vUv;
        void main() {
          float w = smoothstep(0.0, 0.18, k * 1.18 - vUv.x);
          vec3 c = mix(texture2D(a, vUv + vec2(k * 0.06, 0.0), -0.75).rgb, texture2D(b, vUv, -0.75).rgb, w);
          // Brilho de vidro, bem leve, na diagonal.
          c += 0.05 * smoothstep(0.35, 0.0, abs(vUv.x + vUv.y * 0.5 - 1.15));
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    });
  }, [maps, gl]);
  useEffect(() => () => material.dispose(), [material]);
  useFrame(({ clock }) => {
    if (still) return;
    const t = Math.max(0, clock.elapsedTime - delay) / SLIDE;
    const i = Math.floor(t);
    material.uniforms.a.value = maps[i % maps.length];
    material.uniforms.b.value = maps[(i + 1) % maps.length];
    material.uniforms.k.value = THREE.MathUtils.smootherstep(t - i, 0.74, 1);
  });
  return <RoundedPlane size={size} radius={radius} material={material} />;
};

/* ---------- Notebook ---------- */

/** Teclado ABNT: cada tecla é [rótulo, largura]. As linhas somam 14,5 unidades. */
const KEYS: [string, number][][] = [
  [['esc', 1.5], ...Array.from({ length: 12 }, (_, i): [string, number] => [`F${i + 1}`, 1]), ['', 1]],
  [["'", 1], ...[...'1234567890-='].map((k): [string, number] => [k, 1]), ['⌫', 1.5]],
  [['tab', 1.5], ...[...'QWERTYUIOP´['].map((k): [string, number] => [k, 1]), ['', 1]],
  [['caps', 1.75], ...[...'ASDFGHJKLÇ~'].map((k): [string, number] => [k, 1]), ['enter', 1.75]],
  [['shift', 1.25], ...[...'\\ZXCVBNM,.;/'].map((k): [string, number] => [k, 1]), ['shift', 1.25]],
  [['fn', 1], ['ctrl', 1], ['alt', 1], ['', 1.25], ['', 5], ['', 1.25], ['alt', 1], ['←', 1], ['↓', 1], ['→', 1]],
];
const UNIT = 0.18;
const ROW = 0.166;
const BOARD: [number, number] = [14.5 * UNIT, 6 * ROW];

const Keyboard: React.FC = () => {
  const keys = useMemo(
    () =>
      KEYS.flatMap((row, r) => {
        let x = -BOARD[0] / 2;
        return row.map(([label, units]) => {
          const w = units * UNIT;
          x += w;
          return { label, w, x: x - w / 2, y: BOARD[1] / 2 - (r + 0.5) * ROW };
        });
      }),
    []
  );
  const geometry = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(roundRectShape(0.15, 0.136, 0.026), {
      depth: 0.012,
      bevelSize: 0.005,
      bevelThickness: 0.005,
      bevelSegments: 2,
      curveSegments: 4,
    });
    return g;
  }, []);
  const legends = useMemo(() => {
    const k = 780;
    const t = makeTexture(Math.round(BOARD[0] * k), Math.round(BOARD[1] * k), (ctx) => {
      ctx.fillStyle = '#e2e8f0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      keys.forEach(({ label, x, y }) => {
        ctx.font = `600 ${label.length > 1 ? 30 : 48}px ${FONT}`;
        ctx.fillText(label, (x + BOARD[0] / 2) * k, (BOARD[1] / 2 - y) * k);
      });
    });
    t.anisotropy = 16;
    return t;
  }, [keys]);
  useEffect(
    () => () => {
      geometry.dispose();
      legends.dispose();
    },
    [geometry, legends]
  );
  const mesh = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    keys.forEach(({ w, x, y }, i) => {
      m.makeScale((w - 0.02) / 0.16, 1, 1).setPosition(x, y, 0);
      mesh.current!.setMatrixAt(i, m);
    });
    mesh.current!.instanceMatrix.needsUpdate = true;
  }, [keys]);
  return (
    <group>
      <RoundedPlane size={[BOARD[0] + 0.05, BOARD[1] + 0.05]} radius={0.05}>
        <meshStandardMaterial color="#0a0d13" roughness={0.8} />
      </RoundedPlane>
      <instancedMesh ref={mesh} args={[geometry, undefined, keys.length]} frustumCulled={false}>
        <meshStandardMaterial color="#232a36" roughness={0.55} metalness={0.1} />
      </instancedMesh>
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={BOARD} />
        <meshBasicMaterial map={legends} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
};

const Aluminum: React.FC<{ color?: string }> = ({ color = '#c9ced7' }) => (
  <meshStandardMaterial color={color} metalness={0.88} roughness={0.34} />
);

/** Notebook de alumínio com teclado de verdade. A dobradiça fica na origem. */
export const Laptop: React.FC<{ images: string[]; still: boolean }> = ({ images, still }) => (
  <group>
    <group rotation={[-0.27, 0, 0]}>
      <group position={[0, 1.02, 0]}>
        <RoundedSlab size={[2.98, 1.94, 0.03]} radius={0.11} bevel={0.012}>
          <Aluminum />
        </RoundedSlab>
        <RoundedPlane size={[2.96, 1.92]} radius={0.1} position={[0, 0, 0.0285]}>
          <meshStandardMaterial color="#05070b" roughness={0.25} metalness={0.2} />
        </RoundedPlane>
        <group position={[0, 0, 0.031]}>
          <Slideshow images={images} size={[2.84, 1.775]} radius={0.035} still={still} />
        </group>
        <mesh position={[0, 0.923, 0.031]}>
          <circleGeometry args={[0.013, 20]} />
          <meshBasicMaterial color="#27405f" />
        </mesh>
      </group>
    </group>
    <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0.005, 0]}>
      <cylinderGeometry args={[0.036, 0.036, 2.35, 20]} />
      <meshStandardMaterial color="#2b313c" metalness={0.8} roughness={0.4} />
    </mesh>
    <group rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 1.04]}>
      <RoundedSlab size={[2.96, 2.02, 0.05]} radius={0.12} bevel={0.022}>
        <Aluminum />
      </RoundedSlab>
      <group position={[0, 0.41, 0.048]}>
        <Keyboard />
      </group>
      <RoundedPlane size={[1.21, 0.71]} radius={0.055} position={[0, -0.57, 0.048]}>
        <meshStandardMaterial color="#7f8794" metalness={0.6} roughness={0.5} />
      </RoundedPlane>
      <RoundedPlane size={[1.19, 0.69]} radius={0.05} position={[0, -0.57, 0.049]}>
        <Aluminum color="#b9bfc9" />
      </RoundedPlane>
    </group>
  </group>
);

/* ---------- Celular ---------- */

/** Hora, sinal e bateria no topo de uma tela de 512 px de largura. */
export function drawStatusBar(ctx: CanvasRenderingContext2D, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.font = `700 26px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('9:41', 52, 46);
  [8, 13, 18, 23].forEach((h, i) => ctx.fillRect(376 + i * 8, 46 - h, 5, h));
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(420, 25, 42, 21, 6);
  ctx.stroke();
  ctx.fillRect(425, 30, 27, 11);
  ctx.fillRect(465, 31, 4, 9);
  ctx.restore();
}

/** Área de tela para um celular de tamanho `size`. */
const inset = ([w, h]: [number, number]): [number, number] => [w - 0.07, h - 0.07];

/** Aro de titânio, vidro preto, botões e câmera. O conteúdo da tela entra por `screen`. */
export const Phone: React.FC<{
  size?: [number, number];
  position: Vec3;
  rotation?: Vec3;
  map?: THREE.Texture;
  images?: string[];
  still?: boolean;
}> = ({ size = [1, 1.93], position, rotation = [0, 0, 0], map, images, still = false }) => {
  const [w, h] = size;
  const screen = inset(size);
  const buttons: [number, number, number][] = [
    [1, h * 0.17, 0.24],
    [-1, h * 0.3, 0.08],
    [-1, h * 0.2, 0.15],
    [-1, h * 0.1, 0.15],
  ];
  return (
    <group position={position} rotation={rotation}>
      <RoundedSlab size={[w, h, 0.07]} radius={0.16} bevel={0.018}>
        <meshStandardMaterial color="#a3a9b4" metalness={0.92} roughness={0.27} />
      </RoundedSlab>
      {buttons.map(([side, y, length]) => (
        <mesh key={`${side}${y}`} position={[side * (w / 2 + 0.02), y, 0]}>
          <boxGeometry args={[0.018, length, 0.032]} />
          <meshStandardMaterial color="#8b929e" metalness={0.92} roughness={0.3} />
        </mesh>
      ))}
      <RoundedPlane size={[w + 0.012, h + 0.012]} radius={0.16} position={[0, 0, 0.0545]}>
        <meshStandardMaterial color="#030407" roughness={0.2} metalness={0.1} />
      </RoundedPlane>
      <group position={[0, 0, 0.056]}>
        {images ? (
          <Slideshow images={images} size={screen} radius={0.125} still={still} delay={0.12} />
        ) : (
          <RoundedPlane size={screen} radius={0.125}>
            <meshBasicMaterial map={map} onBeforeCompile={crisp} toneMapped={false} />
          </RoundedPlane>
        )}
      </group>
      <RoundedPlane size={[0.25, 0.072]} radius={0.035} position={[0, screen[1] / 2 - 0.068, 0.0575]}>
        <meshBasicMaterial color="#000000" />
      </RoundedPlane>
      <mesh position={[0.085, screen[1] / 2 - 0.068, 0.0585]}>
        <circleGeometry args={[0.018, 20]} />
        <meshBasicMaterial color="#16243d" />
      </mesh>
    </group>
  );
};
