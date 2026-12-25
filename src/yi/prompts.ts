import {
  trigrams,
  verseName,
  verseNames,
  type Figure,
  type Reading,
} from "./changes.ts";

/* Chinese comes first everywhere in the I Ching. Each pair says the same thing, so
   edit both together. English sentences use the English name of a figure and the
   number of a line. */
export type Pair = { zh: string; en: string };

export const roles: Pair[] = [
  { zh: "本卦", en: "Original" },
  { zh: "变卦", en: "Changed" },
  { zh: "互卦", en: "Nuclear" },
  { zh: "错卦", en: "Opposite" },
  { zh: "综卦", en: "Reversed" },
];

export const figures = (r: Reading) => [
  r.first,
  r.after,
  r.inner,
  r.opposite,
  r.reversed,
];

const pair = (zh: string, en: string): Pair => ({ zh, en });
const [english, chinese] = [0, 1].map(
  (side) => (value: number) => trigrams[value].split(" ")[side],
);
const list = (items: (string | number)[]) =>
  items.length > 1
    ? items.slice(0, -1).join(", ") + " and " + items[items.length - 1]
    : String(items[0]);
/** "line 3" or "lines 3 and 6" */
const lineNumbers = (lines: number[]) =>
  (lines.length > 1 ? "lines " : "line ") + list(lines.map((i) => i + 1));

/** Where lines of the original stand in one of its figures. A nuclear figure uses the
    middle lines twice and leaves out the first and the last. */
export function places(selected: number, lines: number[]) {
  const found =
    selected === 2
      ? lines.flatMap((i) => [
          ...(i >= 1 && i <= 3 ? [i - 1] : []),
          ...(i >= 2 && i <= 4 ? [i + 1] : []),
        ])
      : selected === 4
        ? lines.map((i) => 5 - i)
        : lines;
  return [...found].sort((a, b) => a - b);
}

function rule(r: Reading): Pair {
  const { first, after, focus, lines } = r;
  const name = (i: number) => verseName(focus, i);
  const main = lines[0] + 1;
  switch (r.shifts.length) {
    case 0:
      return pair(
        `六爻皆静，读${first.name}卦卦辞，再看大象教人怎样做。`,
        `No line changes. Read the judgment of ${first.title}, then what its Image advises.`,
      );
    case 1:
      return pair(
        `一爻变，读${first.name}卦${name(lines[0])}：这一步为何合时，险又在哪里？`,
        `One line changes. Read line ${main} of ${first.title}. Why now, and where is the risk?`,
      );
    case 2:
      return pair(
        `两爻变，读${first.name}卦${verseNames(first, lines)}，以${name(lines[0])}为主。`,
        `Two lines change. Read ${lineNumbers(lines)} of ${first.title}, line ${main} above all.`,
      );
    case 3:
      return pair(
        `三爻变，合读${first.name}、${after.name}两卦卦辞：变过之后，什么仍然成立？`,
        `Three lines change. Read ${first.title} with ${after.title}. What still holds?`,
      );
    case 4:
      return pair(
        `四爻变，读变卦${after.name}不变的${verseNames(after, lines)}，以${name(lines[0])}为主。`,
        `Four lines change. Read unchanged ${lineNumbers(lines)} of ${after.title}, line ${main} above all.`,
      );
    case 5:
      return pair(
        `五爻变，读变卦${after.name}唯一不变的${name(lines[0])}。`,
        `Five lines change. Read line ${main} of ${after.title}, the only one unchanged.`,
      );
    default:
      return lines.length
        ? pair(
            `六爻皆变，${first.name}卦另有${name(lines[0])}一条，读它来看全局。`,
            `All six lines change. Read the passage ${first.title} keeps for this alone.`,
          )
        : pair(
            `六爻皆变，读变卦${after.name}卦辞，再看旧条件各自变成了什么。`,
            `All six lines change. Read ${after.title}. What has each old condition become?`,
          );
  }
}

/** The question to hold while reading this figure: one line in each language. */
export function prompt(r: Reading, selected: number): Pair {
  const g = figures(r)[selected];
  const same = g.number === r.first.number;
  switch (selected) {
    case 0:
      return rule(r);
    case 1:
      return same
        ? pair(
            "没有一爻在变：维持现状时，什么值得继续照料？",
            "No line changes. If things stay as they are, what is worth tending?",
          )
        : pair(
            `条件变了：适合${r.first.name}的做法，到了${g.name}还适合吗？`,
            `Conditions have changed. Does what suited ${r.first.title} suit ${g.title}?`,
          );
    case 2:
      return pair(
        "三、四两爻同属上下两半：哪个环节，两边都绕不开？",
        "Lines 3 and 4 belong to both halves. What can neither side avoid?",
      );
    case 3:
      return pair(
        "条件处处相反：原先的看法忽略了什么？",
        "Every condition is reversed. What did the original view overlook?",
      );
    default:
      return same
        ? pair(
            "正看倒看都一样：无论站在哪一边，什么始终成立？",
            "It reads the same from either end. What stays true on both sides?",
          )
        : pair(
            "换到对方的位置，或从结局回看：同样的做法，分寸该到哪里？",
            "Look from the other side, or back from the end. How far should the same act go?",
          );
  }
}

export type Derivation = { title: Pair; steps: Pair[] };

/** How the cast leads to this figure. */
export function derivation(r: Reading, selected: number): Derivation {
  const { first, shifts } = r;
  const g = figures(r)[selected];
  const same = g.number === first.number;
  const low = g.bits & 7;
  const high = g.bits >> 3;
  const landed = places(selected, shifts);
  const several = shifts.length > 1;
  switch (selected) {
    case 0: {
      const thrown = [0, 1, 2, 3, 4, 5].map((i) =>
        (first.bits >> i) & 1
          ? shifts.includes(i)
            ? 9
            : 7
          : shifts.includes(i)
            ? 6
            : 8,
      );
      return {
        title: pair("本卦的由来", "How we get to the original figure"),
        steps: [
          pair(
            `自下而上掷得${thrown.join("、")}。`,
            `The throws, from the bottom up, were ${thrown.join(", ")}.`,
          ),
          pair(
            "六次掷钱，自下而上成卦。七、九为阳，作整线。六、八为阴，作断线。",
            "Six throws build the figure from the bottom up. 7 and 9 give a whole line, 6 and 8 a split one.",
          ),
          pair(
            `下卦${chinese(low)}在内，是自己的准备。上卦${chinese(high)}在外，是遇到的条件。`,
            `The lower trigram, ${english(low)}, is the inner side and your own preparation. The upper, ${english(high)}, is the outer side and the conditions you meet.`,
          ),
        ],
      };
    }
    case 1:
      return {
        title: pair("变卦的由来", "How we get to the changed figure"),
        steps: same
          ? [
              pair(
                "没有掷出六或九，六爻都不变，卦形也不变。",
                "No throw was a 6 or a 9, so no line changes and the figure is the same.",
              ),
            ]
          : [
              pair(
                "老阴六变阳，老阳九变阴。七、八不变。",
                "An old yin, 6, changes to yang. An old yang, 9, changes to yin. 7 and 8 stay.",
              ),
              pair(
                `${first.name}卦的${verseNames(first, shifts)}变了，得${g.name}卦。`,
                `In ${first.title}, ${lineNumbers(shifts)} ${several ? "change" : "changes"}. The result is ${g.title}.`,
              ),
            ],
      };
    case 2:
      return {
        title: pair("互卦的由来", "How we get to the nuclear figure"),
        steps: [
          pair(
            `取${first.name}卦的二、三、四爻为下卦${chinese(low)}，三、四、五爻为上卦${chinese(high)}。初爻和上爻不取。`,
            `Lines 2, 3 and 4 of ${first.title} form the lower trigram, ${english(low)}. Lines 3, 4 and 5 form the upper, ${english(high)}. Lines 1 and 6 are left out.`,
          ),
          same
            ? pair(
                "两半重叠之后，仍是本卦。",
                "The overlapping halves rebuild the original figure.",
              )
            : pair(`由此得${g.name}卦。`, `The result is ${g.title}.`),
          ...(landed.length && !same
            ? [
                pair(
                  `变爻落在这里的${verseNames(g, landed)}。`,
                  `The changing lines fall here on ${lineNumbers(landed)}.`,
                ),
              ]
            : []),
        ],
      };
    case 3:
      return {
        title: pair("错卦的由来", "How we get to the opposite figure"),
        steps: [
          pair(
            `六爻阴变阳，阳变阴，爻位不动。由${first.name}得${g.name}卦。`,
            `Every yin becomes yang and every yang becomes yin, each in its own place. ${first.title} gives ${g.title}.`,
          ),
          ...(shifts.length === 6
            ? [
                pair(
                  "这次六爻皆变，错卦也就是变卦。",
                  "All six lines changed in this cast, so the opposite is also the changed figure.",
                ),
              ]
            : []),
        ],
      };
    default:
      return {
        title: pair("综卦的由来", "How we get to the reversed figure"),
        steps: [
          pair(
            "把卦倒过来看。初与上、二与五、三与四互换。",
            "Turn the figure upside down. Line 1 becomes line 6, line 2 becomes 5 and line 3 becomes 4.",
          ),
          same
            ? pair(
                "此卦倒转后卦形相同。",
                "This figure keeps its shape when turned.",
              )
            : pair(
                `由${first.name}得${g.name}卦。`,
                `${first.title} becomes ${g.title}.`,
              ),
          ...(shifts.length && !same
            ? [
                pair(
                  `变爻落在这里的${verseNames(g, landed)}。`,
                  `The changing lines fall here on ${lineNumbers(landed)}.`,
                ),
              ]
            : []),
        ],
      };
  }
}

type Side = "both" | "first" | "next";
type Contrast = { title: Pair; groups: { side: Side; label: Pair }[] };

/* The same principle texts answer a different question beside each figure. */
export const contrasts: Record<number, Contrast> = {
  1: {
    title: pair("留下、离去与到来", "What stays, leaves and arrives"),
    groups: [
      { side: "both", label: pair("留下", "Stays") },
      { side: "first", label: pair("离去", "Leaves") },
      { side: "next", label: pair("到来", "Arrives") },
    ],
  },
  2: {
    title: pair("表面之下运作之物", "What works beneath the surface"),
    groups: [
      { side: "next", label: pair("藏于其中", "Hidden inside") },
      { side: "both", label: pair("表里皆有", "Inside and out") },
      { side: "first", label: pair("止于表面", "Only on the surface") },
    ],
  },
  3: {
    title: pair("本卦遗漏之物", "What the original leaves out"),
    groups: [
      { side: "next", label: pair("本卦所缺", "Missing from the original") },
      { side: "both", label: pair("正反皆然", "Holds either way") },
      { side: "first", label: pair("本卦所倚", "What the original leans on") },
    ],
  },
  4: {
    title: pair("从另一边看去", "How it reads from the other side"),
    groups: [
      { side: "both", label: pair("两边皆见", "Seen from both sides") },
      { side: "next", label: pair("唯那边可见", "Seen only from there") },
      { side: "first", label: pair("唯这边可见", "Seen only from here") },
    ],
  },
};

/** Two figures with the same shape have nothing to set side by side. */
export function identical(selected: number, g: Figure): Pair {
  return selected === 2
    ? pair(
        `${g.name}卦之内，仍是${g.name}卦。它的准则贯穿内外。`,
        `Inside ${g.title} is ${g.title} again. Its principles run all the way through.`,
      )
    : selected === 4
      ? pair(
          `${g.name}卦倒转依然。没有另一边可供对照。`,
          `${g.title} is the same upside down. There is no other side to compare.`,
        )
      : pair(
          `${g.name}卦依旧。无物到来，亦无物离去。`,
          `${g.title} stays as it is. Nothing arrives and nothing leaves.`,
        );
}
