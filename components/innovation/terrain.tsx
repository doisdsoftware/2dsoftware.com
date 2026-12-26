import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import reliefUrl from '../../assets/mapa/relevo.bin?url';
import townUrl from '../../assets/mapa/cidade.bin?url';
import imageUrl from '../../assets/mapa/campos.webp';
import imageSmallUrl from '../../assets/mapa/campos-m.webp';

/**
 * Relevo e imagem reais de Campos do Jordão.
 * - relevo.bin: grade 480×339 (uint16), metros = valor / 40 + 600. Fonte: Terrain Tiles (AWS Open Data).
 * - campos.webp: Sentinel-2 de 19/07/2026, com luz e sombra calculadas a partir do relevo.
 * Área: -45,692 a -45,462 de longitude e -22,805 a -22,655 de latitude (cerca de 24 × 17 km).
 */
const COLS = 480;
const ROWS = 339;
export const MAP_W = 15;
export const MAP_D = MAP_W / 1.4144;
const BASE_M = 600;
/** Unidades da cena por metro, com o relevo exagerado 2,1 vezes. */
const PER_METER = (MAP_W / 23600) * 2.1;

/** Converte frações da imagem (0 a 1, a partir do canto noroeste) em x e z da cena. */
export const at = (u: number, v: number): [number, number] => [(u - 0.5) * MAP_W, (v - 0.5) * MAP_D];

export type Relief = (x: number, z: number) => number;

export function useRelief(): { grid: Uint16Array; height: Relief } {
  const buffer = useLoader(THREE.FileLoader, reliefUrl, (l) =>
    l.setResponseType('arraybuffer')
  ) as unknown as ArrayBuffer;
  return useMemo(() => {
    const grid = new Uint16Array(buffer);
    const height: Relief = (x, z) => {
      const c = THREE.MathUtils.clamp((x / MAP_W + 0.5) * (COLS - 1), 0, COLS - 1.001);
      const r = THREE.MathUtils.clamp((z / MAP_D + 0.5) * (ROWS - 1), 0, ROWS - 1.001);
      const c0 = Math.floor(c);
      const r0 = Math.floor(r);
      const g = (cc: number, rr: number) => grid[rr * COLS + cc];
      const top = THREE.MathUtils.lerp(g(c0, r0), g(c0 + 1, r0), c - c0);
      const bottom = THREE.MathUtils.lerp(g(c0, r0 + 1), g(c0 + 1, r0 + 1), c - c0);
      return (THREE.MathUtils.lerp(top, bottom, r - r0) / 40) * PER_METER;
    };
    return { grid, height };
  }, [buffer]);
}

export type TerrainUniforms = {
  uTime: { value: number };
  /** 0 = plano e invisível, 1 = relevo completo. */
  uRise: { value: number };
  uCenter: { value: THREE.Vector2 };
};

export const Terrain: React.FC<{ height: Relief; uniforms: TerrainUniforms }> = ({ height, uniforms }) => {
  const { gl, size } = useThree();
  const small = size.width < 768;
  const map = useLoader(THREE.TextureLoader, small ? imageSmallUrl : imageUrl);

  useEffect(() => {
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    map.needsUpdate = true;
  }, [map, gl]);

  const surface = useMemo(() => {
    const step = small ? 2 : 1;
    const geo = new THREE.PlaneGeometry(
      MAP_W,
      MAP_D,
      Math.floor((COLS - 1) / step),
      Math.floor((ROWS - 1) / step)
    );
    geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
    return geo;
  }, [height, small]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        uniforms: { ...uniforms, uMap: { value: map } },
        vertexShader: `
          uniform float uRise;
          varying vec2 vUv;
          varying vec3 vPos;
          varying float vDepth;
          void main() {
            vUv = uv;
            vPos = position;
            // O relevo se levanta do centro para as bordas.
            float k = smoothstep(0.0, 1.0, clamp(uRise * 2.0 - length(position.xz) / 9.0, 0.0, 1.0));
            vec4 mv = modelViewMatrix * vec4(position.x, position.y * k, position.z, 1.0);
            vDepth = -mv.z;
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: `
          uniform sampler2D uMap;
          uniform float uTime, uRise;
          uniform vec2 uCenter;
          varying vec2 vUv;
          varying vec3 vPos;
          varying float vDepth;
          void main() {
            vec3 c = texture2D(uMap, vUv, -0.5).rgb;
            // Sombra leve de nuvens passando.
            vec2 q = vPos.xz * 0.42 + vec2(uTime * 0.035, uTime * 0.012);
            float cloud = sin(q.x + sin(q.y * 1.7)) * sin(q.y * 1.3 + sin(q.x * 1.1));
            c *= 1.0 - 0.22 * smoothstep(0.35, 0.9, cloud);
            // Onda de luz enquanto o mapa se abre.
            float d = distance(vPos.xz, uCenter);
            float front = uRise * 12.0;
            float edge = (1.0 - smoothstep(0.0, 0.5, abs(d - front))) * (1.0 - uRise);
            c += vec3(0.3, 0.75, 1.0) * edge;
            // Ar da serra: mais claro e azulado ao longe.
            c = mix(c, vec3(0.2, 0.36, 0.58), smoothstep(7.0, 21.0, vDepth) * 0.6);
            // As bordas somem na névoa, sem corte.
            vec2 m = min(vUv, 1.0 - vUv);
            float n = 0.012 * sin(vUv.x * 60.0) * sin(vUv.y * 47.0);
            float a = smoothstep(0.0, 0.13, m.x + n) * smoothstep(0.0, 0.15, m.y + n);
            gl_FragColor = vec4(c, a * smoothstep(0.0, 0.25, uRise));
            #include <colorspace_fragment>
          }`,
      }),
    [map, uniforms]
  );

  useEffect(
    () => () => {
      surface.dispose();
      material.dispose();
    },
    [surface, material]
  );

  return <mesh geometry={surface} material={material} />;
};

type TownData = { houses: Float32Array; trees: Float32Array };

/** cidade.bin: quantidade de casas e de árvores (uint16) e as posições u, v, tiradas das cores da imagem. */
function useTown(): TownData {
  const buffer = useLoader(THREE.FileLoader, townUrl, (l) =>
    l.setResponseType('arraybuffer')
  ) as unknown as ArrayBuffer;
  return useMemo(() => {
    const raw = new Uint16Array(buffer);
    const read = (from: number, count: number) =>
      Float32Array.from(raw.subarray(from, from + count * 2), (v) => v / 65535);
    return { houses: read(2, raw[0]), trees: read(2 + raw[0] * 2, raw[1]) };
  }, [buffer]);
}

const WALLS = ['#fdf6e8', '#f6e7cf', '#ffffff', '#f3d9b8', '#e9e4da'];
const ROOFS = ['#8f4a35', '#74402f', '#a0604a', '#5d4a41', '#6b3b2e', '#7a6a60'];
const LEAVES = ['#1f4a20', '#2a5a28', '#1a3f1e', '#35682c'];

/** Casinhas com telhado e árvores (pinheiros e araucárias) sobre a cidade e a mata. */
export const Town: React.FC<{ height: Relief; uniforms: TerrainUniforms }> = ({ height, uniforms }) => {
  const { size } = useThree();
  const step = size.width < 768 ? 2 : 1;
  const { houses, trees } = useTown();
  const group = useRef<THREE.Group>(null);

  const meshes = useMemo(() => {
    const rand = (i: number) => {
      const x = Math.sin(i * 127.1 + 11.7) * 43758.5453;
      return x - Math.floor(x);
    };
    const wallGeo = new THREE.BoxGeometry(1, 0.7, 1.25);
    wallGeo.translate(0, 0.35, 0);
    const roofGeo = new THREE.CylinderGeometry(0.01, 0.86, 0.62, 4, 1);
    roofGeo.rotateY(Math.PI / 4);
    roofGeo.scale(1, 1, 1.25);
    roofGeo.translate(0, 1.0, 0);
    const pineGeo = new THREE.ConeGeometry(0.42, 1.5, 6);
    pineGeo.translate(0, 0.95, 0);
    // Araucária: tronco alto e copa em taça.
    const cup = new THREE.CylinderGeometry(0.75, 0.16, 0.42, 7);
    cup.translate(0, 1.55, 0);
    const trunkGeo = new THREE.CylinderGeometry(0.06, 0.1, 1.5, 5);
    trunkGeo.translate(0, 0.72, 0);

    const lit = (color = '#ffffff') => new THREE.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true });
    const o = new THREE.Object3D();
    const color = new THREE.Color();
    const make = (
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      list: Float32Array,
      ids: number[],
      scale: (i: number) => number,
      palette?: string[]
    ) => {
      const mesh = new THREE.InstancedMesh(geo, mat, ids.length);
      ids.forEach((i, k) => {
        const [x, z] = at(list[i * 2], list[i * 2 + 1]);
        o.position.set(x, height(x, z) - 0.004, z);
        o.rotation.set(0, rand(i) * Math.PI, 0);
        o.scale.setScalar(scale(i));
        o.updateMatrix();
        mesh.setMatrixAt(k, o.matrix);
        if (palette) mesh.setColorAt(k, color.set(palette[Math.floor(rand(i + 0.5) * palette.length)]));
      });
      mesh.frustumCulled = false;
      return mesh;
    };
    // Fora da faixa em que o relevo some na névoa, senão ficariam flutuando.
    const inside = (v: number) => v > 0.14 && v < 0.86;
    const ids = (list: Float32Array) =>
      Array.from({ length: Math.floor(list.length / 2 / step) }, (_, i) => i * step).filter(
        (i) => inside(list[i * 2]) && inside(list[i * 2 + 1])
      );
    const houseIds = ids(houses);
    const treeIds = ids(trees);
    const pines = treeIds.filter((i) => rand(i + 9) > 0.35);
    const araucarias = treeIds.filter((i) => rand(i + 9) <= 0.35);
    const houseSize = (i: number) => 0.026 + rand(i + 3) * 0.018;
    const treeSize = (i: number) => 0.03 + rand(i + 5) * 0.026;
    return [
      make(wallGeo, lit(), houses, houseIds, houseSize, WALLS),
      make(roofGeo, lit(), houses, houseIds, houseSize, ROOFS),
      make(pineGeo, lit(), trees, pines, treeSize, LEAVES),
      make(cup, lit(), trees, araucarias, treeSize, LEAVES),
      make(trunkGeo, lit('#6b4f3a'), trees, araucarias, treeSize),
    ];
  }, [houses, trees, height, step]);

  useEffect(
    () => () =>
      meshes.forEach((m) => {
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
        m.dispose();
      }),
    [meshes]
  );

  // Brotam do chão quando a câmera se aproxima; de longe, a imagem de satélite basta.
  useFrame(({ camera }) => {
    if (!group.current) return;
    const k = uniforms.uRise.value * (1 - THREE.MathUtils.smoothstep(camera.position.y, 4.4, 6.6));
    group.current.visible = k > 0.02;
    group.current.position.y = (k - 1) * 0.12;
  });

  return (
    <group ref={group}>
      {meshes.map((m, i) => (
        <primitive key={i} object={m} />
      ))}
    </group>
  );
};

/** Névoa baixa que atravessa os vales. */
export const Mist: React.FC<{ still: boolean; uniforms: TerrainUniforms }> = ({ still, uniforms }) => {
  const group = useRef<THREE.Group>(null);
  const texture = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    for (let i = 0; i < 46; i++) {
      const a = i * 2.39996;
      const r = Math.sqrt(i / 46);
      const x = 256 + Math.cos(a) * r * 165;
      const y = 128 + Math.sin(a) * r * 58;
      const s = 34 + ((i * 37) % 34);
      const g = ctx.createRadialGradient(x, y, 0, x, y, s);
      g.addColorStop(0, 'rgba(226,240,255,0.17)');
      g.addColorStop(1, 'rgba(226,240,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 256);
    }
    return new THREE.CanvasTexture(c);
  }, []);
  const banks = useMemo(
    () =>
      [
        [-5.8, 1.35, -3.6, 4.6, 0.05],
        [-4.4, 1.6, 1.8, 3.4, 0.07],
        [4.4, 1.5, 1.6, 3.6, 0.06],
        [2.2, 1.4, 2.4, 3.4, 0.08],
        [6.2, 1.9, 0.4, 3.4, 0.05],
        [-2.2, 2.35, -4.2, 4.0, 0.06],
      ] as const,
    []
  );
  useFrame(({ clock }) => {
    group.current?.children.forEach((m, i) => {
      const [x, , , , speed] = banks[i];
      const t = still ? 0 : clock.elapsedTime;
      m.position.x = x + Math.sin(t * speed + i * 1.7) * 1.3;
      ((m as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity =
        0.75 * uniforms.uRise.value;
    });
  });
  return (
    <group ref={group}>
      {banks.map(([x, y, z, s], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[-Math.PI / 2 + 0.35, 0, 0.3]} renderOrder={4}>
          <planeGeometry args={[s, s * 0.5]} />
          <meshBasicMaterial map={texture} transparent depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};
