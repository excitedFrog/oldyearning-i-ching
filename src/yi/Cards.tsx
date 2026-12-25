import { useRef, useState } from "react";
import { Modal } from "@mantine/core";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Search,
  TableProperties,
} from "lucide-react";
import { Empty, IconButton } from "../kit";
import { book, trigrams, verseName, type Figure } from "./changes";
import wings from "./wings.json";
import { Place, Sources } from "./ReadingGuide";
import { Both, Label } from "./Bilingual";
import { aspectNames, aspectText, figureText, principleText } from "./texts";
import { Diagram } from "./Diagram";
import { contrasts, identical } from "./prompts";
import plates from "./plates.json";
import principles from "./principles.json" with { type: "json" };
import { aspects, compare, pairs, readingFor, type Aspect } from "./aspects";

const plate = (g: Figure) => plates[g.number - 1];
export const tags = (g: Figure) => plate(g).aspects as Aspect[];
const label = (n: number) => String(n).padStart(2, "0");

const art = import.meta.glob<string>("./art/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
export function Plate({ g }: { g: Figure }) {
  const src = art["./art/" + label(g.number) + ".webp"];
  return (
    <img
      className="plate"
      src={src}
      loading="lazy"
      decoding="async"
      alt={plate(g).alt}
    />
  );
}
const icons = import.meta.glob<string>("./icons/*.png", {
  eager: true,
  query: "?url",
  import: "default",
});
const licence = "https://weatherfactory.biz/sixth-history-community-licence/";
/** The Sixth History licence asks for its logo and this notice wherever its art is used. */
export function Credit() {
  return (
    <footer className="yiCredit">
      <img src={icons["./icons/sixth-history.png"]} alt="Sixth History" />
      <small>
        <span lang="zh-Hans">
          本页是根据 Weather Factory Ltd
          的《密教模拟器》制作的非官方内容。八项准则及其图标为该公司所作，依{" "}
          <a href={licence} target="_blank" rel="noreferrer">
            第六重历史社群许可
          </a>{" "}
          使用。解读文字与卡片插图由 AI 生成。
        </span>
        <span>
          Unofficial content based on <i>Cultist Simulator</i> by Weather
          Factory Ltd, who made the eight Principles and their icons. Used under
          the{" "}
          <a href={licence} target="_blank" rel="noreferrer">
            Sixth History Community Licence
          </a>
          . The readings and card art were made with AI.
        </span>
      </small>
    </footer>
  );
}
export function Token({ a }: { a: Aspect }) {
  const p = principles[a];
  return (
    <span
      className="token"
      style={{ color: `var(--aspect-${a.toLowerCase()}, ${p.text})` }}
    >
      <img src={icons["./icons/" + a.toLowerCase() + ".png"]} alt="" />
      <Label zh={aspectNames[a]} en={a} />
    </span>
  );
}
function Labels({ g }: { g: Figure }) {
  return (
    <span className="aspects">
      {[...tags(g)].sort().map((a) => (
        <Token a={a} key={a} />
      ))}
    </span>
  );
}
function Caption({ g }: { g: Figure }) {
  return (
    <span className="cardCaption">
      <span>
        {label(g.number)}{" "}
        <span lang="zh" title={g.pinyin}>
          {g.name}
        </span>
      </span>{" "}
      <strong>{g.title}</strong>
    </span>
  );
}
export function Illustration({
  g,
  lines = false,
}: {
  g: Figure;
  lines?: boolean;
}) {
  return (
    <figure className="panel illustration">
      <Plate g={g} />
      <figcaption>
        <div className="captionLine">
          <Caption g={g} />
          {lines && <Diagram g={g} />}
        </div>
        <Labels g={g} />
        <Both className="voice" text={figureText(g).prose} />
      </figcaption>
    </figure>
  );
}
/* The two halves of every reading: the classic, then the Principles. */
const parts = {
  moment: { zh: "此刻所许", en: "What the moment permits" },
  within: { zh: "心中所应", en: "What in us would answer" },
};
export function PartTitle({ part }: { part: keyof typeof parts }) {
  return (
    <h2 className="yiPart">
      <Label {...parts[part]} />
    </h2>
  );
}
export function Judgment({ g, beside }: { g: Figure; beside?: Figure }) {
  const text = wings[g.number - 1];
  return (
    <div className="judgment">
      <h3>
        <Label zh={g.name + "卦"} en={g.title} />
      </h3>
      <p className="yiCanon" lang="zh-Hant">
        <b>卦辭</b>
        {g.judgment}
      </p>
      <p className="yiTuan yiCommentary" lang="zh-Hant">
        <b>彖傳</b>
        {text.tuan}
      </p>
      <p className="yiCommentary" lang="zh-Hant">
        <b>大象</b>
        {text.image}
      </p>
      {beside && beside !== g && (
        <p className="yiCommentary yiBeside" lang="zh-Hant">
          <b>本卦大象</b>
          {beside.name + "　" + wings[beside.number - 1].image}
        </p>
      )}
      <p className="yiExplain" lang="zh-Hans">
        <b>今读</b>
        {text.meaning}
      </p>
      <div className="yiExplain yiOriginal">
        <b>
          <Label zh="渴慕" en="Yearning" />
        </b>
        <div>
          <Both text={figureText(g).reading} />
        </div>
      </div>
    </div>
  );
}
export function Verse({
  g,
  index,
  includeEnglish = false,
  change,
}: {
  g: Figure;
  index: number;
  includeEnglish?: boolean;
  // A line that changes in this cast. The original also says from which kind.
  change?: "here" | "original";
}) {
  const text = wings[g.number - 1];
  return (
    <div className="verse" data-changing={!!change || undefined}>
      <div className="overline" lang="zh-Hant">
        {g.name} · {verseName(g, index)}
        {change && (
          <b>
            {change === "original" && ((g.bits >> index) & 1 ? "○ " : "× ")}
            <Label zh="变爻" en="Changing" />
          </b>
        )}
      </div>
      <p className="yiCanon" lang="zh-Hant">
        <b>爻辭</b>
        {g.verses[index]}
      </p>
      <p className="yiCommentary" lang="zh-Hant">
        <b>小象</b>
        {text.lines[index]}
      </p>
      <p className="yiExplain" lang="zh-Hans">
        <b>白话</b>
        {text.notes[index]}
      </p>
      {includeEnglish && (
        <p className="yiExplain yiOriginal" lang="en">
          <b>
            <Label zh="渴慕" en="Yearning" />
          </b>
          {g.notes[index]}
        </p>
      )}
      <Place g={g} index={index} />
    </div>
  );
}
/** Every line text. The lines that change in this cast stand out, wherever they fall. */
export function SixLines({
  g,
  changes = [],
  original = false,
}: {
  g: Figure;
  changes?: number[];
  original?: boolean;
}) {
  const box = useRef<HTMLDetailsElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <details
      className="yiSix"
      ref={box}
      onToggle={(e) => {
        // Place details inside a verse toggle too, and their events reach here.
        if (e.target !== box.current) return;
        setOpen(box.current.open);
        // Closing from far down would otherwise leave the page somewhere below.
        if (!box.current.open) box.current.scrollIntoView({ block: "nearest" });
      }}
    >
      <summary>
        <ChevronDown size={20} aria-hidden />
        <Label zh={g.name + " · 六爻"} en="All six lines" />
        {changes.length > 0 && (
          <span className="yiChangeTag">
            <Label
              zh={changes.length + " 条变爻"}
              en={changes.length + " changing"}
            />
          </span>
        )}
        <span className="yiFold">
          {open ? (
            <Label zh="收起" en="Collapse" />
          ) : (
            <Label zh="展开" en="Expand" />
          )}
        </span>
      </summary>
      {g.verses.map((v, i) => (
        <Verse
          key={v}
          index={i}
          g={g}
          includeEnglish
          change={
            changes.includes(i) ? (original ? "original" : "here") : undefined
          }
        />
      ))}
      <Sources g={g} />
      <button
        className="yiFoldEnd"
        onClick={() => box.current && (box.current.open = false)}
      >
        <ChevronDown size={18} aria-hidden />
        <Label zh="收起六爻" en="Collapse the six lines" />
      </button>
    </details>
  );
}
export function Reflection({ g }: { g: Figure }) {
  const { meaning, question } = figureText(g);
  return (
    <div className="reflection">
      <PartTitle part="within" />
      <Both className="yiMyth" text={meaning} />
      <blockquote>
        <Both text={question} />
      </blockquote>
    </div>
  );
}
function Anchor({ g, a }: { g: Figure; a: Aspect }) {
  const { line, quote } = readingFor(g, a);
  const source =
    line === -1 ? "大象" : line === 0 ? "卦辭" : verseName(g, line - 1);
  return (
    <span className="yiAnchor" lang="zh-Hant">
      <small>
        {g.name} · {source}
      </small>
      {quote}
    </span>
  );
}

function Interpretation({ g, a }: { g: Figure; a: Aspect }) {
  const { essay, question } = aspectText(g, a);
  return (
    <div className="yiInterpretation">
      <Both className="yiMyth" text={essay} />
      <div className="yiAsk">
        <Both className="voice" text={question} />
      </div>
    </div>
  );
}

export function AspectNotes({
  g,
  selected,
}: {
  g: Figure;
  selected?: Aspect | "";
}) {
  const choices = [...tags(g)].sort();
  return (
    <div className="yiAspects">
      {choices.map((a) => (
        <details
          className="yiAspect"
          key={g.number + a}
          open={selected === a || choices.length === 1}
        >
          <summary>
            <Token a={a} />
            <span className="yiAspectTitle">
              <Label {...aspectText(g, a).title} />
            </span>
          </summary>
          <Anchor g={g} a={a} />
          <Interpretation g={g} a={a} />
        </details>
      ))}
    </div>
  );
}

function CompareFigures({ a, list }: { a: Aspect; list: Figure[] }) {
  const [pair, setPair] = useState(pairs[a]);
  function choose(side: number, value: number) {
    const other = pair[1 - side] === value ? pair[side] : pair[1 - side];
    setPair(side === 0 ? [value, other] : [other, value]);
  }
  return (
    <div className="yiCompare" role="group" aria-label={"对读 Compare " + a}>
      {pair.map((n, side) => {
        const g = book[n - 1];
        return (
          <section key={side}>
            <div className="yiPick">
              <Plate g={g} />
              <select
                value={n}
                aria-label={a + (side ? " second hexagram" : " first hexagram")}
                onChange={(e) => choose(side, Number(e.target.value))}
              >
                {list.map((f) => (
                  <option value={f.number} key={f.number}>
                    {label(f.number)} {f.name} · {f.title}
                  </option>
                ))}
              </select>
            </div>
            <h3 className="yiAspectTitle">
              <Label {...aspectText(g, a).title} />
            </h3>
            <Anchor g={g} a={a} />
            <Interpretation g={g} a={a} />
          </section>
        );
      })}
    </div>
  );
}

export function Principles({ browse }: { browse: (a: Aspect) => void }) {
  const [card, setCard] = useState<{ g: Figure; a: Aspect } | null>(null);
  const holding = (a: Aspect) => book.filter((g) => tags(g).includes(a));
  function step(n: number) {
    if (!card) return;
    const list = holding(card.a);
    const next = (list.indexOf(card.g) + n + list.length) % list.length;
    setCard({ ...card, g: list[next] });
    document.querySelector(".mantine-Modal-content")?.scrollTo(0, 0);
  }
  return (
    <div className="essays">
      {aspects.map((a) => (
        <details className="essay" key={a}>
          <summary>
            <Token a={a} />{" "}
            <span className="yiAspectTitle">
              <Label {...principleText(a).title} />
            </span>
          </summary>
          <Both className="yiMyth" text={principleText(a).essay} />
          <div className="yiInterpretation">
            <div className="yiAsk">
              <Both className="voice" text={principleText(a).turn} />
            </div>
          </div>
          <div className="yiStrip">
            {holding(a).map((g) => (
              <button
                key={g.number}
                aria-label={g.number + " " + g.name + " " + g.title}
                title={g.title}
                onClick={() => setCard({ g, a })}
              >
                <Plate g={g} />
                <span lang="zh-Hant">
                  {g.number} {g.name}
                </span>
              </button>
            ))}
          </div>
          <button className="textBtn" onClick={() => browse(a)}>
            <Label zh="查看这十六卦" en="See these 16 cards" />
            <ChevronRight size={16} aria-hidden />
          </button>
          <CompareFigures a={a} list={holding(a)} />
        </details>
      ))}
      <CardDialog
        g={card?.g ?? null}
        aspect={card?.a}
        close={() => setCard(null)}
        move={step}
      />
    </div>
  );
}
/** The principles of two figures side by side, sorted by what their relation asks. */
export function Comparison({
  first,
  g,
  selected,
}: {
  first: Figure;
  g: Figure;
  selected: number;
}) {
  const { title, groups } = contrasts[selected];
  if (first.number === g.number)
    return (
      <section className="passage yiSame">
        <Both text={identical(selected, g)} />
      </section>
    );
  const rows = compare(first, g);
  const sorted = groups
    .map(({ side, label }) => ({
      label,
      items: rows.filter((row) =>
        side === "both"
          ? row.before && row.next
          : side === "first"
            ? !row.next
            : !row.before,
      ),
    }))
    .filter((group) => group.items.length);
  return (
    <section className="passage">
      <h3>
        <Label {...title} />
      </h3>
      {sorted.map(({ label, items }) => (
        <details key={label.en}>
          <summary>
            <Label {...label} />
            {items.map(({ a }) => (
              <Token key={a} a={a} />
            ))}
          </summary>
          {items.map(({ a, before, next }) => (
            <div className="yiTurn" key={a}>
              <Token a={a} />
              <div>
                {[before && first, next && g].map(
                  (f) =>
                    f && (
                      <div key={f.number}>
                        {before && next && (
                          <b>
                            <Label zh={f.name} en={f.title} />
                          </b>
                        )}
                        <Both className="yiMyth" text={aspectText(f, a).turn} />
                      </div>
                    ),
                )}
              </div>
            </div>
          ))}
        </details>
      ))}
    </section>
  );
}

function half(value: number, zh: string, en: string) {
  const [english, chinese] = trigrams[value].split(" ");
  return { zh: zh + chinese, en: english + " " + en };
}
function OpenCard({ g, aspect }: { g: Figure; aspect: Aspect | "" }) {
  return (
    <div className="openCard" key={g.number}>
      <div>
        <Illustration g={g} />
      </div>
      <div className="interpretation">
        <div className="trigrams">
          <Diagram g={g} />
          <span>
            <Label {...half(g.bits >> 3, "上", "above")} />
            <br />
            <Label {...half(g.bits & 7, "下", "below")} />
          </span>
        </div>
        <PartTitle part="moment" />
        <Judgment g={g} />
        <SixLines g={g} />
        <Reflection g={g} />
        <AspectNotes g={g} selected={aspect} />
      </div>
    </div>
  );
}

export function CardDialog({
  g,
  aspect = "",
  close,
  move,
}: {
  g: Figure | null;
  aspect?: Aspect | "";
  close: () => void;
  move?: (n: number) => void;
}) {
  return (
    <Modal
      opened={!!g}
      onClose={close}
      radius="sm"
      title={
        g && (
          <span className="cardTitle">
            {move && (
              <IconButton
                label="上一卦 Previous"
                icon={ChevronLeft}
                onClick={() => move(-1)}
              />
            )}
            <span>
              {g.number} <Label zh={g.name} en={g.title} />
            </span>
            {move && (
              <IconButton
                label="下一卦 Next"
                icon={ChevronRight}
                onClick={() => move(1)}
              />
            )}
          </span>
        )
      }
      size={970}
      transitionProps={{ duration: 0 }}
      closeButtonProps={{ "aria-label": "合上 Close card" }}
    >
      {g && <OpenCard g={g} aspect={aspect} />}
    </Modal>
  );
}

// 乾 震 坎 艮 坤 巽 离 兑, the usual order of a lookup chart.
const axis = [7, 1, 2, 4, 0, 6, 5, 3];
/** Find a figure from its two halves. Figures outside the filter are dimmed. */
function Lookup({
  shown,
  open,
}: {
  shown: Figure[];
  open: (g: Figure) => void;
}) {
  const heading = (value: number, scope: "col" | "row") => {
    const [english, chinese] = trigrams[value].split(" ");
    return (
      <th scope={scope} key={value}>
        <span lang="zh-Hans">{chinese}</span>
        <small>{english}</small>
      </th>
    );
  };
  return (
    <table className="panel yiLookup">
      <thead>
        <tr>
          <td>
            <small>
              <Label zh="上卦" en="Upper" /> →<br />
              <Label zh="下卦" en="Lower" /> ↓
            </small>
          </td>
          {axis.map((upper) => heading(upper, "col"))}
        </tr>
      </thead>
      <tbody>
        {axis.map((lower) => (
          <tr key={lower}>
            {heading(lower, "row")}
            {axis.map((upper) => {
              const g = book.find((f) => f.bits === upper * 8 + lower)!;
              return (
                <td key={upper}>
                  <button
                    aria-label={g.number + " " + g.name + " " + g.title}
                    title={g.title}
                    data-dim={!shown.includes(g) || undefined}
                    onClick={() => open(g)}
                  >
                    <Diagram g={g} />
                    <span>
                      <small>{g.number}</small>
                      <b lang="zh-Hant">{g.name}</b>
                    </span>
                  </button>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const simplified =
  "乾 坤 屯 蒙 需 讼 师 比 小畜 履 泰 否 同人 大有 谦 豫 随 蛊 临 观 噬嗑 贲 剥 复 无妄 大畜 颐 大过 坎 离 咸 恒 遁 大壮 晋 明夷 家人 睽 蹇 解 损 益 夬 姤 萃 升 困 井 革 鼎 震 艮 渐 归妹 丰 旅 巽 兑 涣 节 中孚 小过 既济 未济".split(
    " ",
  );
function clean(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\p{Mark}\s]/gu, "");
}
export function Library({ initial = "" }: { initial?: Aspect | "" }) {
  const [focus, setFocus] = useState<Figure | null>(null);
  const [query, setQuery] = useState("");
  const [aspect, filter] = useState<Aspect | "">(initial);
  const [table, setTable] = useState(false);
  const q = clean(query);
  const list = book.filter(
    (g, i) =>
      (!aspect || tags(g).includes(aspect)) &&
      (!q ||
        (/^\d+$/.test(q)
          ? g.number === Number(q)
          : [g.title, g.pinyin, g.name, simplified[i], ...tags(g)].some((k) =>
              clean(k).includes(q),
            ))),
  );
  function step(n: number) {
    if (!focus) return;
    setFocus(list[(list.indexOf(focus) + n + list.length) % list.length]);
    document.querySelector(".mantine-Modal-content")?.scrollTo(0, 0);
  }
  return (
    <>
      <div className="yiHint">
        <Both
          text={{
            zh: "选一卦，先看卦辞、大象与今读，再展开六爻。自初爻读到上爻，留心同一件事在不同阶段的分寸。",
            en: "Choose a figure. Read its judgment and Image, then open the six lines. From line 1 to line 6, watch how far the same matter should go at each stage.",
          }}
        />
      </div>
      <div className="bookTools">
        <div className="search">
          <Search size={20} />
          <input
            type="search"
            placeholder="卦名、拼音或卦序 Name or number"
            aria-label="查卦 Find a hexagram"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          aria-label="按准则筛选 Filter by principle"
          value={aspect}
          onChange={(e) => filter(e.target.value as Aspect | "")}
        >
          <option value="">全部准则 All principles</option>
          {aspects.map((a) => (
            <option key={a} value={a}>
              {aspectNames[a]} {a}
            </option>
          ))}
        </select>
        <span aria-live="polite" className="muted">
          {list.length} / 64
        </span>
        <div className="tabs small" role="group" aria-label="显示方式 Show as">
          {(
            [
              ["卡片", "Cards", LayoutGrid],
              ["卦表", "Table", TableProperties],
            ] as const
          ).map(([zh, en, Icon], i) => (
            <button
              key={en}
              aria-pressed={table === !!i}
              onClick={() => setTable(!!i)}
            >
              <Icon size={15} aria-hidden />
              <Label zh={zh} en={en} />
            </button>
          ))}
        </div>
      </div>
      {list.length && table ? (
        <Lookup shown={list} open={setFocus} />
      ) : list.length ? (
        <div className="library">
          {list.map((g) => (
            <button
              key={g.number}
              aria-label={g.number + " " + g.name + " " + g.title}
              onClick={() => setFocus(g)}
            >
              <Illustration g={g} lines />
            </button>
          ))}
        </div>
      ) : (
        <Empty>
          <Label zh="没有相符的卦。" en="No matching cards." />{" "}
          <button
            className="textBtn"
            onClick={() => {
              setQuery("");
              filter("");
            }}
          >
            <Label zh="清除筛选" en="Clear filters" />
          </button>
        </Empty>
      )}
      <CardDialog
        g={focus}
        aspect={aspect}
        close={() => setFocus(null)}
        move={
          list.length > 1 && focus && list.includes(focus) ? step : undefined
        }
      />
    </>
  );
}
