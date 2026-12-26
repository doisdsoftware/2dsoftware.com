import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import convention from '../../assets/telas/convention.webp';
import explorer from '../../assets/telas/city-explorer.webp';
import ame from '../../assets/telas/ame-campos.webp';
import patinhas from '../../assets/telas/patinhas.webp';
import conventionPhone from '../../assets/telas/convention-celular.webp';
import explorerPhone from '../../assets/telas/city-explorer-celular.webp';
import amePhone from '../../assets/telas/ame-campos-celular.webp';
import patinhasPhone from '../../assets/telas/patinhas-celular.webp';
import { drawStatusBar, Laptop, Phone } from './devices';
import { Toast } from './objects';
import { crisp, FONT, makeTexture, type Vec3 } from './shapes';
import { Scooter } from './vehicles';

/** Mesma ordem nas duas telas: o projeto aparece no notebook e no celular ao mesmo tempo. */
const DESKTOP = [convention, explorer, ame, patinhas];
const MOBILE = [conventionPhone, explorerPhone, amePhone, patinhasPhone];

const ICONS: Record<string, string> = {
  site: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z M2 12h20 M12 2a15 15 0 0 1 0 20 M12 2a15 15 0 0 0 0 20',
  app: 'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z M11 18h2',
  shop: 'M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z M3 6h18 M16 10a4 4 0 0 1-8 0',
  system: 'M3 3v18h18 M8 17v-5 M13 17V7 M18 17v-8',
  ai: 'M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z M8 10h.01 M12 10h.01 M16 10h.01',
  map: 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
};

const SERVICES: { icon: string; label: string; color: string; position: Vec3 }[] = [
  { icon: 'site', label: 'Sites', color: '#2563eb', position: [-0.95, 2.35, -0.3] },
  { icon: 'app', label: 'Aplicativos', color: '#7c3aed', position: [2.3, 1.95, 0] },
  { icon: 'shop', label: 'Lojas online', color: '#ea580c', position: [-0.95, -0.44, 1.75] },
  { icon: 'system', label: 'Sistemas', color: '#0891b2', position: [0.95, 2.55, -0.3] },
  { icon: 'ai', label: 'Agentes de IA', color: '#059669', position: [0.55, -0.66, 1.75] },
  { icon: 'map', label: 'Mapas', color: '#dc2626', position: [2.05, -0.78, 1.4] },
];

const ServiceCard: React.FC<(typeof SERVICES)[number] & { order: number; still: boolean }> = ({
  icon,
  label,
  color,
  position,
  order,
  still,
}) => {
  const ref = useRef<THREE.Group>(null);
  const { map, w } = useMemo(() => {
    const probe = document.createElement('canvas').getContext('2d')!;
    probe.font = `700 62px ${FONT}`;
    const width = Math.ceil(probe.measureText(label).width) + 236;
    const texture = makeTexture(width, 168, (ctx) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(0, 0, width, 168, 50);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(24, 24, 120, 120, 34);
      ctx.fill();
      ctx.save();
      ctx.translate(46, 46);
      ctx.scale(76 / 24, 76 / 24);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke(new Path2D(ICONS[icon]));
      ctx.restore();
      ctx.fillStyle = '#0f172a';
      ctx.font = `700 62px ${FONT}`;
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 176, 88);
    });
    return { map: texture, w: width / 168 };
  }, [icon, label, color]);
  useEffect(() => () => map.dispose(), [map]);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = still ? 99 : clock.elapsedTime;
    const k = THREE.MathUtils.smootherstep(t, 0.5 + order * 0.14, 1.2 + order * 0.14);
    ref.current.scale.setScalar(Math.max(0.001, k));
    ref.current.position.y = position[1] + (still ? 0 : Math.sin(t * 0.9 + order * 1.7) * 0.07);
    ref.current.rotation.y = 0.16 + (still ? 0 : Math.sin(t * 0.6 + order) * 0.08);
  });
  return (
    <group ref={ref} position={position}>
      <mesh renderOrder={15}>
        <planeGeometry args={[0.4 * w, 0.4]} />
        <meshBasicMaterial map={map} onBeforeCompile={crisp} transparent toneMapped={false} />
      </mesh>
    </group>
  );
};

/** Abertura: o que a 2D cria, em volta de telas de projetos reais. */
export const Solutions: React.FC<{ still: boolean }> = ({ still }) => (
  <group>
    <group position={[-0.2, 0.08, -0.55]} rotation={[0.05, 0, 0]} scale={0.94}>
      <Laptop images={DESKTOP} still={still} />
    </group>
    <Phone images={MOBILE} size={[0.93, 1.93]} position={[1.98, 0.42, 1.15]} rotation={[-0.06, -0.14, 0]} still={still} />
    {SERVICES.map((s, i) => (
      <ServiceCard key={s.label} {...s} order={i} still={still} />
    ))}
  </group>
);

/** Delivery: pedido no celular e moto a caminho. */
export const DeliveryKit: React.FC<{ still: boolean }> = ({ still }) => {
  const map = useMemo(
    () =>
      makeTexture(512, 1024, (ctx) => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 512, 1024);
        ctx.fillStyle = '#ea580c';
        ctx.fillRect(0, 0, 512, 190);
        drawStatusBar(ctx, '#ffffff');
        ctx.translate(0, 58);
        ctx.fillStyle = '#ffffff';
        ctx.font = `700 38px ${FONT}`;
        ctx.fillText('Seu pedido', 34, 88);
        // Ruas e rota
        ctx.fillStyle = '#eef2f7';
        ctx.fillRect(0, 132, 512, 300);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 20;
        [
          [0, 220, 512, 190],
          [0, 340, 512, 370],
          [120, 132, 90, 432],
          [300, 132, 330, 432],
          [440, 132, 430, 432],
        ].forEach(([a, b, c, d]) => {
          ctx.beginPath();
          ctx.moveTo(a, b);
          ctx.lineTo(c, d);
          ctx.stroke();
        });
        ctx.strokeStyle = '#ea580c';
        ctx.lineWidth = 11;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(98, 346);
        ctx.lineTo(320, 359);
        ctx.lineTo(306, 203);
        ctx.lineTo(434, 195);
        ctx.stroke();
        [
          [98, 346, '#0f172a'],
          [434, 195, '#059669'],
        ].forEach(([x, y, c]) => {
          ctx.fillStyle = c as string;
          ctx.beginPath();
          ctx.arc(x as number, y as number, 19, 0, 7);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(x as number, y as number, 7, 0, 7);
          ctx.fill();
        });
        ['Pedido recebido', 'Pagamento aprovado', 'Saiu para entrega'].forEach((label, i) => {
          const y = 512 + i * 104;
          ctx.fillStyle = i === 2 ? '#ea580c' : '#059669';
          ctx.beginPath();
          ctx.arc(58, y, 23, 0, 7);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(48, y + 1);
          ctx.lineTo(55, y + 9);
          ctx.lineTo(69, y - 8);
          ctx.stroke();
          ctx.fillStyle = '#0f172a';
          ctx.font = `600 32px ${FONT}`;
          ctx.fillText(label, 102, y + 11);
        });
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(34, 836, 444, 82, 24);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = `700 32px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText('Acompanhar entrega', 256, 888);
      }),
    []
  );
  useEffect(() => () => map.dispose(), [map]);
  return (
    <group>
      <group position={[-0.5, -1.25, 0.1]} rotation={[0, 0.95, 0]} scale={1.5}>
        <Scooter still={still} />
      </group>
      <Phone map={map} position={[1.95, 0.05, 0.1]} rotation={[0, -0.16, 0]} />
      <Toast
        title="Saiu para entrega"
        detail="Rota definida"
        color="#ea580c"
        position={[-0.95, 1.2, 0.4]}
        offset={3.5}
        still={still}
      />
    </group>
  );
};
