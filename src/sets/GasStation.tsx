import React from "react";
import { random, useCurrentFrame } from "remotion";
import { FONT, C } from "../kit/style";
import { Svg } from "./Sets";

const ink = { stroke: C.ink, strokeWidth: 4.5, strokeLinejoin: "round" as const };

const Tiles: React.FC<{ y?: number; tone?: [string, string] }> = ({ y = GS.floor, tone = ["#cfc9b8", "#b8b29e"] }) => (
  <g>
    <rect y={y} width={1080} height={1920 - y} fill={tone[0]} />
    {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={i * 90} y={y} width={45} height={1920 - y} fill={tone[1]} opacity={0.5} />)}
    <line x1={0} y1={y} x2={1080} y2={y} {...ink} strokeWidth={6} />
  </g>
);

/** Route 9 gas station — night forecourt + mini-mart interior. Same floor/door
 *  geometry as Store so rig positions transfer. */
export const GS = { floor: 1660, lot: 1390, door: { x0: 410, x1: 690 }, counter: [230, 1320] as [number, number] };

const GREEN = "#2e7a4f";
const NIGHT = "#0d1420";
const LOT = "#1d2531";

/** One fuel pump. */
const Pump: React.FC<{ x: number; scale?: number }> = ({ x, scale = 1 }) => (
  <g transform={`translate(${x},0) scale(${scale})`}>
    <rect x={-52} y={1140} width={104} height={250} rx={10} fill="#b8b3a6" {...ink} strokeWidth={4} />
    <rect x={-40} y={1160} width={80} height={56} rx={6} fill="#20262e" />
    <rect x={-34} y={1170} width={44} height={30} rx={3} fill="#9fe0c0" opacity={0.8} />
    <rect x={-52} y={1230} width={104} height={34} fill={GREEN} />
    <path d={`M52,1180 q60,10 60,90 l-16,0 q0,-60 -44,-70Z`} fill="#3a3d40" {...ink} strokeWidth={2} />
    <rect x={-52} y={1390} width={104} height={16} fill="#4a4d50" {...ink} strokeWidth={3} />
  </g>
);

/** Forecourt: canopy + pump islands, seen from inside through the glass. */
export const PumpsOut: React.FC<{ count?: number; lit?: number }> = ({ count = 4, lit = 1 }) => (
  <g>
    {/* canopy */}
    <rect x={60} y={640} width={960} height={46} fill={GREEN} {...ink} strokeWidth={4} />
    <rect x={60} y={640} width={960} height={14} fill="#e9e6dc" />
    {[180, 540, 900].map((x) => <rect key={x} x={x - 8} y={686} width={16} height={704} fill="#3b3f43" {...ink} strokeWidth={3} />)}
    <text x={540} y={676} textAnchor="middle" fontFamily={FONT.title} fontSize={36} fill="white" letterSpacing={6}>ROUTE 9 GAS</text>
    {/* light pools under the canopy */}
    {lit > 0 && [240, 600, 960].map((x) => (
      <polygon key={x} points={`${x - 60},686 ${x + 60},686 ${x + 210},1390 ${x - 210},1390`} fill="#f2e8b0" opacity={0.07 * lit} />
    ))}
    {Array.from({ length: count }).map((_, i) => <Pump key={i} x={200 + i * 230} scale={0.9} />)}
    {/* road + price sign */}
    <rect y={1400} width={1080} height={90} fill={LOT} />
    {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={i * 260 + 40} y1={1420} x2={i * 260 - 60} y2={1490} stroke="#e8e4c8" strokeWidth={6} opacity={0.3} />)}
    <g transform="translate(30,980)">
      <rect width={110} height={170} fill="#20262e" {...ink} strokeWidth={4} />
      <rect x={-8} y={170} width={126} height={420} fill="#3b3f43" {...ink} strokeWidth={3} />
      <text x={55} y={60} textAnchor="middle" fontFamily={FONT.title} fontSize={44} fill="#9fe0c0">4.19</text>
      <text x={55} y={130} textAnchor="middle" fontFamily={FONT.title} fontSize={30} fill="#8d9297">REG</text>
    </g>
  </g>
);

/** Forecourt close view — the "count the pumps" / outside shots. */
export const Forecourt: React.FC<{ count?: number; dim?: number; children?: React.ReactNode }> = ({ count = 4, dim = 0, children }) => (
  <Svg bg={NIGHT}>
    <rect width={1080} height={1920} fill={NIGHT} />
    {/* sky + far treeline */}
    {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${i * 150 - 20},800 q40,-60 80,0 q40,-50 70,0`} fill="#0b111b" />)}
    <rect y={800} width={1080} height={1120} fill={LOT} />
    <PumpsOut count={count} />
    {children}
    {dim > 0 ? <rect width={1080} height={1920} fill="#000" opacity={dim} /> : null}
  </Svg>
);

/** Register counter — draw after the clerk so it hides his legs. */
export const GasCounter: React.FC<{ x?: number }> = ({ x = 0 }) => (
  <g transform={`translate(${x},0)`}>
    <rect x={-10} y={1320} width={360} height={340} fill="#d8d3c8" {...ink} />
    <rect x={-10} y={1320} width={360} height={36} fill="#2a2d30" />
    <rect x={20} y={1365} width={300} height={22} fill={GREEN} />
    <text x={170} y={1440} textAnchor="middle" fontFamily={FONT.title} fontSize={40} fill={GREEN}>ROUTE 9</text>
    {/* register */}
    <rect x={240} y={1190} width={100} height={130} rx={8} fill="#2a2d30" {...ink} strokeWidth={3} />
    <rect x={252} y={1204} width={76} height={50} fill="#7fd1a0" />
    {/* scratch ticket rack + cig shelf hint */}
    <rect x={30} y={1240} width={120} height={80} rx={6} fill="#8d9297" {...ink} strokeWidth={3} />
    {[0, 1, 2].map((i) => <rect key={i} x={40 + i * 36} y={1250} width={26} height={60} fill={["#b3352b", "#b8a03c", "#3f7a4a"][i]} />)}
  </g>
);

/** Mini-mart interior looking out — Checkout's structure, Route 9 dress. */
export const Mart: React.FC<{ outside?: React.ReactNode; door?: number; dark?: boolean }> = ({ outside, door = 0, dark = false }) => {
  const frame = useCurrentFrame();
  const leaf = 135 * door;
  const flick = dark ? 0 : 0.9 + 0.1 * random(`gl${Math.floor(frame / 3)}`);
  return (
    <g>
      <rect width={1080} height={1920} fill={NIGHT} />
      <rect y={800} width={1080} height={600} fill="#111a26" />
      {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${i * 150 - 20},880 q40,-60 80,0 q40,-50 70,0`} fill="#0b111b" />)}
      <rect y={GS.lot - 120} width={1080} height={1920} fill="#232629" />
      {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={i * 260 + 40} y1={GS.lot - 110} x2={i * 260 - 60} y2={GS.floor} stroke="#e8e4c8" strokeWidth={6} opacity={0.3} />)}
      {outside}
      {/* darker through glass */}
      <rect x={0} y={420} width={1080} height={GS.floor - 420} fill="#0b1426" opacity={0.34 * flick + (dark ? 0.2 : 0)} />
      {[[0, GS.door.x0], [GS.door.x1, 1080]].map(([a, b]) => (
        <g key={a}>
          <rect x={a} y={1535} width={b - a} height={GS.floor - 1535} fill="#4a4d50" {...ink} strokeWidth={4} />
          <rect x={a} y={1535} width={b - a} height={14} fill="#6a6d70" />
        </g>
      ))}
      {/* glass wall */}
      <rect x={0} y={420} width={1080} height={GS.floor - 420} fill="#9fc3dc" opacity={0.11} />
      {[[60, 420], [860, 420]].map(([x, y], i) => <polygon key={i} points={`${x},${y + 80} ${x + 90},${y} ${x + 130},${y} ${x + 40},${y + 80}`} fill="white" opacity={0.06} />)}
      {[0, 205, GS.door.x0, GS.door.x1, 880, 1080].map((x) => <rect key={x} x={x - 9} y={420} width={18} height={GS.floor - 420} fill="#3b3f43" {...ink} strokeWidth={3} />)}
      <rect x={0} y={410} width={1080} height={30} fill="#3b3f43" {...ink} strokeWidth={3} />
      {/* sliding doors */}
      {[0, 1].map((s) => {
        const x = s === 0 ? GS.door.x0 - leaf : (GS.door.x0 + GS.door.x1) / 2 + leaf;
        return (
          <g key={s}>
            <rect x={x} y={500} width={(GS.door.x1 - GS.door.x0) / 2} height={GS.floor - 500} fill="#a9cbe0" opacity={0.16} {...ink} strokeWidth={5} />
            <rect x={x + (s === 0 ? 118 : 6)} y={1250} width={16} height={100} rx={4} fill="#9aa0a6" {...ink} strokeWidth={2} />
          </g>
        );
      })}
      <rect x={GS.door.x0} y={450} width={GS.door.x1 - GS.door.x0} height={44} fill={GREEN} {...ink} strokeWidth={3} />
      <text x={(GS.door.x0 + GS.door.x1) / 2} y={482} textAnchor="middle" fontFamily={FONT.title} fontSize={34} fill="white">OPEN 24 HRS</text>
      {/* interior ceiling + fluorescents */}
      <rect width={1080} height={410} fill="#3a3d3f" />
      {[0, 1].map((i) => <rect key={i} x={140 + i * 480} y={340} width={340} height={18} rx={8} fill={dark ? "#5a5d50" : "#f6f9ee"} {...ink} strokeWidth={3} />)}
      <Tiles />
      <rect width={1080} height={1920} fill="#fff6dc" opacity={dark ? 0.01 : 0.05} />
    </g>
  );
};

/** The clerk's list — a folded note prop for holdF/holdB. */
export const NoteList: React.FC = () => (
  <g>
    <rect x={-34} y={-46} width={68} height={92} rx={4} fill="#efe9d8" {...ink} strokeWidth={3} transform="rotate(-8)" />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={-24} y1={-24 + i * 18} x2={26 - (i === 3 ? 30 : 0)} y2={-24 + i * 18} stroke="#4a4d50" strokeWidth={4} transform="rotate(-8)" />)}
  </g>
);
