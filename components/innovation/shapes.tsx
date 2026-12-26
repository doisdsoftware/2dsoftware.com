import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';

export type Vec3 = [number, number, number];

export function makeTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d')!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export const FONT = 'Sora, Inter, system-ui, sans-serif';

export function roundRectShape(w: number, h: number, r: number) {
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

export const RoundedSlab: React.FC<{
  size: Vec3;
  radius?: number;
  bevel?: number;
  position?: Vec3;
  children: React.ReactNode;
}> = ({ size, radius = 0.1, bevel = 0.02, position, children }) => {
  const [w, h, d] = size;
  const geometry = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(roundRectShape(w, h, radius), {
      depth: d,
      bevelEnabled: true,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 4,
      curveSegments: 12,
    });
    g.translate(0, 0, -d / 2);
    return g;
  }, [w, h, d, radius, bevel]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} position={position}>
      {children}
    </mesh>
  );
};
