import { type Figure } from "./changes";
import { readingFor, type Aspect } from "./aspects";
import plates from "./plates.json";
import principles from "./principles.json" with { type: "json" };
import chinese from "./zh.json";
import type { Pair } from "./prompts";

/* The English originals sit in plates, zhouyi, aspects and principles. zh.json holds
   their Chinese counterparts in the same order. */
type Reading = { title: string; essay: string; question: string; turn: string };
const figures = chinese.figures as {
  prose: string;
  reading: string;
  meaning: string;
  question: string;
  // One Yearning for each line text, from the bottom up.
  notes: string[];
  aspects: Partial<Record<Aspect, Reading>>;
}[];

export function figureText(g: Figure) {
  const zh = figures[g.number - 1];
  const plate = plates[g.number - 1];
  return {
    prose: { zh: zh.prose, en: plate.prose },
    reading: { zh: zh.reading, en: g.reading },
    meaning: { zh: zh.meaning, en: plate.meaning },
    question: { zh: zh.question, en: g.question },
  } satisfies Record<string, Pair>;
}

export const lineText = (g: Figure, index: number): Pair => ({
  zh: figures[g.number - 1].notes[index],
  en: g.notes[index],
});

const pairs = <T extends string>(
  keys: readonly T[],
  zh: Record<T, string>,
  en: Record<T, string>,
) =>
  Object.fromEntries(
    keys.map((key) => [key, { zh: zh[key], en: en[key] }]),
  ) as Record<T, Pair>;

export function aspectText(g: Figure, a: Aspect) {
  return pairs(
    ["title", "essay", "question", "turn"] as const,
    figures[g.number - 1].aspects[a]!,
    readingFor(g, a),
  );
}
export const principleText = (a: Aspect) =>
  pairs(
    ["title", "essay", "turn"] as const,
    chinese.principles[a],
    principles[a],
  );

export const aspectNames: Record<Aspect, string> = {
  Edge: "刃",
  Forge: "铸",
  Grail: "杯",
  Heart: "心",
  Knock: "启",
  Lantern: "灯",
  Moth: "蛾",
  Winter: "冬",
};
