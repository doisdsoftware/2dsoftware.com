import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import reliefUrl from '../../assets/mapa/relevo.bin?url';
import imageUrl from '../../assets/mapa/campos.webp';
import imageSmallUrl from '../../assets/mapa/campos-m.webp';

/**
 * Relevo e imagem reais de Campos do Jordão.
 * - relevo.bin: grade 320×226 (uint16), metros = valor / 40 + 600. Fonte: Terrain Tiles (AWS Open Data).
 * - campos.webp: Sentinel-2 de 19/07/2026, com luz e sombra calculadas a partir do relevo.
 * Área: -45,692 a -45,462 de longitude e -22,805 a -22,655 de latitude (cerca de 24 × 17 km).
 */
const COLS = 320;
const ROWS = 226;
export const MAP_W = 15;
export const MAP_D = MAP_W / 1.4144;
const BASE_M = 600;
/** Unidades da cena por metro, com o relevo exagerado 2,1 vezes. */
const PER_METER = (MAP_W / 23600) * 2.1;
const FLOOR = -0.75;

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
  uRise: { value: number };
  uFocus: { value: number };
  uPulse: { value: number };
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

  /** Laterais do bloco, como um corte de terra. */
  const walls = useMemo(() => {
    const pts: [number, number][] = [];
    const n = 160;
    const hw = MAP_W / 2;
    const hd = MAP_D / 2;
    for (let i = 0; i < n; i++) pts.push([-hw + (i / n) * MAP_W, hd]);
    for (let i = 0; i < n; i++) pts.push([hw, hd - (i / n) * MAP_D]);
    for (let i = 0; i < n; i++) pts.push([hw - (i / n) * MAP_W, -hd]);
    for (let i = 0; i <= n; i++) pts.push([-hw, -hd + (i / n) * MAP_D]);
    const pos: number[] = [];
    const idx: number[] = [];
    pts.forEach(([x, z], i) => {
      pos.push(x, height(x, z), z, x, FLOOR, z);
      if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    return geo;
  }, [height]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { ...uniforms, uMap: { value: map } },
        vertexShader: `
          uniform float uRise;
          varying vec2 vUv;
          varying vec3 vPos;
          void main() {
            vUv = uv;
            vPos = position;
            // O relevo se levanta do centro para as bordas.
            float k = smoothstep(0.0, 1.0, clamp(uRise * 2.0 - length(position.xz) / 9.0, 0.0, 1.0));
            vec3 p = position;
            p.y *= k;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }`,
        fragmentShader: `
          uniform sampler2D uMap;
          uniform float uTime, uFocus, uPulse;
          uniform vec2 uCenter;
          varying vec2 vUv;
          varying vec3 vPos;
          void main() {
            vec3 c = texture2D(uMap, vUv).rgb;
            // Curvas de nível reveladas por um pulso que sai do centro da cidade.
            float d = distance(vPos.xz, uCenter);
            float front = fract(uTime * 0.11) * 13.0;
            float band = smoothstep(front - 2.4, front, d) * (1.0 - smoothstep(front, front + 0.08, d));
            float h = vPos.y * 7.0;
            float line = 1.0 - smoothstep(0.0, 1.4, abs(fract(h - 0.5) - 0.5) / fwidth(h));
            float edge = 1.0 - smoothstep(0.0, 0.07, abs(d - front));
            c += vec3(0.24, 0.72, 1.0) * uPulse * band * (line * 0.42 + edge * 0.3) * (1.0 - front / 13.0);
            c = mix(c, c * vec3(0.26, 0.34, 0.5), uFocus);
            gl_FragColor = vec4(c, 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    [map, uniforms]
  );

  const wallMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        uniforms,
        vertexShader: `
          uniform float uRise;
          varying float vY;
          void main() {
            float k = smoothstep(0.0, 1.0, clamp(uRise * 2.0 - length(position.xz) / 9.0, 0.0, 1.0));
            vec3 p = position;
            if (p.y > 0.0) p.y *= k;
            vY = p.y;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }`,
        fragmentShader: `
          uniform float uFocus;
          varying float vY;
          void main() {
            float strata = 0.5 + 0.5 * sin(vY * 34.0 + sin(vY * 11.0) * 2.0);
            vec3 c = mix(vec3(0.012, 0.03, 0.08), vec3(0.09, 0.12, 0.16), smoothstep(-0.75, 1.5, vY));
            c += strata * 0.012;
            gl_FragColor = vec4(c * (1.0 - uFocus * 0.5), 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    [uniforms]
  );

  useEffect(
    () => () => {
      surface.dispose();
      walls.dispose();
      material.dispose();
      wallMaterial.dispose();
    },
    [surface, walls, material, wallMaterial]
  );

  return (
    <group>
      <mesh geometry={surface} material={material} />
      <mesh geometry={walls} material={wallMaterial} />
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
        [-5.2, 1.3, 3.2, 4.2, 0.07],
        [5.4, 1.0, 3.9, 5.2, 0.06],
        [3.4, 0.95, 4.6, 4.4, 0.08],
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
        0.85 * uniforms.uRise.value * (1 - uniforms.uFocus.value * 0.75);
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
