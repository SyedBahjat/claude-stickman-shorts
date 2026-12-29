import type { Caption } from "@remotion/captions";
import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { makeDuck } from "../../kit/mix";
import { Blurred, Cam, Captions, type CapLine, ChoiceCards, RuleCard, Vignette } from "../../kit/Overlays";
import { lerpPose, type Pose, STAND, Stick, walk, YOU } from "../../kit/Stick";
import { ZombieHud } from "../../kit/ZombieHud";
import { Svg } from "../../sets/Sets";
import { Forecourt, GasCounter, GS, Mart, NoteList, PumpsOut } from "../../sets/GasStation";
import n01 from "../../../public/captions/ns1-01.json";
import n02 from "../../../public/captions/ns1-02.json";
import n03 from "../../../public/captions/ns1-03.json";
import n04 from "../../../public/captions/ns1-04.json";
import n05 from "../../../public/captions/ns1-05.json";
import n06 from "../../../public/captions/ns1-06.json";
import n07 from "../../../public/captions/ns1-07.json";
import n08 from "../../../public/captions/ns1-08.json";
import n09 from "../../../public/captions/ns1-09.json";
import n10 from "../../../public/captions/ns1-10.json";
import n11 from "../../../public/captions/ns1-11.json";
import n12 from "../../../public/captions/ns1-12.json";
import n13 from "../../../public/captions/ns1-13.json";

// ---------- timeline (script.md PART 1 — "the list") ----------
const WORDS: Caption[][] = [n01, n02, n03, n04, n05, n06, n07, n08, n09, n10, n11, n12, n13];
const LEN: [number, number][] = [
  [153, 20], [130, 15], [180, 15], [173, 12], [141, 12], [186, 25], [110, 8],
  [162, 10], [72, 30], [97, 15], [182, 15], [139, 8], [40, 45],
];
const START = LEN.reduce<number[]>((acc, [l, g], i) => [...acc, acc[i] + l + g], [0]);
export const NS1_TOTAL = START[LEN.length];
const st = (n: number) => START[n - 1];
const wf = (n: number, i: number) => st(n) + Math.round((WORDS[n - 1][i].startMs / 1000) * 30);

const YELLOW: string[][] = [
  ["FIRST", "NIGHT", "2:47"], ["LIST.", "REGISTER."], ["RULES", "SCRATCHED", "AGAIN."],
  ["KNOCKS", "DON'T", "MATTER"], ["PUMPS", "FOUR."], ["SCRATCHED", "HANDS."],
  ["FLICKER.", "THERE."], ["YELLOW", "BLEEDING.", "STARING"], ["KNOCKS.", "TWICE."],
  ["OPEN", "HERE.", "ME."], ["DON'T.", "CRYING.", "PUMPS."], ["A,", "DOOR.", "B,", "BLEED."],
  ["PART", "TWO."],
];
const CAPS: CapLine[] = WORDS.map((words, i) => ({ start: START[i], end: START[i + 1], words, yellow: YELLOW[i] }));
const duck = makeDuck(LEN.map(([l], i) => [START[i], START[i] + l] as [number, number]), 0.3, 8);

const clockAt = (f: number) => {
  const m = Math.floor(interpolate(f, [0, NS1_TOTAL], [167, 203]));
  return `${m >= 180 ? 3 : 2}:${String(m % 60).padStart(2, "0")} AM`;
};

const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });
const GUY = { body: "#c9a63a", skin: "#d9d4c4", shortHair: "#2b2b30" };
const SHADOW = { body: "#12151b", skin: "#12151b", blankEyes: false };
const READING: Pose = { ...STAND, armF: [1.0, 0.5], armB: [0.9, 0.55], headTilt: 0.18, lean: 0.06 };
const BEG: Pose = { ...STAND, armF: [0.9, 0.9], armB: [0.85, 0.95], lean: 0.22, headTilt: 0.1 };

// ---------- shots ----------
/** Wide interior: YOU behind the counter, pumps out front. */
const OpenWide: React.FC<{ dur: number }> = ({ dur }) => (
  <Cam dur={dur} from={1.05} to={1.12} origin="55% 70%">
    <Svg>
      <Mart outside={<PumpsOut />} />
      <Stick x={350} floor={GS.floor} look={YOU} pose={{ ...STAND, armF: [0.3, 0.4] }} lookAt={0.8} />
      <GasCounter x={120} />
    </Svg>
  </Cam>
);

/** YOU reaches under the register, comes up with the folded note. */
const FindList: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const grab = ramp(frame, 14, 34);
  const up = ramp(frame, 40, 62);
  const hand: [number, number] = [560 - 130 * grab + 10 * up, 1300 + 40 * grab - 120 * up];
  return (
    <Cam dur={dur} from={1.35} to={1.5} origin="55% 72%">
      <Svg>
        <Mart outside={<PumpsOut />} />
        <Stick x={560} floor={GS.floor} look={YOU} pose={{ ...lerpPose(STAND, READING, up), lean: 0.35 * grab * (1 - up) }} reach={{ handF: hand }} holdF={up > 0.5 ? <NoteList /> : undefined} lookAt={0.8} />
        <GasCounter x={330} />
      </Svg>
    </Cam>
  );
};

/** Close on the note in his hands. */
const ReadList: React.FC<{ dur: number; cardAt?: number; label?: string; text?: string[] }> = ({ dur, cardAt, label, text }) => (
  <>
    <Cam dur={dur} from={1.45} to={1.6} origin="50% 74%">
      <Svg>
        <Mart outside={<PumpsOut />} />
        <Stick x={540} floor={GS.floor} look={YOU} pose={READING} holdF={<NoteList />} lookAt={0.5} />
      </Svg>
    </Cam>
    {cardAt != null && label && text ? <RuleCard label={label} text={text} at={cardAt} /> : null}
  </>
);

/** The lights stutter; he's at the door for the first time. */
const Flicker: React.FC<{ dur: number; guy?: boolean }> = ({ dur, guy }) => {
  const frame = useCurrentFrame();
  const on = random(`fl${Math.floor(frame / 4)}`) > 0.3;
  return (
    <Cam dur={dur} from={guy ? 1.15 : 1.1} to={guy ? 1.28 : 1.16} origin="52% 66%">
      <Svg>
        <Mart dark={!on} outside={
          <g>
            <PumpsOut lit={on ? 1 : 0.15} />
            {guy ? <Stick x={550} floor={GS.lot + 40} scale={0.8} look={GUY} pose={{ ...STAND, lean: 0.1 }} lookAt={0.85} /> : null}
          </g>
        } />
        <Stick x={330} floor={GS.floor} look={YOU} pose={{ ...STAND, headTilt: -0.15 }} lookAt={0.8} />
        <GasCounter x={100} />
      </Svg>
    </Cam>
  );
};

/** Close on the bleeding man at the glass. */
const AtTheDoor: React.FC<{ dur: number; knock?: boolean; close?: boolean }> = ({ dur, knock, close }) => {
  const frame = useCurrentFrame();
  const k1 = knock ? Math.exp(-((frame - 30) ** 2) / 18) : 0;
  const k2 = knock ? Math.exp(-((frame - 62) ** 2) / 18) : 0;
  const press = knock ? ramp(frame, 25, 34) * (1 - ramp(frame, 50, 60)) + ramp(frame, 57, 66) * (1 - ramp(frame, 80, 90)) : 0;
  return (
    <Cam dur={dur} from={close ? 1.5 : 1.25} to={close ? 1.62 : 1.34} origin="55% 60%" shake={(k1 + k2) * 4}>
      <Svg>
        <Mart outside={
          <g>
            <PumpsOut />
            <Stick
              x={550} floor={GS.lot + 60} scale={0.9} look={GUY}
              pose={{ ...BEG, armF: press > 0 ? [1.35, 0.55] : BEG.armF }}
              reach={press > 0.3 ? { handF: [560, 1050] } : {}}
              lookAt={0.9}
            />
          </g>
        } />
        <Stick x={300} floor={GS.floor} look={YOU} pose={STAND} lookAt={0.85} />
      </Svg>
    </Cam>
  );
};

/** Wide: him at the door, something dark moving between the pumps. */
const BetweenPumps: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const d = interpolate(frame, [20, 130], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sx = interpolate(d, [0, 1], [940, 240]);
  return (
    <Cam dur={dur} from={1.05} to={1.15} origin="60% 64%">
      <Svg>
        <Mart outside={
          <g>
            <PumpsOut />
            <Stick x={550} floor={GS.lot + 60} scale={0.9} look={GUY} pose={BEG} lookAt={0.9} />
            <Stick x={sx} floor={GS.lot - 30} scale={0.66} look={SHADOW} pose={{ ...walk(frame / 9, 0.7), lean: 0.18 }} facing={-1} lookAt={0.2} />
          </g>
        } />
        <Stick x={320} floor={GS.floor} look={YOU} pose={{ ...STAND, armF: [0.15, 0.3], headTilt: 0.1 }} lookAt={0.85} />
        <GasCounter x={90} />
      </Svg>
    </Cam>
  );
};

/** End card backdrop — the whole thing dimmed behind the choice. */
const ChoiceBack: React.FC<{ dur: number }> = ({ dur }) => (
  <Blurred px={8} dim={0.45}>
    <Svg>
      <Mart outside={
        <g>
          <PumpsOut lit={0.4} />
          <Stick x={550} floor={GS.lot + 60} scale={0.9} look={GUY} pose={BEG} lookAt={0.9} />
        </g>
      } />
      <Stick x={330} floor={GS.floor} look={YOU} pose={STAND} lookAt={0.8} />
      <GasCounter x={100} />
    </Svg>
  </Blurred>
);

// ---------- shot list ----------
interface Shot { at: number; place: string; render: (dur: number) => React.ReactNode }
const SHOTS: Shot[] = [
  { at: 0, place: "ROUTE 9 GAS · REGISTER", render: (d) => <OpenWide dur={d} /> },
  { at: st(2), place: "ROUTE 9 GAS · REGISTER", render: (d) => <FindList dur={d} /> },
  { at: st(3), place: "ROUTE 9 GAS · REGISTER", render: (d) => <ReadList dur={d} cardAt={30} label="RULES FOR THE NIGHT CLERK" text={["SCRATCHED OVER.", "AGAIN AND", "AGAIN."]} /> },
  { at: st(4), place: "ROUTE 9 GAS · REGISTER", render: (d) => <ReadList dur={d} cardAt={8} label="RULE ONE" text={["KNOCK TWICE?", "DON'T OPEN.", "NO MATTER WHAT", "THEY LOOK LIKE."]} /> },
  { at: st(5), place: "FORECOURT · PUMP ISLAND", render: (d) => <Cam dur={d} from={1.05} to={1.14} origin="50% 70%"><Forecourt /></Cam> },
  { at: st(6), place: "ROUTE 9 GAS · REGISTER", render: (d) => <ReadList dur={d} cardAt={8} label="RULE THREE" text={["SCRATCHED", "OUT.", "…hands."]} /> },
  { at: st(7), place: "ROUTE 9 GAS · REGISTER", render: (d) => <Flicker dur={d} guy /> },
  { at: st(8), place: "ROUTE 9 GAS · DOOR", render: (d) => <AtTheDoor dur={d} /> },
  { at: st(9), place: "ROUTE 9 GAS · DOOR", render: (d) => <AtTheDoor dur={d} knock /> },
  { at: st(10), place: "ROUTE 9 GAS · DOOR", render: (d) => <AtTheDoor dur={d} close /> },
  { at: st(11), place: "ROUTE 9 GAS · FORECOURT", render: (d) => <BetweenPumps dur={d} /> },
  { at: st(12), place: "ROUTE 9 GAS · DOOR", render: (d) => <ChoiceBack dur={d} /> },
];

// ---------- audio ----------
const SFX: [string, number, number, number?][] = [
  ["card-slam", st(3) + 30, 0.45], ["card-slam", st(4) + 8, 0.5], ["card-slam", st(6) + 8, 0.5],
  ["whoosh", st(7), 0.3], ["sub-hit", st(7) + 40, 0.3],
  ["door-pound", st(9) + 30, 0.6], ["door-pound", st(9) + 62, 0.7],
  ["murmur", st(10) + 10, 0.15], ["heartbeat", st(10) + 30, 0.3],
  ["sub-hit", st(11) + 20, 0.35], ["card-slam", st(12), 0.45], ["sparkle", st(12) + 6, 0.3],
];

export const NightShiftP1: React.FC = () => {
  const frame = useCurrentFrame();
  const shotIdx = SHOTS.findIndex((s, i) => frame >= s.at && (i === SHOTS.length - 1 || frame < SHOTS[i + 1].at));
  const outsideShot = SHOTS[Math.max(0, shotIdx)].place.includes("FORECOURT");
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {SHOTS.map((s, i) => {
        const end = i === SHOTS.length - 1 ? NS1_TOTAL : SHOTS[i + 1].at;
        return (
          <Sequence key={i} from={s.at} durationInFrames={end - s.at}>
            {s.render(end - s.at)}
          </Sequence>
        );
      })}
      <Sequence from={st(12)}>
        <ChoiceCards a="OPEN THE DOOR" b="LET HIM BLEED" aAt={wf(12, 3) - st(12)} bAt={wf(12, 6) - st(12)} followAt={st(13) - st(12)} part={2} />
      </Sequence>
      <Vignette strength={0.6} />
      <ZombieHud day={1} time={clockAt(frame)} place={SHOTS[Math.max(0, shotIdx)].place} music />
      <Captions lines={CAPS} lowFrom={st(12)} />

      {WORDS.map((_, i) => (
        <Sequence key={`v${i}`} from={START[i]}>
          <Audio src={staticFile(`audio/voice/ns1-${String(i + 1).padStart(2, "0")}.wav`)} />
        </Sequence>
      ))}
      <Audio src={staticFile("audio/music/drone.wav")} volume={(f) => interpolate(f, [0, 30, NS1_TOTAL - 30, NS1_TOTAL], [0, 0.1, 0.1, 0], { extrapolateRight: "clamp" }) * duck(f)} />
      <Audio src={staticFile("audio/sfx/light-buzz.wav")} volume={(f) => (outsideShot ? 0.02 : 0.09) * duck(f)} />
      <Sequence from={st(5)} durationInFrames={st(6) - st(5)}>
        <Audio src={staticFile("audio/sfx/fc-wind.wav")} volume={(f) => 0.16 * duck(f + st(5))} />
      </Sequence>
      {SFX.map(([name, at, vol, len], i) => (
        <Sequence key={`s${i}`} from={at} durationInFrames={len}>
          <Audio src={staticFile(`audio/sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
