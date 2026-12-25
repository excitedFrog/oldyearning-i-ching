import type { Figure } from "./changes";
import texts from "./aspects.json" with { type: "json" };
import definitions from "./principles.json" with { type: "json" };

export type Aspect = keyof typeof definitions;
export const aspects = (Object.keys(definitions) as Aspect[]).sort();

type Reading = {
  title: string;
  // -1 is the Great Image, 0 the judgment, 1–6 the lines, 7 用九 or 用六.
  line: number;
  quote: string;
  essay: string;
  question: string;
  turn: string;
};
const readings: ({ name: string } & Partial<Record<Aspect, Reading>>)[] = texts;

export function readingFor(g: Figure, a: Aspect) {
  const text = readings[g.number - 1][a];
  if (!text) throw new Error("Missing reading for " + g.name + " " + a);
  return text;
}

export function compare(first: Figure, after: Figure) {
  const from = readings[first.number - 1];
  const to = readings[after.number - 1];
  return aspects.flatMap((a) => {
    const before = from[a]?.turn;
    const next = to[a]?.turn;
    return before || next ? [{ a, before, next }] : [];
  });
}

// Starting pairs explore a different question for each principle.
export const pairs: Record<Aspect, [number, number]> = {
  Edge: [6, 60],
  Forge: [63, 64],
  Grail: [47, 48],
  Heart: [24, 32],
  Knock: [48, 54],
  Lantern: [22, 61],
  Moth: [49, 57],
  Winter: [47, 60],
};
