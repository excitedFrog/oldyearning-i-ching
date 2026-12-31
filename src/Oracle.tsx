import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Undo2,
  Coins as CoinsIcon,
  LibraryBig,
  Sparkles,
  History as HistoryIcon,
} from "lucide-react";
import { day, PLACE, time, zoneAt } from "./clock";
import { History, castDate } from "./yi/History";
import type { SavedCast, Store } from "./yi/archive";
import { lunarDate, pillarsAt } from "./yi/calendar";
import {
  chart,
  lineNames,
  moving,
  read,
  toss,
  type Reading,
  type Throw,
} from "./yi/changes";
import {
  AspectNotes,
  Comparison,
  Credit,
  Illustration,
  Judgment,
  Library,
  PartTitle,
  Principles,
  Reflection,
  SixLines,
  Verse,
} from "./yi/Cards";
import { Both, Label, MothEdge } from "./yi/Bilingual";
import { Diagram, Mark } from "./yi/Diagram";
import { Origin, Prompt } from "./yi/ReadingGuide";
import { figures, places, roles } from "./yi/prompts";
import type { Aspect } from "./yi/aspects";
import "./yi/oracle.css";

const marks = [6, 7, 8, 9] as const;
function Coins({ faces }: { faces?: number[] }) {
  return (
    <div
      className="coins"
      aria-label={faces ? "Coin faces " + faces.join(", ") : "Ready to cast"}
    >
      {(faces || [3, 2, 3]).map((n, i) => (
        <svg
          aria-hidden
          key={i}
          className={n === 3 ? "openCoin" : ""}
          viewBox="0 0 100 100"
        >
          <circle
            cx="50"
            cy="50"
            r="47"
            stroke="currentColor"
            strokeWidth="2"
            fill="var(--coin)"
          />
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          {n === 3 ? (
            <>
              <circle fill="currentColor" cx="50" cy="50" r="34" />
              <path
                fill="var(--coin)"
                d="M19 72Q26 52 44 56Q61 59 63 40Q57 32 71 24Q74 36 65 39L65 44Q72 36 80 43Q73 50 65 46Q61 65 44 63Q32 63 22 78ZM23 75Q29 65 48 64Q34 67 26 79Z"
              />
            </>
          ) : (
            <path
              fill="currentColor"
              fillRule="evenodd"
              d="M50 16a34 34 0 1 0 .01 0M35 35h30v30H35Z"
            />
          )}
        </svg>
      ))}
    </div>
  );
}

const ordinals = "初二三四五上";
function Casting({
  store,
  throws,
  add,
  undo,
  question,
  ask,
  show,
}: {
  store?: Store;
  throws: Throw[];
  add: (items: Throw[]) => void;
  undo: () => void;
  question: string;
  ask: (v: string) => void;
  show: () => void;
}) {
  const [manual, setManual] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    // The field is as tall as the question, up to the limit in the style sheet.
    const field = box.current!;
    field.style.height = "";
    if (question) field.style.height = field.scrollHeight + 2 + "px";
  }, [question]);
  const n = throws.length;
  const last = throws.at(-1);
  return (
    <div className="altar">
      <div className="panel castSurface">
        <h2>
          <Label zh="何事来问？" en="What draws you here?" />
        </h2>
        <label className="question">
          <textarea
            ref={box}
            rows={1}
            aria-label="所问之事 Your question"
            autoComplete="off"
            spellCheck={false}
            maxLength={4000}
            placeholder="所问之事，可以不写 Your question (optional)"
            value={question}
            onChange={(e) => ask(e.target.value)}
          />
        </label>
        <small>
          {store ? (
            <Label
              zh={"起完的卦连同所问，存在" + store.place.zh + "。"}
              en={
                "Finished casts and questions are saved " + store.place.en + "."
              }
            />
          ) : (
            <Label zh="离开即清空。" en="Cleared when you leave." />
          )}
        </small>
        {last && !last.faces ? (
          <div className="coins manualSum" aria-label="Recorded total">
            {last.value}
          </div>
        ) : (
          <Coins key={n} faces={last?.faces} />
        )}
        <div aria-live="polite" className="throwResult">
          {last ? (
            <span>
              {last.faces ? last.faces.join(" + ") + " = " : ""}
              {last.value} ·{" "}
              <Label
                zh={ordinals[n - 1] + "爻，" + lineNames[last.value].zh}
                en={"Line " + n + ", " + lineNames[last.value].en}
              />
            </span>
          ) : (
            <span>
              <Label zh="从初爻掷起。" en="Cast the bottom line first." />
            </span>
          )}
        </div>
        {n === 6 ? (
          <button className="primary" onClick={show}>
            <Label zh="读卦" en="Read the cast" />
          </button>
        ) : manual ? (
          <>
            <div className="manual">
              {marks.map((v) => (
                <button
                  className="secondary"
                  key={v}
                  aria-label={"录入 Enter " + v}
                  onClick={() => add([{ value: v }])}
                >
                  <b>{v}</b>
                  <Label {...lineNames[v]} />
                </button>
              ))}
            </div>
            <button className="textBtn" onClick={() => setManual(false)}>
              <Label zh="改用铜钱" en="Use coins" />
            </button>
          </>
        ) : (
          <>
            <button className="primary" onClick={() => add([toss()])}>
              <Label
                zh={"掷" + ordinals[n] + "爻"}
                en={"Cast line " + (n + 1)}
              />
            </button>
            <div className="castLinks">
              <button
                className="textBtn"
                onClick={() => add(Array.from({ length: 6 - n }, toss))}
              >
                {n ? (
                  <Label zh="掷完余爻" en="Cast remaining lines" />
                ) : (
                  <Label zh="六爻齐掷" en="Cast all six" />
                )}
              </button>
              <button className="textBtn" onClick={() => setManual(true)}>
                <Label zh="手动录入" en="Enter by hand" />
              </button>
            </div>
          </>
        )}
      </div>
      <div className="panel linesPanel">
        <div className="line">
          <h2>
            <Label zh="六爻" en="Six lines" />
          </h2>
          <small>{n} / 6</small>
        </div>
        <div className="lineRecord">
          {[5, 4, 3, 2, 1, 0].map((i) => {
            const v = throws[i]?.value;
            return (
              <div
                key={i}
                className={
                  i === n ? "nextLine" : v && moving(v) ? "changing" : undefined
                }
              >
                <span>{i + 1}</span>
                <i className={!v ? "emptyLine" : v % 2 ? "yang" : "yin"} />
                <b>{v && moving(v) ? <Mark yang={v === 9} /> : null}</b>
                <small>
                  {v ? (
                    <>
                      {v} · <Label {...lineNames[v]} />
                    </>
                  ) : (
                    i === n && <Label zh="下一爻" en="Next" />
                  )}
                </small>
              </div>
            );
          })}
        </div>
        <div className="line">
          <button className="textBtn" disabled={!n} onClick={undo}>
            <Undo2 size={17} />
            <Label zh="撤回" en="Undo" />
          </button>
          <small>
            <Mark yang /> <Mark yang={false} />{" "}
            <Label zh="为变爻" en="mark a changing line" />
          </small>
        </div>
        <details>
          <summary>
            <Label zh="如何起卦" en="How to cast" />
          </summary>
          <Both
            text={{
              zh: "每一爻掷三枚铜钱。方孔一面算二，枝叶一面算三，三枚相加。六为老阴，七为少阳，八为少阴，九为老阳，四数出现的比例是一比三比三比一。",
              en: "Each line uses three coins. The square hole counts 2 and the leafy branch 3. Add the three. 6 is old yin, 7 young yang, 8 young yin and 9 old yang. The four totals occur in the ratio 1 ∶ 3 ∶ 3 ∶ 1.",
            }}
          />
          <Both
            text={{
              zh: "想用自己的铜钱，请选手动录入，掷之前先定好哪一面算三。自下而上记六次。断线为阴，整线为阳，只有六和九会变。",
              en: "To use your own coins, choose Enter by hand and decide which side counts 3 before you start. Record six throws from the bottom up. A split line is yin and a whole line yang. Only 6 and 9 change.",
            }}
          />
        </details>
      </div>
    </div>
  );
}

function Table({ r, at, throws }: { r: Reading; at: number; throws: Throw[] }) {
  const date = new Date(at).toLocaleDateString("zh-CN", {
    timeZone: zoneAt(at),
    dateStyle: "full",
  });
  const l = lunarDate(day(at));
  const pillars = pillarsAt(at);
  const { house, element, rows } = chart(r, l.dayCycle, l.empty);
  const mark = (value: string) => (
    <span className="wuxingMark" data-wuxing={value} title={"五行属" + value}>
      {value}
    </span>
  );
  const cell = (v: (typeof rows)[number]["from"]) => (
    <span>
      {v.relative} {v.stem}
      {v.branch}
      {mark(v.elem)}
      {v.voided ? " 空" : ""}
    </span>
  );
  return (
    <details className="panel yiSide najia" lang="zh-Hans">
      <summary>六爻排盘 · 纳甲</summary>
      <div>
        <p>
          起卦时间（{PLACE}） · {date} {time(at)}
        </p>
        <p>
          农历 {l.year}年{l.month}
          {l.date} · 四柱 {pillars[0].pair}年 {pillars[1].pair}月{" "}
          {pillars[2].pair}日 {pillars[3].pair}时
        </p>
        <p>
          {r.first.name}卦 · {house.slice(-1)}宫属{mark(element)} · 旬空{" "}
          {l.empty}
        </p>
        <div className="scrollTable">
          <table aria-label="本卦六亲、纳甲与变爻">
            <thead>
              <tr>
                <th scope="col">爻位</th>
                <th scope="col">六神</th>
                <th scope="col">世应</th>
                <th scope="col">本爻</th>
                <th scope="col">变爻</th>
              </tr>
            </thead>
            <tbody>
              {rows.reverse().map((row) => (
                <tr key={row.i}>
                  <td>
                    {"初二三四五上"[row.i]} · {throws[row.i].value}
                  </td>
                  <td>{row.spirit}</td>
                  <td>{row.role}</td>
                  <td>{cell(row.from)}</td>
                  <td>{row.to ? cell(row.to) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h4>读法</h4>
        <ol>
          <li>先看世应。世是问卦的人，应是对方或所问之事的另一头。</li>
          <li>
            再按所问取用神。问事业、官司看官鬼，问钱财看妻财，问文书、考试、房屋看父母，问子女、解忧看子孙，问同辈、竞争看兄弟。
          </li>
          <li>
            看用神与世爻强弱。月支、日支和变爻生它或与它同类，便得力。克它，便受制。逢空，是眼下还落不到实处。
          </li>
          <li>两者得力，事情较顺。受制或逢空，宜缓，或先补足所缺。</li>
        </ol>
        <h4>体例</h4>
        <p>
          从下方的初爻读到最上方的上爻。爻位旁的数字是掷钱所得的点数。六为老阴，九为老阳，遇六、九则变。七为少阳，八为少阴，静爻的变爻栏以「—」表示。
        </p>
        <p>
          世为占问者，应为与之相对的人或事。六神依日干起排。「空」表示该爻的地支在本旬中轮空。
        </p>
        <p className="muted">
          本爻与变爻都以本卦所属宫的五行为「我」来定六亲。同我者为兄弟，我生者为子孙，我克者为妻财，克我者为官鬼，生我者为父母。纳甲排盘供参照，不影响上文卦爻辞的选取。
        </p>
      </div>
    </details>
  );
}

function Figures({
  r,
  selected,
  select,
}: {
  r: Reading;
  selected: number;
  select: (i: number) => void;
}) {
  const count = r.shifts.length;
  const tile = (i: number) => {
    const g = figures(r)[i];
    return (
      <button
        key={i}
        className="panel formCard"
        aria-pressed={selected === i}
        onClick={() => select(i)}
      >
        <span>
          <Label {...roles[i]} />
        </span>
        <Diagram g={g} changes={places(i, r.shifts)} marks={i === 0} />
        <strong>
          {g.number} <Label zh={g.name} en={g.title} />
        </strong>
      </button>
    );
  };
  return (
    <div className="forms" role="group" aria-label="五种卦象 Five figures">
      {tile(0)}
      <span className="formArrow">
        <ArrowRight size={22} aria-hidden />
        <small>
          {count ? (
            <Label
              zh={"一二三四五六"[count - 1] + "爻变"}
              en={count + (count === 1 ? " line changes" : " lines change")}
            />
          ) : (
            <Label zh="无变爻" en="No line changes" />
          )}
        </small>
      </span>
      {[1, 2, 3, 4].map(tile)}
    </div>
  );
}

function Result({
  throws,
  r,
  at,
  question,
  saved,
  edit,
}: {
  throws: Throw[];
  r: Reading;
  at: number;
  saved: ReactNode;
  question: string;
  edit: () => void;
}) {
  const [selected, select] = useState(0);
  const g = figures(r)[selected];
  const primary = selected === 0 ? r.focus : g;
  const secondary =
    selected !== 0
      ? undefined
      : r.both
        ? r.after
        : r.focus !== r.first
          ? r.first
          : undefined;
  const showLines = selected === 0 || (selected === 1 && r.focus !== r.first);
  return (
    <>
      <div className="castTop">
        <button className="textBtn" onClick={edit}>
          <ArrowLeft size={17} />
          <Label zh="重看所掷" en="Review throws" />
        </button>
        {saved}
      </div>
      {question.trim() && <p className="asked">{question.trim()}</p>}
      <Figures r={r} selected={selected} select={select} />
      <div className="reading">
        <div className="yiAside">
          <Illustration g={g} />
          <Origin key={selected} r={r} selected={selected} />
          <Table at={at} r={r} throws={throws} />
        </div>
        <div key={selected} className="yiColumn" aria-live="polite">
          <Prompt r={r} selected={selected} />
          <section className="panel interpretation">
            <PartTitle part="moment" />
            <div className="guideText" lang="zh-Hans">
              {showLines &&
                r.lines.map((i) => (
                  <Verse
                    key={i}
                    index={i}
                    g={primary}
                    change={
                      primary === r.first && r.shifts.includes(i)
                        ? "original"
                        : undefined
                    }
                  />
                ))}
              <Judgment g={primary} beside={selected ? r.first : undefined} />
              {secondary && <Judgment g={secondary} />}
              {selected === 0 && r.shifts.length > 0 && (
                <button className="textBtn toward" onClick={() => select(1)}>
                  <Label
                    zh={"查看变卦 · " + r.after.name}
                    en={"See the changed figure, " + r.after.title}
                  />
                  <ArrowRight size={16} aria-hidden />
                </button>
              )}
            </div>
            <SixLines
              g={g}
              changes={places(selected, r.shifts)}
              original={selected === 0}
            />
          </section>
          <section className="panel interpretation">
            <Reflection g={g} />
            <AspectNotes g={g} />
          </section>
          {selected > 0 && (
            <section className="panel interpretation">
              <Comparison first={r.first} g={g} selected={selected} />
            </section>
          )}
        </div>
      </div>
      <details className="panel method">
        <summary>
          <Label zh="此卦如何解读" en="How this reading works" />
        </summary>
        <Both
          text={{
            zh: "取哪一条来读，依朱熹一系的惯例。无变爻或三爻变，看卦辞。一爻、两爻变，读本卦的变爻。四爻、五爻变，读变卦里不变的爻。六爻皆变，读变卦卦辞，乾坤两卦则读用九、用六。",
            en: "The passage follows a convention associated with Zhu Xi. With no changing line or three, the judgments guide the reading. With one or two, read the changing lines of the original. With four or five, read the unchanged lines of the changed figure. When all six change, read the new judgment, except for The Creative and The Receptive, which have their own passage for this.",
          }}
        />
        <Both
          text={{
            zh: "互卦、错卦、综卦是重新看待所问之事的办法，不替代上面选出的那一条。不同的看法可能得到同一个卦。",
            en: "The nuclear, opposite and reversed figures are ways to reconsider the question. They do not replace the selected passage. Two of them can turn out to be the same figure.",
          }}
        />
        <Both
          text={{
            zh: "卦辞、爻辞属于经文。《彖传》释卦辞，《大象》由卦象引出行动，《小象》逐爻释义。今读与白话为本书撰写的解说。古代的婚姻、礼制和刑罚须放回当时的语境中理解。",
            en: "The judgments and line texts are the classic itself. The Tuan explains the judgment, the Great Image draws an action from the figure, and the Small Images explain each line. The modern Chinese notes were written for this book. Read ancient marriage, ritual and punishment in the setting of their time.",
          }}
        />
        <Both
          text={{
            zh: "渴慕一栏与八项准则是为本书另写的文字，不属于经传。",
            en: "The Yearning lines and the eight Principles were written for this book. They are not part of the classic.",
          }}
        />
        <div className="bookSources">
          <a
            target="_blank"
            rel="noreferrer"
            href="https://zh.wikisource.org/wiki/周易/繫辭下"
          >
            《繫辭下》爻位 ↗
          </a>
          <a
            target="_blank"
            rel="noreferrer"
            href="https://zh.wikisource.org/wiki/易學啟蒙通釋_(四庫全書本)/卷下"
          >
            《易學啟蒙通釋》变占 ↗
          </a>
          <a
            target="_blank"
            rel="noreferrer"
            href="https://zh.wikisource.org/wiki/周易正義/10"
          >
            《周易正義》覆与变 ↗
          </a>
        </div>
      </details>
    </>
  );
}
export default function Oracle({
  start = 0,
  visit,
  store,
}: {
  start?: number;
  visit?: (section: number) => void;
  // Without a store nothing is kept and History is not offered.
  store?: Store;
}) {
  const sections = [
    { zh: "起卦", en: "Cast", Icon: CoinsIcon },
    { zh: "六十四卦", en: "64 cards", Icon: LibraryBig },
    { zh: "准则", en: "Principles", Icon: Sparkles },
    { zh: "旧卦", en: "History", Icon: HistoryIcon },
  ].slice(0, store ? 4 : 3);
  const first = start < sections.length ? start : 0;
  const [section, setSection] = useState(first);
  const [aspect, setAspect] = useState<Aspect | "">("");
  // Back and forward change the address, and the address chooses the section.
  useEffect(() => setSection(first), [first]);
  const go = (next: number) => {
    setSection(next);
    visit?.(next);
  };
  const [throws, setThrows] = useState<Throw[]>([]);
  const [question, ask] = useState("");
  const [at, setAt] = useState(0);
  const [result, show] = useState(false);
  const saved = useRef<SavedCast | null>(null);
  const [status, setStatus] = useState<"none" | "saving" | "saved" | "error">(
    "none",
  );
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    // The question bar sticks right below the page header, whose height varies.
    const header = document.querySelector("header");
    if (!header) return;
    const size = new ResizeObserver(() =>
      root.current?.style.setProperty("--header", header.offsetHeight + "px"),
    );
    size.observe(header);
    return () => size.disconnect();
  }, []);
  useEffect(() => {
    // Keep a restored browser history entry from revealing a previous question.
    function forget() {
      ask("");
      setThrows([]);
      setAt(0);
      show(false);
      saved.current = null;
      setStatus("none");
      setSection(0);
    }
    window.addEventListener("pagehide", forget);
    return () => window.removeEventListener("pagehide", forget);
  }, []);
  const reset = () => {
    setThrows([]);
    ask("");
    setAt(0);
    show(false);
    saved.current = null;
    setStatus("none");
  };
  const clear = () => {
    reset();
    go(0);
    window.scrollTo(0, 0);
  };
  const persist = async (record: SavedCast) => {
    if (!store) return;
    saved.current = record;
    setStatus("saving");
    try {
      await store.save(record);
      if (saved.current === record) setStatus("saved");
    } catch {
      if (saved.current === record) setStatus("error");
    }
  };
  function finish(lines: Throw[], firstThrow: number) {
    show(true);
    window.scrollTo(0, 0);
    if (!store) return;
    const prev = saved.current;
    const text = question.trim();
    if (
      prev &&
      prev.at === firstThrow &&
      prev.question === text &&
      JSON.stringify(prev.throws) === JSON.stringify(lines)
    ) {
      if (status === "error") void persist(prev);
      return;
    }
    void persist({
      id: crypto.randomUUID(),
      at: firstThrow,
      question: text,
      throws: lines,
    });
  }
  function restore(item: SavedCast) {
    saved.current = item;
    setStatus("saved");
    setAt(item.at);
    setThrows(item.throws);
    ask(item.question);
    show(true);
    go(0);
    window.scrollTo(0, 0);
  }
  function add(items: Throw[]) {
    const firstThrow = throws.length ? at : Date.now();
    if (!throws.length) setAt(firstThrow);
    const all = [...throws, ...items];
    setThrows(all);
    if (all.length === 6) {
      finish(all, firstThrow);
    }
  }
  const reading =
    section === 0 && result ? read(throws.map((t) => t.value)) : null;
  return (
    <section className="oracle" ref={root}>
      <MothEdge />
      <div className="oracleHead">
        <h1>
          <span lang="zh-Hans">易经</span> I Ching
          <small>The Book of Changes</small>
        </h1>
        {(at !== 0 || question || section === 3) && (
          <button className="textBtn reset" onClick={clear}>
            <RotateCcw size={17} />
            {result || section === 3 ? (
              <Label zh="另起一卦" en="New cast" />
            ) : (
              <Label zh="清空" en="Clear" />
            )}
          </button>
        )}
        <div className="tabs">
          {sections.map(({ zh, en, Icon }, i) => (
            <button
              key={en}
              className={section === i ? "chosen" : ""}
              aria-pressed={section === i}
              disabled={i === 3 && status === "saving"}
              onClick={() => {
                setAspect("");
                go(i);
                window.scrollTo(0, 0);
              }}
            >
              <Icon size={16} aria-hidden />
              {i === 0 && result ? (
                <Label zh="卦象" en="Reading" />
              ) : (
                <Label zh={zh} en={en} />
              )}
            </button>
          ))}
        </div>
      </div>
      {status === "error" && (
        <div className="notice alert" role="alert">
          <span>
            <Label
              zh="未能确认存好，离开前请重试。"
              en="Couldn’t confirm the save. Retry before leaving this reading."
            />
          </span>
          <button
            className="textBtn"
            onClick={() => saved.current && persist(saved.current)}
          >
            <Label zh="重新保存" en="Retry save" />
          </button>
        </div>
      )}
      {section === 3 && store ? (
        <History
          store={store}
          open={restore}
          deleted={(ids) => {
            if (saved.current && ids.includes(saved.current.id)) reset();
          }}
        />
      ) : section === 1 ? (
        <Library key={aspect} initial={aspect} />
      ) : section === 2 ? (
        <div className="panel principles block">
          <h2>
            <Label zh="八种读法" en="Eight ways of reading" />
          </h2>
          <Both
            text={{
              zh: "《易经》问此刻容许什么。八项准则问，我们心中是谁想要作答。在这些牌上，同一个举动喂养一种欲望，也背叛另一种。",
              en: "The Book of Changes asks what the moment permits. The eight Principles ask what in us would like to answer. In these cards, a single act can feed one desire and betray another.",
            }}
          />
          <Both
            text={{
              zh: "每项准则见于十六卦，彼此不分轻重。打开一项，可见它的十六卦，亦可任取两卦对读。在复卦，心许人再次归来。到了恒卦，同一阵搏动将猎人带回一片空无猎物的田野。",
              en: "Each Principle appears in sixteen figures and none weighs more than another. Open one to see its figures and to read any two side by side. In Return, Heart gives us another chance to come back. In Duration, the same pulse takes a hunter back to an empty field.",
            }}
          />
          <Both
            text={{
              zh: "先读经传，再挑出一项与你的疑问最贴近的意象。它让你特别想看见什么，又容易忽略哪一句爻辞？",
              en: "Read the classic first, then choose the image closest to your question. What does it make you eager to see, and which line does it tempt you to pass over?",
            }}
          />
          <Principles
            browse={(a) => {
              setAspect(a);
              go(1);
              window.scrollTo(0, 0);
            }}
          />
        </div>
      ) : reading ? (
        <>
          <Result
            throws={throws}
            r={reading}
            at={at}
            saved={
              store && (
                <small className="savedAt" role="status">
                  {castDate(at)} ·{" "}
                  {status === "saved" ? (
                    <Label zh="已存入旧卦" en="Saved in History" />
                  ) : status === "saving" ? (
                    <Label zh="正在保存…" en="Saving…" />
                  ) : (
                    <Label zh="尚未确认存好" en="Save unconfirmed" />
                  )}
                </small>
              )
            }
            question={question}
            edit={() => {
              show(false);
              window.scrollTo(0, 0);
            }}
          />
        </>
      ) : (
        <Casting
          store={store}
          throws={throws}
          add={add}
          undo={() => {
            setThrows(throws.slice(0, -1));
            if (throws.length <= 1) setAt(0);
          }}
          question={question}
          ask={ask}
          show={() => finish(throws, at)}
        />
      )}
      {section === 0 && !reading && store && saved.current && !result && (
        <small className="castingNote">
          <Label
            zh="改动已完成的卦，会另存一卦。"
            en="Editing a completed cast saves a new reading."
          />
        </small>
      )}
      {(section === 1 || section === 2 || reading) && <Credit />}
    </section>
  );
}
