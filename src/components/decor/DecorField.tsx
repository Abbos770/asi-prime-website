import { memo, useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useTransform, type MotionValue } from 'framer-motion';
import type { DecorKind } from '../../data/products';
import {
  BananaSlice,
  CaramelCube,
  CaramelDrip,
  CheeseCube,
  CheeseWedge,
  ChocolateChunk,
  ChocolateDrop,
  Chive,
  CornBall,
  CreamDollop,
  GoldFlake,
  GrillChunk,
  HerbLeaf,
  MilkDrop,
  MilkSplash,
  OnionRing,
  Peppercorn,
  Rosemary,
  SalamiSlice,
  Skewer,
  Strawberry,
  type BallTone,
} from './pieces';

/** Slot = [x%, y%, size, depth, rotation°]. depth > 1 = in front of the product (kept to the edges). */
type Slot = [number, number, number, number, number];
const SLOTS: Slot[] = [
  [14, 20, 14, 1.25, -18],
  [27, 9, 8, 0.55, 10],
  [7, 50, 11, 1.1, 0],
  [25, 41, 6, 0.5, 15],
  [18, 78, 12, 0.8, 22],
  [6, 89, 8, 1.45, -8],
  [81, 12, 10, 0.9, 12],
  [90, 38, 14, 1.3, 30],
  [74, 27, 6, 0.45, -10],
  [79, 64, 8, 0.6, -20],
  [88, 85, 12, 1.05, -12],
  [95, 62, 7, 1.5, 6],
  [33, 22, 3, 0.35, 0],
  [67, 79, 3, 0.35, 0],
  [72, 92, 5, 0.5, 0],
  [29, 92, 5, 0.5, 0],
];

type PieceKey =
  | 'ball' | 'chunk' | 'chunkLight' | 'drop' | 'flake' | 'berry' | 'leaf' | 'cube' | 'drip' | 'slice' | 'milk'
  | 'salami' | 'pepper' | 'redPepper' | 'rosemary' | 'onion' | 'chive' | 'dollop' | 'wedge' | 'ccube' | 'grill' | 'skewer';

export type Fx = 'smoke' | 'embers' | 'haze' | 'sparkles' | 'splash' | 'steam';

interface KindConfig { ball: BallTone; pieces: PieceKey[]; fx: Fx[] }

export const DECOR: Record<DecorKind, KindConfig> = {
  chocolate: {
    ball: 'chocolate',
    pieces: ['chunk', 'ball', 'ball', 'drop', 'chunk', 'ball', 'ball', 'chunk', 'drop', 'ball', 'chunk', 'ball', 'flake', 'flake', 'ball', 'ball'],
    fx: ['sparkles'],
  },
  'chocolate-light': {
    ball: 'chocolate',
    pieces: ['chunkLight', 'ball', 'ball', 'drop', 'chunkLight', 'ball', 'ball', 'chunkLight', 'drop', 'ball', 'chunk', 'ball', 'drop', 'drop', 'ball', 'ball'],
    fx: ['haze'],
  },
  strawberry: {
    ball: 'strawberry',
    pieces: ['berry', 'ball', 'berry', 'ball', 'berry', 'ball', 'ball', 'berry', 'ball', 'berry', 'ball', 'berry', 'leaf', 'leaf', 'ball', 'ball'],
    fx: ['sparkles'],
  },
  caramel: {
    ball: 'caramel',
    pieces: ['cube', 'ball', 'ball', 'drip', 'cube', 'ball', 'ball', 'cube', 'ball', 'ball', 'cube', 'ball', 'flake', 'flake', 'ball', 'ball'],
    fx: ['sparkles'],
  },
  banana: {
    ball: 'banana',
    pieces: ['slice', 'ball', 'slice', 'ball', 'slice', 'ball', 'ball', 'slice', 'ball', 'slice', 'ball', 'slice', 'flake', 'flake', 'ball', 'ball'],
    fx: ['haze'],
  },
  milk: {
    ball: 'milk',
    pieces: ['milk', 'ball', 'ball', 'milk', 'ball', 'milk', 'ball', 'milk', 'ball', 'ball', 'milk', 'ball', 'milk', 'milk', 'ball', 'ball'],
    fx: ['haze', 'splash'],
  },
  salami: {
    ball: 'puff',
    pieces: ['salami', 'pepper', 'salami', 'rosemary', 'salami', 'pepper', 'salami', 'salami', 'redPepper', 'rosemary', 'salami', 'pepper', 'pepper', 'redPepper', 'ball', 'ball'],
    fx: ['embers'],
  },
  sourcream: {
    ball: 'puff',
    pieces: ['onion', 'chive', 'leaf', 'chive', 'dollop', 'chive', 'onion', 'onion', 'chive', 'leaf', 'ball', 'chive', 'chive', 'chive', 'ball', 'leaf'],
    fx: ['haze'],
  },
  cheese: {
    ball: 'cheese',
    pieces: ['wedge', 'ccube', 'ball', 'ccube', 'wedge', 'ccube', 'ccube', 'wedge', 'ball', 'ccube', 'wedge', 'ccube', 'flake', 'flake', 'ball', 'ball'],
    fx: ['sparkles', 'steam'],
  },
  bbq: {
    ball: 'puff',
    pieces: ['grill', 'pepper', 'grill', 'redPepper', 'skewer', 'grill', 'grill', 'grill', 'pepper', 'grill', 'grill', 'pepper', 'pepper', 'redPepper', 'ball', 'ball'],
    fx: ['smoke', 'embers'],
  },
};

const SIZE_MUL: Partial<Record<PieceKey, number>> = {
  flake: 0.9, pepper: 0.45, redPepper: 0.45, chive: 0.7, rosemary: 1.5, skewer: 2.2, dollop: 1.2, onion: 1.1, drip: 1.3, leaf: 0.9,
};

function renderPiece(key: PieceKey, tone: BallTone): ReactNode {
  switch (key) {
    case 'ball': return <CornBall tone={tone} />;
    case 'chunk': return <ChocolateChunk />;
    case 'chunkLight': return <ChocolateChunk light />;
    case 'drop': return <ChocolateDrop />;
    case 'flake': return <GoldFlake />;
    case 'berry': return <Strawberry />;
    case 'leaf': return <HerbLeaf />;
    case 'cube': return <CaramelCube />;
    case 'drip': return <CaramelDrip />;
    case 'slice': return <BananaSlice />;
    case 'milk': return <MilkDrop />;
    case 'salami': return <SalamiSlice />;
    case 'pepper': return <Peppercorn />;
    case 'redPepper': return <Peppercorn tone="#a3241b" />;
    case 'rosemary': return <Rosemary />;
    case 'onion': return <OnionRing />;
    case 'chive': return <Chive />;
    case 'dollop': return <CreamDollop />;
    case 'wedge': return <CheeseWedge />;
    case 'ccube': return <CheeseCube />;
    case 'grill': return <GrillChunk />;
    case 'skewer': return <Skewer />;
  }
}

interface PieceProps {
  slot: Slot;
  index: number;
  node: ReactNode;
  sizeMul: number;
  unit: number;
  W: number;
  H: number;
  mx: MotionValue<number>;
  my: MotionValue<number>;
  animated: boolean;
  lite: boolean;
}

const Piece = memo(function Piece({ slot, index, node, sizeMul, unit, W, H, mx, my, animated, lite }: PieceProps) {
  const [x, y, size, depth, rot] = slot;
  const px = useTransform(mx, (v) => v * depth * 26);
  const py = useTransform(my, (v) => v * depth * 18);
  const w = size * sizeMul * unit;
  const front = depth > 1;
  const blur = lite ? 0 : depth >= 1.4 ? 2 : depth <= 0.4 ? 1.4 : 0;
  // fly out from the product's centre
  const dx = (0.5 - x / 100) * W;
  const dy = (0.5 - y / 100) * H;
  const dur = 5.5 + ((index * 37) % 40) / 10;
  const drift = (index % 2 ? 1 : -1) * (6 + (index % 4) * 3);

  return (
    <motion.div
      className={`decor-piece${front ? ' is-front' : ''}`}
      style={{ left: `${x}%`, top: `${y}%`, width: w, marginLeft: -w / 2, marginTop: -w / 2, x: px, y: py, filter: blur ? `blur(${blur}px)` : undefined, opacity: depth < 0.5 ? 0.85 : 1 }}
    >
      <motion.div
        className="decor-piece__in"
        initial={animated ? { x: dx, y: dy, scale: 0.2, opacity: 0, rotate: rot - 120 } : false}
        animate={{ x: 0, y: 0, scale: 1, opacity: 1, rotate: rot }}
        transition={{ type: 'spring', stiffness: 60, damping: 14, mass: 0.9, delay: animated ? 0.25 + index * 0.045 : 0 }}
      >
        <div
          className={animated ? 'decor-float' : undefined}
          style={{ ['--dur' as string]: `${dur}s`, ['--drift' as string]: `${drift}px`, ['--delay' as string]: `${-index * 0.7}s` }}
        >
          {node}
        </div>
      </motion.div>
    </motion.div>
  );
});

interface FieldProps {
  kind: DecorKind;
  mx: MotionValue<number>;
  my: MotionValue<number>;
  animated: boolean;
  lite: boolean;
  /** Only render pieces in front of / behind the product. */
  layer: 'back' | 'front';
  /** Restart key: changing it replays the entry animation. */
  playKey?: string | number;
}

export function DecorField({ kind, mx, my, animated, lite, layer, playKey }: FieldProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ W: number; H: number } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setBox({ W: el.clientWidth, H: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const cfg = DECOR[kind];
  const slots = lite ? SLOTS.slice(0, 12) : SLOTS;
  const unit = box ? (Math.min(box.W, box.H * 1.2) / 100) * 1.15 : 0;

  return (
    <div ref={ref} className={`decor-field decor-field--${layer}`} aria-hidden="true">
      {box &&
        slots.map((slot, i) => {
          const isFront = slot[3] > 1;
          if ((layer === 'front') !== isFront) return null;
          const key = cfg.pieces[i];
          return (
            <Piece
              key={`${playKey ?? ''}-${kind}-${i}`}
              slot={slot}
              index={i}
              node={renderPiece(key, cfg.ball)}
              sizeMul={SIZE_MUL[key] ?? 1}
              unit={unit}
              W={box.W}
              H={box.H}
              mx={mx}
              my={my}
              animated={animated}
              lite={lite}
            />
          );
        })}
    </div>
  );
}

/** Atmospheric effects layer (smoke, embers, haze, sparkles, milk splash). */
export function FxLayer({ fx, animated, accent }: { fx: Fx[]; animated: boolean; accent: string }) {
  return (
    <div className={`fx${animated ? '' : ' fx--static'}`} aria-hidden="true" style={{ ['--fx-accent' as string]: accent }}>
      {fx.includes('haze') && <div className="fx-haze" />}
      {fx.includes('smoke') && (
        <div className="fx-smoke">
          {Array.from({ length: 5 }).map((_, i) => (
            <span key={i} style={{ ['--i' as string]: i }} />
          ))}
        </div>
      )}
      {fx.includes('steam') && (
        <div className="fx-smoke fx-smoke--steam">
          {Array.from({ length: 3 }).map((_, i) => (
            <span key={i} style={{ ['--i' as string]: i }} />
          ))}
        </div>
      )}
      {fx.includes('embers') && (
        <div className="fx-embers">
          {Array.from({ length: 14 }).map((_, i) => (
            <span key={i} style={{ ['--i' as string]: i, left: `${(i * 53) % 100}%` }} />
          ))}
        </div>
      )}
      {fx.includes('sparkles') && (
        <div className="fx-sparkles">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} style={{ ['--i' as string]: i, left: `${(i * 37 + 7) % 100}%`, top: `${(i * 61 + 11) % 100}%` }} />
          ))}
        </div>
      )}
      {fx.includes('splash') && (
        <div className="fx-splash">
          <MilkSplash />
        </div>
      )}
    </div>
  );
}
