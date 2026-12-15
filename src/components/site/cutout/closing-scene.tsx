"use client";

import { useRef } from "react";
import { INK, Stage, useSceneClock, type Key, type Piece } from "./engine";
import { Guitar, GuitarGap, Head, Person, StageAmp, StageMic, Torso, player } from "./figures";

// The end of the page (review rounds 2026-12-15-8 and -9): the room fills. Tables land on the
// beat, people walk in and sit or stand, two musicians arrive with their gig bags and take the
// little stage, and its light comes on. A strip between the buttons and the last line, so it
// never covers the words. Plays once (about 5 s) when it comes into view.

const STRIP = 270;
const FLOOR = 250;
const TABLE_TOP = FLOOR - 52;
const S = 0.62; // people's scale here

const tableShape = (x: number) => (
  <g>
    <rect x={x - 50} y={TABLE_TOP} width={100} height={9} />
    <rect x={x - 4} y={TABLE_TOP + 9} width={8} height={43} />
    <rect x={x - 22} y={FLOOR - 4} width={44} height={4} />
  </g>
);

// Walks in from fromX to toX, then sits (head and shoulders just above the table) or stands.
function guest(fromX: number, toX: number, at: number, walk: number, pose: "sit" | "stand"): Piece {
  return {
    color: "pink",
    keys: [{ t: at, x: fromX - toX, a: 0 }, { t: at + 0.15, a: 1 }, { t: at + walk, x: 0 }],
    draw: (time) => {
      const walking = time < at + walk;
      if (walking || pose === "stand") return <g transform={`translate(${toX} ${FLOOR}) scale(${S})`}><Person time={time} walking={walking} /></g>;
      // seated: the torso's bottom just behind the table top
      return (
        <g transform={`translate(${toX} ${TABLE_TOP + 8 + 60 * S}) scale(${S})`}>
          <Head />
          <Torso />
        </g>
      );
    },
  };
}

// A musician: walks in with the gig bag (pink on the dark room), then plays on the stage;
// once the stage light comes on, they turn to ink silhouettes inside the light.
const LIGHT_ON = 4.2;
function musician(fromX: number, toX: number, at: number, walk: number, bass: boolean): Piece[] {
  const before: Key[] = [{ t: at, x: fromX - toX, a: 0 }, { t: at + 0.15, a: 1 }, { t: at + walk, x: 0 }, { t: LIGHT_ON + 0.2, a: 1 }, { t: LIGHT_ON + 0.25, a: 0 }];
  const after: Key[] = [{ t: LIGHT_ON + 0.2, a: 0 }, { t: LIGHT_ON + 0.25, a: 1 }];
  const placed = `translate(${toX} ${FLOOR}) scale(${S})`;
  const playing = (time: number) => time >= at + walk;
  return [
    { color: "pink", keys: before, draw: (time) => <g transform={placed}>{playing(time) ? <Person /> : <Person time={time} walking bag />}</g> },
    { color: "ink", keys: before, draw: (time) => (playing(time) ? <g transform={placed}><GuitarGap bass={bass} /></g> : null) },
    { color: "pink", keys: before, draw: (time) => (playing(time) ? <g transform={placed}><Guitar bass={bass} /></g> : null) },
    ...player("ink", after, placed, bass),
  ];
}


export function ClosingScene() {
  const box = useRef<HTMLDivElement>(null);
  const { time } = useSceneClock(5, box);
  const pieces: Piece[] = [
    // the stage on the right: its floor, the amp and the mic as on the dark stage
    {
      color: "pink",
      keys: [{ t: 0, a: 0.8 }],
      draw: () => (
        <g fill="none" stroke="#fff" strokeWidth={10} strokeLinejoin="round" strokeLinecap="round">
          <path d={`M690,${FLOOR} L950,${FLOOR}`} strokeWidth={4} />
          <StageAmp x={722} floor={FLOOR} k={0.42} />
          <StageMic x={900} floor={FLOOR} k={0.42} />
        </g>
      ),
    },
    // its light, once the band is in place
    { color: "pink", keys: [{ t: LIGHT_ON, a: 0 }, { t: LIGHT_ON + 0.3, a: 1 }], draw: () => <path d={`M770,40 L850,40 L950,${FLOOR} L690,${FLOOR} Z`} /> },
    // people first, then the tables in front of them
    guest(-80, 112, 0.6, 1.6, "sit"),
    guest(-80, 188, 1.0, 1.7, "sit"),
    guest(1040, 292, 0.9, 2.2, "sit"),
    guest(1040, 368, 1.4, 2.1, "sit"),
    guest(-80, 492, 1.8, 2.0, "sit"),
    guest(-80, 600, 2.4, 1.8, "stand"),
    ...[150, 330, 530].map((x, i) => ({ color: "pink" as const, keys: [{ t: 0.1 + i * 0.18, y: 40, a: 0 }, { t: 0.4 + i * 0.18, y: 0, a: 1 }], draw: () => tableShape(x) })),
    // the gear, in ink, once it sits in the light
    {
      color: "ink",
      keys: [{ t: LIGHT_ON + 0.2, a: 0 }, { t: LIGHT_ON + 0.3, a: 1 }],
      draw: () => (
        <g fill="none" stroke="#fff" strokeWidth={10} strokeLinejoin="round" strokeLinecap="round">
          <StageAmp x={722} floor={FLOOR} k={0.42} />
          <StageMic x={900} floor={FLOOR} k={0.42} />
        </g>
      ),
    },
    // the band
    ...musician(1040, 790, 1.6, 2.0, true),
    ...musician(1040, 856, 2.1, 2.0, false),
  ];
  return (
    <div ref={box} className="w-full max-w-[960px]">
      <Stage pieces={pieces} time={time} bg={INK} height={STRIP} label="" decorative />
    </div>
  );
}
