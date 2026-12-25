import assert from "node:assert/strict";
import test from "node:test";
import { book, chart, read } from "../src/yi/changes.ts";
import plates from "../src/yi/plates.json" with { type: "json" };
import principles from "../src/yi/principles.json" with { type: "json" };
import readings from "../src/yi/aspects.json" with { type: "json" };
import { readingFor, compare, pairs } from "../src/yi/aspects.ts";
import {
  contrasts,
  derivation,
  figures,
  places,
  prompt,
} from "../src/yi/prompts.ts";
import chinese from "../src/yi/zh.json" with { type: "json" };

test("King Wen order, six texts and individual interpretations", () => {
  const tri = [7, 3, 5, 1, 6, 2, 4, 0];
  const wen = [
    [1, 10, 13, 25, 44, 6, 33, 12],
    [43, 58, 49, 17, 28, 47, 31, 45],
    [14, 38, 30, 21, 50, 64, 56, 35],
    [34, 54, 55, 51, 32, 40, 62, 16],
    [9, 61, 37, 42, 57, 59, 53, 20],
    [5, 60, 63, 3, 48, 29, 39, 8],
    [26, 41, 22, 27, 18, 4, 52, 23],
    [11, 19, 36, 24, 46, 7, 15, 2],
  ];
  assert.equal(new Set(book.map((g) => g.bits)).size, 64);
  for (const g of book) {
    assert.equal(
      wen[tri.indexOf(g.bits >> 3)][tri.indexOf(g.bits & 7)],
      g.number,
    );
    assert.equal(g.verses.length, g.number <= 2 ? 7 : 6);
    assert.equal(g.notes.length, g.verses.length);
    for (let i = 0; i < 6; i++) {
      const digit = (g.bits >> i) & 1 ? "九" : "六";
      const pos = "初二三四五上"[i];
      assert.equal(
        g.verses[i].slice(0, 2),
        i === 0 || i === 5 ? pos + digit : digit + pos,
      );
    }
  }
  for (const items of [
    book.map((g) => g.reading),
    book.map((g) => g.question),
    book.flatMap((g) => g.notes),
    plates.map((p) => p.prose),
    plates.map((p) => p.meaning),
  ]) {
    assert.equal(items.length, new Set(items).size);
    assert.ok(items.every((s) => s.trim().length > 12));
  }
});

test("All 4096 casts, five perspectives and six-line chart", () => {
  const pairs = new Set();
  for (let i = 0; i < 4096; i++) {
    const vals = Array.from({ length: 6 }, (_, j) => 6 + ((i >> (2 * j)) & 3));
    const cast = read(vals);
    const movingNames = [5, 4, 3, 2, 1, 0]
      .filter((k) => vals[k] === 6 || vals[k] === 9)
      .map((k) => cast.first.verses[k].slice(0, 2));
    assert.equal(
      cast.changeLabel,
      movingNames.length ? "变爻 " + movingNames.join("、") : "无变爻",
    );
    const bits = (f) => Array.from({ length: 6 }, (_, k) => (f.bits >> k) & 1);
    const original = bits(cast.first);
    assert.deepEqual(
      original,
      vals.map((n) => n % 2),
    );
    assert.deepEqual(
      bits(cast.after),
      vals.map((n) => Number(n === 6 || n === 7)),
    );
    assert.deepEqual(
      bits(cast.inner),
      [1, 2, 3, 2, 3, 4].map((k) => original[k]),
    );
    assert.deepEqual(
      bits(cast.opposite),
      original.map((b) => 1 - b),
    );
    assert.deepEqual(bits(cast.reversed), original.slice().reverse());
    const { rows } = chart(cast, "甲子", "戌亥");
    const self = rows.findIndex((l) => l.role === "世");
    assert.ok(self >= 0);
    assert.equal(
      (self + 3) % 6,
      rows.findIndex((l) => l.role === "应"),
    );
    assert.equal(rows.filter((l) => l.to).length, cast.shifts.length);
    assert.equal(new Set(rows.map((l) => l.spirit)).size, 6);
    assert.ok(
      rows.every(
        (l) => l.from.elem && l.from.stem && l.from.branch && l.from.relative,
      ),
    );
    pairs.add(cast.first.number * 100 + cast.after.number);
  }
  assert.equal(pairs.size, 4096);
  assert.throws(() => read([6, 7, 8, 9, 7]));
  assert.throws(() => read([7, 7, 7, 7, 7, 0]));
});

test("Changing lines and passage selection", () => {
  const show = (s) => read([...s].map(Number));
  const first = show("977777");
  assert.equal(first.first.name, "乾");
  assert.equal(first.after.name, "姤");
  assert.match(first.focus.verses[first.lines[0]], /潛龍勿用/);
  assert.deepEqual(show("777777").lines, []);
  assert.deepEqual(show("977797").lines, [4, 0]);
  assert.equal(show("999777").both, true);
  assert.deepEqual(show("997997").lines, [2, 5]);
  assert.equal(show("997997").focus.number, show("997997").after.number);
  assert.deepEqual(show("969976").lines, [4]);
  assert.equal(show("969696").focus.number, show("969696").after.number);
  assert.deepEqual(show("969696").lines, []);
  for (const [s, n, word] of [
    ["999999", 2, "用九"],
    ["666666", 1, "用六"],
  ]) {
    const r = show(s);
    assert.equal(r.after.number, n);
    assert.equal(r.focus.verses[r.lines[0]].slice(0, 2), word);
  }
  const q = chart(first, "甲子", "戌亥");
  assert.equal(q.element, "金");
  assert.deepEqual(
    q.rows.map((l) => l.from.branch),
    [..."子寅辰午申戌"],
  );
  assert.deepEqual(
    q.rows.map((l) => l.from.relative),
    ["子孙", "妻财", "父母", "官鬼", "兄弟", "父母"],
  );
  assert.equal(q.rows[0].to.stem, "辛");
  assert.equal(q.rows[0].to.branch, "丑");
  assert.equal(q.rows[0].spirit, "青龙");
  assert.equal(q.rows[5].role, "世");
  assert.equal(q.rows[5].from.voided, true);
});

test("Each principle recurs sixteen times, with no weights", () => {
  assert.equal(plates.length, 64);
  assert.equal(Object.keys(principles).length, 8);
  for (const { aspects } of plates) {
    assert.ok(aspects.length > 0 && aspects.length <= 3);
    assert.equal(new Set(aspects).size, aspects.length);
    assert.ok(aspects.every((a) => Object.hasOwn(principles, a)));
  }
  for (const name of Object.keys(principles)) {
    assert.equal(plates.filter((p) => p.aspects.includes(name)).length, 16);
    const [first, second] = pairs[name];
    assert.notEqual(first, second);
    for (const n of [first, second])
      assert.ok(plates[n - 1].aspects.includes(name));
  }
});

test("All 128 aspect readings have a distinct argument and a verifiable Chinese anchor", () => {
  assert.equal(readings.length, book.length);
  const seen = new Map(
    ["title", "essay", "question", "quote", "turn"].map((k) => [k, new Set()]),
  );
  for (const [i, figure] of book.entries()) {
    const { name, ...texts } = readings[i];
    assert.equal(name, figure.name);
    assert.deepEqual(Object.keys(texts).sort(), [...plates[i].aspects].sort());
    for (const a of plates[i].aspects) {
      const reading = readingFor(figure, a);
      assert.equal(reading, texts[a]);
      const { line, quote } = reading;
      const source =
        line === -1
          ? wings[i].image
          : line === 0
            ? figure.judgment
            : figure.verses[line - 1];
      assert.ok(source.includes(quote), name + " " + a + " " + quote);
      for (const [key, values] of seen) values.add(reading[key].trim());
      assert.ok(reading.essay.length > 100);
      assert.ok(reading.question.endsWith("?"));
    }
  }
  for (const [field, values] of seen) assert.equal(values.size, 128, field);
});

test("The voices in every transition belong to the two actual figures", () => {
  for (const g of book)
    for (const h of book) {
      const rows = compare(g, h);
      const tags = new Set([
        ...plates[g.number - 1].aspects,
        ...plates[h.number - 1].aspects,
      ]);
      assert.deepEqual(
        rows.map((r) => r.a),
        [...tags].sort(),
      );
      for (const { a, before, next } of rows) {
        assert.equal(before, readings[g.number - 1][a]?.turn);
        assert.equal(next, readings[h.number - 1][a]?.turn);
        if (g !== h && before && next) assert.notEqual(before, next);
      }
    }
});

test("64 distinct WebP illustrations", async () => {
  const { readFile } = await import("node:fs/promises");
  const art = await Promise.all(
    book.map((g) =>
      readFile(
        new URL(
          "../src/yi/art/" + String(g.number).padStart(2, "0") + ".webp",
          import.meta.url,
        ),
      ),
    ),
  );
  assert.ok(
    art.every((b) => b.length > 2000 && b.toString("ascii", 8, 12) === "WEBP"),
  );
  assert.equal(new Set(art.map((b) => b.toString("base64"))).size, 64);
});

import wings from "../src/yi/wings.json" with { type: "json" };

test("Each judgment and every line has its own Chinese commentary and source", () => {
  assert.equal(wings.length, 64);
  const notes = new Set();
  for (const g of book) {
    const w = wings[g.number - 1];
    assert.equal(w.name, g.name);
    assert.equal(w.chapter.slice(2), g.name.replace("无", "無"));
    assert.ok(w.tuan.length > 8 && w.image.length > 7 && w.meaning.length > 18);
    assert.equal(w.lines.length, g.verses.length);
    assert.equal(w.notes.length, g.verses.length);
    for (const [i, entry] of w.notes.entries()) {
      assert.ok(w.lines[i].length > 3 && entry.length > 20);
      notes.add(entry);
    }
  }
  assert.equal(notes.size, 386);
  assert.equal(wings[0].lines[0], "潛龍勿用，陽在下也。");
  assert.match(wings[1].lines[6], /用六/);
  assert.match(wings[63].image, /慎辨物/);
});

// A figure or line named in one language is named in the other.
const mentions = ({ zh, en }, r) => {
  const all = figures(r);
  const plain = en.replace(/(trigram|upper), \w+/g, "");
  const inEnglish = [...new Set(all.map((g) => g.title))].filter((title) =>
    plain.includes(title),
  );
  // Trigrams share names with eight figures. They follow 下卦 or 上卦.
  const text = zh.replace(/[下上]卦./g, "");
  const inChinese = [...new Set(all)]
    .filter((g) => text.includes(g.name))
    // 過 inside 大過 is not a separate mention.
    .filter(
      (g) =>
        !all.some(
          (h) => h !== g && h.name.includes(g.name) && text.includes(h.name),
        ),
    )
    .map((g) => g.title);
  return {
    inEnglish: inEnglish.sort(),
    inChinese: [...new Set(inChinese)].sort(),
  };
};

test("Prompts and origins say the same thing in both languages for every cast", () => {
  const numbers = ["No", "One", "Two", "Three", "Four", "Five", "All six"];
  const kinds = new Set();
  for (let i = 0; i < 4096; i++) {
    const vals = Array.from({ length: 6 }, (_, j) => 6 + ((i >> (2 * j)) & 3));
    const r = read(vals);
    assert.ok(prompt(r, 0).en.startsWith(numbers[r.shifts.length] + " line"));
    assert.ok(
      prompt(r, 0).zh.startsWith("六一两三四五六"[r.shifts.length] + "爻"),
    );
    for (let selected = 0; selected < 5; selected++) {
      const { title, steps } = derivation(r, selected);
      const question = prompt(r, selected);
      kinds.add(selected + question.zh.replace(/[\p{Script=Han}]/gu, "x"));
      // One line each beside the picture on the laptop.
      assert.ok(question.en.length <= 100, question.en);
      assert.ok(question.zh.length <= 42, question.zh);
      for (const text of [title, question, ...steps]) {
        assert.ok(!/[a-z]/i.test(text.zh), text.zh);
        // English sentences use English names and line numbers only.
        assert.ok(!/\p{Script=Han}/u.test(text.en), text.en);
        assert.ok(!/undefined|NaN/.test(text.en + text.zh));
        assert.ok(!/\bmov(e|es|ing|ed)\b/i.test(text.en), text.en);
        const { inEnglish, inChinese } = mentions(text, r);
        assert.deepEqual(inEnglish, inChinese, text.en + " / " + text.zh);
      }
    }
  }
  assert.ok(kinds.size > 9);
});

test("Changing lines keep their identity in every figure", () => {
  assert.deepEqual(places(0, [0, 5]), [0, 5]);
  assert.deepEqual(places(1, [2]), [2]);
  assert.deepEqual(places(3, [1, 4]), [1, 4]);
  assert.deepEqual(places(4, [0, 1]), [4, 5]);
  // The middle lines appear twice in the nuclear figure, the outer two not at all.
  assert.deepEqual(places(2, [0, 5]), []);
  assert.deepEqual(places(2, [2]), [1, 3]);
  assert.deepEqual(places(2, [1, 2, 3, 4]), [0, 1, 2, 3, 4, 5]);
  for (let i = 0; i < 4096; i++) {
    const vals = Array.from({ length: 6 }, (_, j) => 6 + ((i >> (2 * j)) & 3));
    const r = read(vals);
    const bit = (g, k) => (g.bits >> k) & 1;
    for (const k of r.shifts) {
      const [line] = places(4, [k]);
      assert.equal(bit(r.reversed, line), bit(r.first, k));
      for (const n of places(2, [k]))
        assert.equal(bit(r.inner, n), bit(r.first, k));
      assert.notEqual(bit(r.opposite, places(3, [k])[0]), bit(r.first, k));
    }
  }
});

test("Every English reading has its Chinese text, and none is left in English", () => {
  assert.equal(chinese.figures.length, 64);
  const seen = new Set();
  const check = (zh, en) => {
    assert.ok(typeof zh === "string" && zh.trim() === zh && zh.length > 1, en);
    assert.ok(!/[a-z]/i.test(zh), zh);
    assert.ok(!/[,;:?!]/.test(zh), zh);
    assert.equal(zh.endsWith("？"), en.trim().endsWith("?"), zh);
    seen.add(zh);
  };
  let count = 0;
  for (const [i, g] of book.entries()) {
    const zh = chinese.figures[i];
    const plate = plates[i];
    for (const [a, b] of [
      [zh.prose, plate.prose],
      [zh.meaning, plate.meaning],
      [zh.reading, g.reading],
      [zh.question, g.question],
    ])
      (check(a, b), count++);
    assert.deepEqual(Object.keys(zh.aspects).sort(), [...plate.aspects].sort());
    for (const a of plate.aspects)
      for (const key of ["title", "essay", "question", "turn"])
        (check(zh.aspects[a][key], readingFor(g, a)[key]), count++);
  }
  for (const [a, text] of Object.entries(principles))
    for (const key of ["title", "essay", "turn"])
      (check(chinese.principles[a][key], text[key]), count++);
  for (const [i, g] of book.entries()) {
    const { notes } = chinese.figures[i];
    assert.equal(notes.length, g.verses.length);
    for (const [k, note] of notes.entries()) {
      (check(note, g.notes[k]), count++);
      // A Yearning says what the line wants. The 白话 above it already explains the line.
      for (let j = 0; j + 8 <= note.length; j++)
        assert.ok(!wings[i].notes[k].includes(note.slice(j, j + 8)), note);
    }
  }
  assert.equal(count, 64 * 4 + 128 * 4 + 24 + 386);
  assert.equal(seen.size, count);
});

test("Every comparison sorts each principle into exactly one group", () => {
  for (const [selected, { groups }] of Object.entries(contrasts)) {
    assert.deepEqual(groups.map((g) => g.side).sort(), [
      "both",
      "first",
      "next",
    ]);
    assert.ok(Number(selected) > 0 && Number(selected) < 5);
  }
});
