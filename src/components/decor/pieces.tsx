/**
 * Decorative flavour-storytelling elements, drawn as vector art.
 * They are illustrations only — never product packaging and never a claim
 * about the product's ingredients.
 */
import { useId } from 'react';

const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, '');

type P = { className?: string };

/* ---------- corn ball (puffed texture) ---------- */
export const BALL_TONES = {
  chocolate: ['#8a5532', '#4a250f', '#1f0e05'],
  strawberry: ['#ff8a86', '#d42c34', '#7d0d16'],
  caramel: ['#ffd08a', '#d38a2e', '#7a420c'],
  banana: ['#fff1a8', '#f1c848', '#b88412'],
  milk: ['#fffaf0', '#f0dfb6', '#c5a86c'],
  cheese: ['#ffe48c', '#e8a833', '#9a5d0f'],
  puff: ['#f9d48a', '#d89a45', '#8d5616'],
} as const;
export type BallTone = keyof typeof BALL_TONES;

const BUMPS: [number, number, number][] = [
  [34, 36, 7], [55, 30, 6], [70, 45, 7], [42, 55, 8], [62, 62, 7], [30, 68, 6], [50, 76, 6], [75, 70, 5], [22, 48, 5], [48, 44, 5],
];

export function CornBall({ tone = 'caramel', className }: P & { tone?: BallTone }) {
  const id = useUid();
  const [hi, mid, lo] = BALL_TONES[tone];
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`b${id}`} cx="36%" cy="32%" r="70%">
          <stop offset="0" stopColor={hi} />
          <stop offset=".55" stopColor={mid} />
          <stop offset="1" stopColor={lo} />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="44" fill={`url(#b${id})`} />
      {BUMPS.map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill={lo} opacity=".28" />
          <circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.55} fill={hi} opacity=".45" />
        </g>
      ))}
      <ellipse cx="35" cy="28" rx="13" ry="7" fill="#fff" opacity=".35" transform="rotate(-30 35 28)" />
    </svg>
  );
}

/* ---------- chocolate chunk ---------- */
export function ChocolateChunk({ className, light = false }: P & { light?: boolean }) {
  const top = light ? '#8a5230' : '#6e3b1c';
  const left = light ? '#5c3016' : '#4a230c';
  const right = light ? '#3f1d08' : '#2e1405';
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <polygon points="12,38 50,20 88,38 50,56" fill={top} />
      <polygon points="12,38 50,56 50,84 12,66" fill={left} />
      <polygon points="50,56 88,38 88,66 50,84" fill={right} />
      <path d="M31 29 L69 47 M50 20 L50 20 M31 47 L69 29" stroke="#2a1205" strokeWidth="1.6" opacity=".55" />
      <polygon points="14,38 50,21.5 60,26 24,43" fill="#fff" opacity=".13" />
    </svg>
  );
}

export function ChocolateDrop({ className }: P) {
  const id = useUid();
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`c${id}`} cx="35%" cy="35%" r="75%">
          <stop offset="0" stopColor="#8e5530" />
          <stop offset=".6" stopColor="#4a220b" />
          <stop offset="1" stopColor="#220e03" />
        </radialGradient>
      </defs>
      <path d="M50 8 C62 30 80 46 80 64 a30 30 0 0 1-60 0 C20 46 38 30 50 8z" fill={`url(#c${id})`} />
      <ellipse cx="40" cy="56" rx="7" ry="11" fill="#fff" opacity=".28" transform="rotate(20 40 56)" />
    </svg>
  );
}

/* ---------- strawberry ---------- */
const SEEDS: [number, number][] = [
  [38, 46], [52, 44], [64, 50], [32, 58], [46, 58], [60, 62], [40, 70], [54, 74], [70, 60], [47, 84], [30, 47], [66, 72],
];
export function Strawberry({ className }: P) {
  const id = useUid();
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`s${id}`} cx="38%" cy="38%" r="70%">
          <stop offset="0" stopColor="#ff6a5c" />
          <stop offset=".6" stopColor="#d81f2a" />
          <stop offset="1" stopColor="#7c0812" />
        </radialGradient>
      </defs>
      <path d="M50 94 C26 82 14 58 18 44 C22 32 36 30 50 34 C64 30 78 32 82 44 C86 58 74 82 50 94z" fill={`url(#s${id})`} />
      {SEEDS.map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="1.6" ry="2.4" fill="#ffe38a" opacity=".9" />
      ))}
      <path d="M50 36 C44 26 34 24 26 28 C34 30 38 34 40 38 C36 36 28 38 24 44 C34 42 42 42 50 38 C58 42 66 42 76 44 C72 38 64 36 60 38 C62 34 66 30 74 28 C66 24 56 26 50 36z" fill="#2f8a32" />
      <path d="M50 36 L52 18" stroke="#2a6e22" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="34" cy="52" rx="6" ry="10" fill="#fff" opacity=".22" transform="rotate(25 34 52)" />
    </svg>
  );
}

/* ---------- caramel cube ---------- */
export function CaramelCube({ className }: P) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path d="M16 36 Q16 30 22 28 L48 18 Q52 17 56 18 L80 28 Q86 30 84 36 L52 50 Q50 51 48 50z" fill="#f2b553" />
      <path d="M16 36 L48 50 Q50 51 50 54 L50 84 Q50 88 46 86 L20 72 Q16 70 16 66z" fill="#c9802a" />
      <path d="M84 36 L52 50 Q50 51 50 54 L50 84 Q50 88 54 86 L80 72 Q84 70 84 66z" fill="#9c5a14" />
      <path d="M24 31 L50 21 L58 24 L32 35z" fill="#fff" opacity=".35" />
      <path d="M22 44 Q30 48 30 60" stroke="#fff" strokeWidth="2" opacity=".25" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function CaramelDrip({ className }: P) {
  const id = useUid();
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`k${id}`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#ffcf7a" />
          <stop offset="1" stopColor="#a35d12" />
        </linearGradient>
      </defs>
      <path d="M10 30 Q50 10 90 30 Q88 44 80 44 Q74 44 72 60 Q70 72 64 60 Q60 48 54 50 Q48 52 46 70 Q44 86 38 70 Q34 54 28 48 Q20 42 10 30z" fill={`url(#k${id})`} />
      <path d="M20 30 Q50 18 80 30" stroke="#fff" strokeWidth="3" opacity=".35" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/* ---------- banana slice ---------- */
export function BananaSlice({ className }: P) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <ellipse cx="50" cy="50" rx="44" ry="42" fill="#f3d36d" />
      <ellipse cx="50" cy="50" rx="39" ry="37" fill="#fff4cf" />
      <ellipse cx="50" cy="50" rx="18" ry="16" fill="#f6e6a8" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <ellipse key={a} cx="50" cy="40" rx="2.2" ry="5" fill="#9a7a3a" opacity=".55" transform={`rotate(${a} 50 50)`} />
      ))}
      <ellipse cx="36" cy="30" rx="12" ry="6" fill="#fff" opacity=".5" transform="rotate(-25 36 30)" />
    </svg>
  );
}

/* ---------- milk ---------- */
export function MilkDrop({ className }: P) {
  const id = useUid();
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`m${id}`} cx="38%" cy="40%" r="70%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".7" stopColor="#eef5fd" />
          <stop offset="1" stopColor="#bcd4ee" />
        </radialGradient>
      </defs>
      <path d="M50 6 C60 28 80 46 80 64 a30 30 0 0 1-60 0 C20 46 40 28 50 6z" fill={`url(#m${id})`} />
      <ellipse cx="40" cy="58" rx="6" ry="10" fill="#fff" opacity=".9" transform="rotate(20 40 58)" />
    </svg>
  );
}

export function MilkSplash({ className }: P) {
  const id = useUid();
  return (
    <svg viewBox="0 0 200 100" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`ms${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d6e6f6" />
        </linearGradient>
      </defs>
      <path
        d="M4 92 Q30 84 44 70 Q50 50 46 34 Q54 50 60 66 Q72 58 74 30 Q80 54 86 64 Q98 46 100 14 Q104 46 114 64 Q122 56 126 32 Q130 58 140 68 Q148 52 154 40 Q154 60 158 72 Q172 86 196 92z"
        fill={`url(#ms${id})`}
      />
      <circle cx="46" cy="24" r="4" fill="#fff" />
      <circle cx="100" cy="4" r="3.4" fill="#fff" />
      <circle cx="126" cy="22" r="3" fill="#fff" />
      <circle cx="74" cy="20" r="2.6" fill="#fff" />
    </svg>
  );
}

/* ---------- salami & spices ---------- */
const FAT: [number, number, number][] = [
  [36, 34, 3.5], [58, 30, 3], [70, 48, 4], [44, 52, 3], [30, 60, 3.2], [58, 66, 3.6], [44, 74, 2.6], [72, 64, 2.4], [52, 42, 2.2],
];
export function SalamiSlice({ className }: P) {
  const id = useUid();
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`sa${id}`} cx="45%" cy="40%" r="65%">
          <stop offset="0" stopColor="#d9453e" />
          <stop offset=".75" stopColor="#a5221f" />
          <stop offset="1" stopColor="#6a1210" />
        </radialGradient>
      </defs>
      <ellipse cx="50" cy="52" rx="44" ry="42" fill="#5c1712" />
      <ellipse cx="50" cy="50" rx="41" ry="39" fill={`url(#sa${id})`} />
      {FAT.map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.8} fill="#fbe3d6" opacity=".92" />
      ))}
      {[
        [40, 40], [62, 56], [36, 68], [54, 24],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.6" fill="#2a0b08" />
      ))}
      <ellipse cx="36" cy="28" rx="13" ry="5" fill="#fff" opacity=".18" transform="rotate(-25 36 28)" />
    </svg>
  );
}

export function Peppercorn({ className, tone = '#2a140c' }: P & { tone?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <circle cx="10" cy="10" r="8" fill={tone} />
      <path d="M6 8 Q10 6 14 9 M5 12 Q10 10 15 13" stroke="#000" strokeWidth=".8" opacity=".4" fill="none" />
      <circle cx="7.4" cy="7" r="2" fill="#fff" opacity=".25" />
    </svg>
  );
}

export function Rosemary({ className }: P) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path d="M12 88 Q50 50 90 12" stroke="#4d5f2a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {Array.from({ length: 11 }).map((_, i) => {
        const tt = 0.08 + i * 0.08;
        const x = 12 + 78 * tt;
        const y = 88 - 76 * tt;
        return (
          <g key={i}>
            <ellipse cx={x - 5} cy={y - 6} rx="2.2" ry="8" fill="#3f6b33" transform={`rotate(-20 ${x - 5} ${y - 6})`} />
            <ellipse cx={x + 6} cy={y + 5} rx="2.2" ry="8" fill="#56824a" transform={`rotate(70 ${x + 6} ${y + 5})`} />
          </g>
        );
      })}
    </svg>
  );
}

/* ---------- sour cream & onion ---------- */
export function OnionRing({ className }: P) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <ellipse cx="50" cy="50" rx="40" ry="36" fill="none" stroke="#f4f1df" strokeWidth="9" />
      <ellipse cx="50" cy="50" rx="40" ry="36" fill="none" stroke="#cfd8a8" strokeWidth="2" opacity=".8" />
      <ellipse cx="50" cy="50" rx="28" ry="25" fill="none" stroke="#efeccf" strokeWidth="6" opacity=".85" />
      <path d="M22 34 Q34 18 54 16" stroke="#fff" strokeWidth="3" fill="none" opacity=".7" strokeLinecap="round" />
    </svg>
  );
}

export function Chive({ className }: P) {
  return (
    <svg viewBox="0 0 40 20" className={className} aria-hidden="true">
      <rect x="2" y="5" width="36" height="10" rx="5" fill="#3f9a3a" />
      <rect x="2" y="5" width="36" height="4" rx="2" fill="#7cc96d" opacity=".7" />
      <ellipse cx="36" cy="10" rx="2.4" ry="4" fill="#c9ecb6" />
    </svg>
  );
}

export function HerbLeaf({ className, color = '#3d8a3a' }: P & { color?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path d="M12 88 C18 40 50 14 90 10 C86 50 60 84 12 88z" fill={color} />
      <path d="M12 88 C36 60 56 40 80 22" stroke="#fff" strokeWidth="2" opacity=".35" fill="none" />
    </svg>
  );
}

export function CreamDollop({ className }: P) {
  const id = useUid();
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`cr${id}`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dfe3d0" />
        </radialGradient>
      </defs>
      <path d="M10 78 Q8 62 24 58 Q22 40 40 38 Q44 20 60 26 Q76 28 74 46 Q92 48 90 66 Q92 80 76 82 L24 84 Q10 84 10 78z" fill={`url(#cr${id})`} />
      <path d="M44 30 Q50 22 58 26" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
      <rect x="40" y="56" width="8" height="5" rx="2.5" fill="#3f9a3a" />
      <rect x="58" y="64" width="7" height="4" rx="2" fill="#4caf4a" />
    </svg>
  );
}

/* ---------- cheese ---------- */
export function CheeseWedge({ className }: P) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <polygon points="8,62 70,22 92,52 30,82" fill="#f7c33a" />
      <polygon points="8,62 30,82 30,92 8,72" fill="#d99a1c" />
      <polygon points="30,82 92,52 92,62 30,92" fill="#e9ac25" />
      <polygon points="8,62 70,22 76,30 16,66" fill="#ffe58a" opacity=".7" />
      {[
        [40, 52, 5], [62, 46, 4], [52, 64, 3.4], [74, 40, 2.6], [30, 62, 2.8],
      ].map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.7} fill="#c98714" opacity=".75" />
      ))}
      <ellipse cx="18" cy="84" rx="3" ry="2.4" fill="#b67a10" />
      <ellipse cx="60" cy="74" rx="3.4" ry="2.4" fill="#b67a10" />
    </svg>
  );
}

export function CheeseCube({ className }: P) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <polygon points="14,34 50,18 86,34 50,50" fill="#ffd451" />
      <polygon points="14,34 50,50 50,86 14,70" fill="#e9a924" />
      <polygon points="50,50 86,34 86,70 50,86" fill="#cf8c16" />
      <ellipse cx="44" cy="32" rx="6" ry="3" fill="#d99a1c" />
      <ellipse cx="30" cy="58" rx="4" ry="5" fill="#c4840f" />
      <ellipse cx="68" cy="62" rx="5" ry="6" fill="#a96f0c" />
      <polygon points="18,34 50,20 58,23 26,38" fill="#fff" opacity=".3" />
    </svg>
  );
}

/* ---------- BBQ ---------- */
export function GrillChunk({ className }: P) {
  const id = useUid();
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`g${id}`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#a4532a" />
          <stop offset=".6" stopColor="#5c2510" />
          <stop offset="1" stopColor="#2a0e05" />
        </radialGradient>
      </defs>
      <path d="M18 40 Q20 20 44 18 Q70 14 82 32 Q94 52 80 72 Q64 90 40 84 Q14 78 12 58 Q12 48 18 40z" fill={`url(#g${id})`} />
      <path d="M26 36 L70 30 M22 52 L80 46 M28 68 L74 62" stroke="#1a0702" strokeWidth="4" strokeLinecap="round" opacity=".75" />
      <path d="M30 28 Q44 22 58 24" stroke="#ffcf9a" strokeWidth="3" opacity=".35" fill="none" strokeLinecap="round" />
      <circle cx="62" cy="40" r="3" fill="#ffb066" opacity=".35" />
    </svg>
  );
}

export function Skewer({ className }: P) {
  return (
    <svg viewBox="0 0 100 20" className={className} aria-hidden="true">
      <rect x="0" y="8" width="100" height="4" rx="2" fill="#c9965a" />
      <rect x="0" y="8" width="100" height="1.6" rx="1" fill="#ead0a4" />
    </svg>
  );
}

/* ---------- brand leaf (from the logo palette) ---------- */
export function GoldFlake({ className }: P) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <path d="M10 1 C11 7 13 9 19 10 C13 11 11 13 10 19 C9 13 7 11 1 10 C7 9 9 7 10 1z" fill="#f3d28a" />
    </svg>
  );
}
