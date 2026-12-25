import { ArrowRight } from "lucide-react";
import { useEffect, useRef, type CSSProperties } from "react";
import { type Figure, type Reading, verseName } from "./changes";
import { derivation, figures, places, prompt } from "./prompts";
import { Both, Label } from "./Bilingual";
import { Diagram } from "./Diagram";
import wings from "./wings.json";

const pos = "初二三四五上";
/** The question for this figure. It stays in view while the texts scroll under it. */
export function Prompt({ r, selected }: { r: Reading; selected: number }) {
  const text = prompt(r, selected);
  // A Chinese character is about as wide as two and a half Latin letters here.
  const width = Math.max(text.en.length, text.zh.length * 2.5);
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // The bar of an open 六爻 list sticks right below this one.
    const own = bar.current;
    if (!own) return;
    const size = new ResizeObserver(() =>
      own.parentElement?.style.setProperty("--prompt", own.offsetHeight + "px"),
    );
    size.observe(own);
    return () => size.disconnect();
  }, []);
  return (
    <div
      ref={bar}
      className="panel yiPrompt"
      style={{ "--chars": width } as CSSProperties}
    >
      <Both text={text} />
    </div>
  );
}

export function Origin({ r, selected }: { r: Reading; selected: number }) {
  const { title, steps } = derivation(r, selected);
  const g = figures(r)[selected];
  return (
    <details className="panel yiSide yiOrigin">
      <summary>
        <Label {...title} />
      </summary>
      <div>
        {selected > 0 && (
          <div className="yiSteps">
            <Diagram g={r.first} changes={r.shifts} />
            <ArrowRight size={17} aria-hidden />
            <Diagram g={g} changes={places(selected, r.shifts)} />
          </div>
        )}
        {steps.map((step) => (
          <Both key={step.en} text={step} />
        ))}
      </div>
    </details>
  );
}

export function Sources({ g }: { g: Figure }) {
  const link = "https://zh.wikisource.org/wiki/";
  return (
    <div className="bookSources">
      <a href={link + "周易/" + g.name} target="_blank" rel="noreferrer">
        《周易》{g.name}卦 · 经传 ↗
      </a>
      <a
        href={link + "周易正義/" + wings[g.number - 1].chapter}
        target="_blank"
        rel="noreferrer"
      >
        《周易正義》注疏 ↗
      </a>
    </div>
  );
}

export function Place({ index, g }: { index: number; g: Figure }) {
  if (index === 6) return <small lang="zh-Hans">六爻全变时的专辞</small>;
  const middle = index === 1 || index === 4;
  const opposite = (index + 3) % 6;
  const yin = !(g.bits & (1 << index));
  const match = yin === !!(g.bits & (1 << opposite));
  const which = index < 3 ? "下卦" : "上卦";
  const position =
    pos[index] + "爻 · " + which + ["下", "中", "上"][index % 3] + "位";
  return (
    <details className="linePlace">
      <summary lang="zh-Hans">
        爻位 · {position} {middle ? "· 得中" : ""}
      </summary>
      <p lang="zh-Hans">
        从下往上数，第{"一二三四五六"[index]}爻在{which}的
        {["下", "中", "上"][index % 3]}
        位。
        {middle ? "二、五分别居两卦之中，称为得中。" : ""}
        {yin ? "阴" : "阳"}爻居{index % 2 ? "偶" : "奇"}位，按常用的爻位说称为
        {yin === !!(index % 2) ? "当位" : "失位"}。它与{verseName(g, opposite)}
        相对，
        {match
          ? "一阴一阳，称为有应。"
          : "两爻同属" + (yin ? "阴" : "阳") + "，称为无应。"}
        读时仍要结合具体爻辞、时机和处境。
      </p>
    </details>
  );
}
