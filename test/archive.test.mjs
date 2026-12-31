import assert from "node:assert/strict";
import test from "node:test";
import { browserStore, reading } from "../src/yi/archive.ts";

const memory = () => {
  const data = new Map();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, String(v)),
  };
};
const cast = (n, extra = {}) => ({
  id: "00000000-0000-4000-8000-00000000000" + n,
  at: 1_798_000_000_000 + n * 60000,
  question: "Question " + n,
  throws: [7, 8, 9, 6, 7, 8].map((value) => ({ value })),
  ...extra,
});

test("Readings stay in the browser, newest first, without duplicates", async () => {
  const storage = memory();
  const store = browserStore(storage);
  assert.deepEqual(await store.list(), { through: 0, items: [] });
  await store.save(cast(1));
  await store.save(cast(3));
  await store.save(cast(2));
  await store.save(cast(3));
  const { through, items } = await browserStore(storage).list();
  assert.equal(through, 3);
  assert.deepEqual(
    items.map((i) => i.question),
    ["Question 3", "Question 2", "Question 1"],
  );
  assert.ok(items.every((i) => !("seq" in i)));
});

test("Deleting everything keeps a reading saved after the list was opened", async () => {
  const store = browserStore(memory());
  await store.save(cast(1));
  const { through } = await store.list();
  await store.save(cast(2));
  const left = await store.remove("all", through);
  assert.deepEqual(
    left.items.map((i) => i.question),
    ["Question 2"],
  );
  assert.deepEqual((await store.remove(cast(2).id, left.through)).items, []);
});

test("Export and import round trip, and skip damaged entries", async () => {
  const from = browserStore(memory());
  const coins = cast(4, {
    throws: Array.from({ length: 6 }, () => ({ value: 7, faces: [2, 2, 3] })),
  });
  await from.save(cast(1));
  await from.save(coins);
  const text = from.file.write();
  const to = browserStore(memory());
  await to.save(cast(1));
  assert.equal(to.file.read(text), 1);
  assert.deepEqual((await to.list()).items, (await from.list()).items);
  const broken = [
    cast(5, { throws: [] }),
    cast(5, { at: -1 }),
    cast(5, { question: "x".repeat(4001) }),
    cast(5, { id: "<img>" }),
    cast(5, { throws: Array(6).fill({ value: 7, faces: [3, 3, 3] }) }),
    null,
    "text",
  ];
  assert.ok(broken.every((entry) => reading(entry) === null));
  assert.equal(to.file.read(JSON.stringify({ readings: broken })), 0);
  assert.throws(() => to.file.read("[]"));
  assert.throws(() => to.file.read("not json"));
});

test("Unreadable storage is treated as empty", async () => {
  const storage = memory();
  storage.setItem("iching.readings", "{broken");
  const store = browserStore(storage);
  assert.deepEqual((await store.list()).items, []);
  await store.save(cast(1));
  assert.equal((await store.list()).items.length, 1);
});
