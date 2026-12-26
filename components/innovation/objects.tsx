import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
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

export const RoundedSlab: React.FC<{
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


/** Aviso flutuante que aparece e some em ciclo, ao lado do objeto principal. */
export const Toast: React.FC<{
  title: string;
  detail: string;
  color: string;
  position: Vec3;
  offset: number;
  still: boolean;
}> = ({ title, detail, color, position, offset, still }) => {
  const ref = useRef<THREE.Group>(null);
  const face = useMemo(
    () =>
      makeTexture(720, 208, (ctx) => {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(4, 4, 712, 200, 48);
        ctx.fill();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(104, 104, 54, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 13;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(80, 106);
        ctx.lineTo(98, 124);
        ctx.lineTo(130, 86);
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.font = `700 46px ${FONT}`;
        ctx.fillText(title, 188, 92, 500);
        ctx.fillStyle = '#475569';
        ctx.font = `500 36px ${FONT}`;
        ctx.fillText(detail, 188, 148, 500);
      }),
    [title, detail, color]
  );
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const t = still ? 1.5 : (clock.elapsedTime + offset) % 6;
    const show = THREE.MathUtils.smootherstep(t, 0, 0.5) * (1 - THREE.MathUtils.smootherstep(t, 4.4, 4.9));
    g.visible = show > 0.01;
    g.scale.setScalar(Math.max(0.001, 0.7 + show * 0.3));
    g.position.set(position[0], position[1] + (1 - show) * -0.25, position[2]);
    const mat = (g.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial;
    mat.opacity = show;
  });
  return (
    <group ref={ref}>
      <mesh renderOrder={20}>
        <planeGeometry args={[1.5, 0.433]} />
        <meshBasicMaterial map={face} transparent toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
};

type ChatLine = { from: 'cliente' | 'agente'; text: string };

/** Celular com o agente de IA conversando. As mensagens entram uma a uma. */
const ChatPhone: React.FC<{ lines: ChatLine[]; position: Vec3; rotationY?: number; still: boolean }> = ({
  lines,
  position,
  rotationY = 0,
  still,
}) => {
  const shown = useRef(-1);
  const texture = useMemo(() => makeTexture(512, 1024, () => {}), []);
  useEffect(() => () => texture.dispose(), [texture]);

  const draw = (count: number) => {
    const canvas = texture.image as HTMLCanvasElement;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#eef3ef';
    ctx.fillRect(0, 0, 512, 1024);
    ctx.fillStyle = '#065f46';
    ctx.fillRect(0, 0, 512, 156);
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.arc(76, 92, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#064e3b';
    ctx.font = `800 32px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('IA', 76, 104);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 36px ${FONT}`;
    ctx.fillText('Agente de IA', 132, 86);
    ctx.fillStyle = '#a7f3d0';
    ctx.font = `500 26px ${FONT}`;
    ctx.fillText('atende 24 horas', 132, 124);

    let y = 190;
    ctx.font = `500 31px ${FONT}`;
    lines.slice(0, count).forEach((line) => {
      const rows: string[] = [];
      let row = '';
      line.text.split(' ').forEach((word) => {
        const next = row ? `${row} ${word}` : word;
        if (ctx.measureText(next).width > 330) {
          rows.push(row);
          row = word;
        } else row = next;
      });
      rows.push(row);
      const w = Math.max(...rows.map((r) => ctx.measureText(r).width)) + 48;
      const h = rows.length * 40 + 36;
      const mine = line.from === 'agente';
      const x = mine ? 512 - 26 - w : 26;
      ctx.fillStyle = mine ? '#c6f6d5' : '#ffffff';
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 24);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      rows.forEach((r, i) => ctx.fillText(r, x + 24, y + 50 + i * 40));
      y += h + 20;
    });
    texture.needsUpdate = true;
  };

  useFrame(({ clock }) => {
    const count = still ? lines.length : Math.min(lines.length, 1 + Math.floor((clock.elapsedTime % 11) / 1.5));
    if (count === shown.current) return;
    shown.current = count;
    draw(count);
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <RoundedSlab size={[1.02, 2.02, 0.1]} radius={0.14}>
        <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.5} />
      </RoundedSlab>
      <mesh position={[0, 0, 0.075]}>
        <planeGeometry args={[0.94, 1.88]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
};

/** Conversas de exemplo. */
const AGENDA_CHAT: ChatLine[] = [
  { from: 'cliente', text: 'Tem mesa para 8 no domingo?' },
  { from: 'agente', text: 'Tem sim, às 12h30. Quer ver o cardápio?' },
  { from: 'cliente', text: 'Quero! Pode reservar.' },
  { from: 'agente', text: 'Reserva feita para domingo, 12h30. Aqui está o cardápio.' },
];

const PDV_CHAT: ChatLine[] = [
  { from: 'cliente', text: 'Vocês têm chope para sábado?' },
  { from: 'agente', text: 'Temos barril de 30 L em estoque. Agendo a retirada?' },
  { from: 'cliente', text: 'Sim, às 10h.' },
  { from: 'agente', text: 'Agendado para sábado, às 10h.' },
];

/** Pilha de moedas que cresce e recomeça. */
const Coins: React.FC<{ position: Vec3; still: boolean }> = ({ position, still }) => {
  const refs = useRef<Array<THREE.Mesh | null>>([]);
  useFrame(({ clock }) => {
    const t = still ? 9 : (clock.elapsedTime * 1.6) % 11;
    refs.current.forEach((m, i) => {
      if (!m) return;
      const k = THREE.MathUtils.clamp(t - i, 0, 1);
      const drop = 1 - (1 - k) ** 3;
      m.visible = k > 0;
      m.position.y = i * 0.085 + (1 - drop) * 1.1;
      m.rotation.z = (1 - drop) * 0.7;
    });
  });
  return (
    <group position={position}>
      {Array.from({ length: 7 }).map((_, i) => (
        <mesh key={i} ref={(m) => (refs.current[i] = m)} position={[0, i * 0.085, 0]}>
          <cylinderGeometry args={[0.27, 0.27, 0.07, 36]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.85} roughness={0.28} />
        </mesh>
      ))}
    </group>
  );
};

export const CalendarBoard: React.FC<{ still: boolean }> = ({ still }) => {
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
        <meshStandardMaterial color="#f8fafc" roughness={0.45} />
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
      <Toast title="Reserva confirmada" detail="Pelo agente de IA" color="#059669" position={[-0.85, -1.05, 0.5]} offset={4.5} still={still} />
      <ChatPhone lines={AGENDA_CHAT} position={[1.95, -0.12, 0.35]} rotationY={-0.16} still={still} />
    </group>
  );
};

export const PosTerminal: React.FC<{ still: boolean }> = ({ still }) => {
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
        for (let i = 0; i < 30; i++) ctx.fillRect(28 + i * 6.7, 310, (i * 7) % 5 > 1 ? 4 : 2, 48);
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
      <Toast title="Nota emitida" detail="NFC-e autorizada" color="#2563eb" position={[-1.0, 0.95, 0.4]} offset={4} still={still} />
      <ChatPhone lines={PDV_CHAT} position={[1.95, -0.2, 0.35]} rotationY={-0.1} still={still} />
    </group>
  );
};

export const FinanceClock: React.FC<{ still: boolean }> = ({ still }) => {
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
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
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
            color={i === 4 ? '#10b981' : '#2563eb'}
            roughness={0.35}
          />
        </mesh>
      ))}
      <Coins position={[-1.0, -1.6, 0.35]} still={still} />
      <Toast title="Ponto registrado" detail="Saldo de horas atualizado" color="#059669" position={[1.05, 0.95, 0.4]} offset={4.6} still={still} />
    </group>
  );
};
