import source from "./zhouyi.json" with { type: "json" };

// Bit zero is the bottom line. The low three bits are the inner trigram.
export const book = source.map((entry, i) => ({ ...entry, number: i + 1 }));
export type Figure = (typeof book)[number];
export type Line = 6 | 7 | 8 | 9;
export type Throw = { value: Line; faces?: number[] };
export const trigrams = [
  "Earth 坤",
  "Thunder 震",
  "Water 坎",
  "Lake 兑",
  "Mountain 艮",
  "Fire 离",
  "Wind 巽",
  "Heaven 乾",
];
export const lineNames = {
  6: { zh: "老阴", en: "Old yin" },
  7: { zh: "少阳", en: "Young yang" },
  8: { zh: "少阴", en: "Young yin" },
  9: { zh: "老阳", en: "Old yang" },
};
export const moving = (x: Line) => x === 6 || x === 9;
export const verseName = (g: Figure, i: number) => g.verses[i].split("：")[0];
export const verseNames = (g: Figure, lines: number[]) =>
  lines.map((i) => verseName(g, i)).join("、");
const byPattern = new Map(book.map((g) => [g.bits, g]));
export function toss(): Throw {
  const faces = Array.from(
    crypto.getRandomValues(new Uint8Array(3)),
    (b) => 2 + (b & 1),
  );
  return { value: faces.reduce((a, b) => a + b, 0) as Line, faces };
}

export function read(values: Line[]) {
  if (values.length !== 6 || values.some((v) => ![6, 7, 8, 9].includes(v)))
    throw Error("Six lines required");
  const mask = (fn: (v: Line) => boolean) =>
    values.reduce<number>((n, v, i) => n | (+fn(v) << i), 0);
  const pattern = mask((v) => v % 2 === 1);
  const first = byPattern.get(pattern)!,
    after = byPattern.get(pattern ^ mask(moving))!;
  const inner = byPattern.get(
    ((pattern >> 1) & 7) | (((pattern >> 2) & 7) << 3),
  )!;
  const positions = [0, 1, 2, 3, 4, 5];
  const opposite = byPattern.get(pattern ^ 63)!;
  const reversed = byPattern.get(
    positions.reduce((a, i) => (a << 1) | ((pattern >> i) & 1), 0),
  )!;
  const shifts = positions.filter((i) => moving(values[i]));
  const still = positions.filter((i) => !moving(values[i]));
  const both = shifts.length === 3,
    special = shifts.length === 6 && first.number <= 2;
  const focus = shifts.length >= 4 && !special ? after : first;
  const lines = special
    ? [6]
    : shifts.length === 2
      ? [...shifts].reverse()
      : shifts.length === 1
        ? shifts
        : shifts.length >= 4
          ? still
          : [];
  return {
    first,
    after,
    inner,
    opposite,
    reversed,
    shifts,
    // Top to bottom, as the figure is drawn.
    changeLabel: shifts.length
      ? "变爻 " + verseNames(first, [...shifts].reverse())
      : "无变爻",
    still,
    focus,
    both,
    lines,
  };
}
export type Reading = ReturnType<typeof read>;

// Jing Fang's eight houses. Wandering soul reverses line four, returning soul restores the lower trigram.
const stages = [0, 1, 3, 7, 15, 31, 23, 16];
const elements = "木火土金水";
const relations = ["兄弟", "子孙", "妻财", "官鬼", "父母"];
const branches = "子丑寅卯辰巳午未申酉戌亥";
const beasts = ["青龙", "朱雀", "勾陈", "螣蛇", "白虎", "玄武"];
const stems = "甲乙丙丁戊己庚辛壬癸";
const branchStarts = [7, 0, 2, 5, 4, 3, 1, 0];
const directions = [-1, 1, 1, -1, 1, -1, -1, 1];

function houseOf(pattern: number) {
  for (let h = 0; h < 8; h++) {
    const stage = stages.indexOf(pattern ^ (h * 9));
    if (stage >= 0)
      return {
        house: h,
        self: [5, 0, 1, 2, 3, 4, 3, 2][stage],
        element: "土木水金土火木金"[h],
      };
  }
  throw Error("Unknown house");
}
export function chart(r: Reading, dayPillar: string, empty: string) {
  const { house, self, element } = houseOf(r.first.bits);
  const start = [0, 0, 1, 1, 2, 3, 4, 4, 5, 5][stems.indexOf(dayPillar[0])];
  function place(bits: number, i: number) {
    const upper = i >= 3;
    const tri = upper ? bits >> 3 : bits & 7;
    const stem = (upper ? "癸庚戊丁丙己辛壬" : "乙庚戊丁丙己辛甲")[tri];
    const index = (branchStarts[tri] + directions[tri] * i * 2 + 12) % 12;
    const elem = "水土木木土火火土金金土水"[index];
    const relative =
      relations[(elements.indexOf(elem) - elements.indexOf(element) + 5) % 5];
    return {
      relative,
      stem,
      branch: branches[index],
      elem,
      voided: empty.includes(branches[index]),
    };
  }
  const rows = Array.from({ length: 6 }, (_, i) => ({
    i,
    role: i === self ? "世" : (self + 3) % 6 === i ? "应" : "",
    spirit: beasts[(start + i) % 6],
    from: place(r.first.bits, i),
    to: r.shifts.includes(i) ? place(r.after.bits, i) : null,
  }));
  return { house: trigrams[house], element, rows };
}
