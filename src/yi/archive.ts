import type { Line, Throw } from "./changes";

/* Where finished readings are kept. The dashboard passes its own store. The public
   edition uses the browser one, so a question never leaves the visitor's device. */
export type SavedCast = {
  id: string;
  at: number;
  question: string;
  throws: Throw[];
};
export type Archive = { through: number; items: SavedCast[] };
export type Store = {
  // Completes 存在… and "saved …".
  place: { zh: string; en: string };
  list: () => Promise<Archive>;
  save: (item: SavedCast) => Promise<void>;
  // through protects readings saved elsewhere after the list was opened.
  remove: (id: string, through: number) => Promise<Archive>;
  file?: { write: () => string; read: (text: string) => number };
};

const KEY = "iching.readings";
type Kept = SavedCast & { seq: number };

const isLine = (value: unknown): value is Line =>
  value === 6 || value === 7 || value === 8 || value === 9;

/** Accept only a complete reading, so a damaged or edited file cannot break History. */
export function reading(value: unknown): SavedCast | null {
  if (typeof value !== "object" || value === null) return null;
  const { id, at, question, throws } = value as Record<string, unknown>;
  if (typeof id !== "string" || !/^[0-9a-f-]{8,40}$/i.test(id)) return null;
  if (!Number.isSafeInteger(at) || (at as number) < 0 || (at as number) > 4e12)
    return null;
  if (typeof question !== "string" || question.length > 4000) return null;
  if (!Array.isArray(throws) || throws.length !== 6) return null;
  const rows: Throw[] = [];
  for (const entry of throws) {
    const { value: line, faces } = (entry ?? {}) as Record<string, unknown>;
    if (!isLine(line)) return null;
    const coins =
      Array.isArray(faces) &&
      faces.length === 3 &&
      faces.every((f) => f === 2 || f === 3) &&
      faces.reduce((a, b) => a + b, 0) === line;
    if (faces !== undefined && !coins) return null;
    rows.push(
      coins ? { value: line, faces: faces as number[] } : { value: line },
    );
  }
  return { id, at: at as number, question, throws: rows };
}

export function browserStore(storage: Storage): Store {
  function load(): Kept[] {
    try {
      const saved: unknown = JSON.parse(storage.getItem(KEY) ?? "[]");
      return Array.isArray(saved)
        ? saved.flatMap((entry) => {
            const item = reading(entry);
            const seq = Number((entry as Kept | null)?.seq);
            return item && seq > 0 ? [{ ...item, seq }] : [];
          })
        : [];
    } catch {
      return [];
    }
  }
  const keep = (rows: Kept[]) => storage.setItem(KEY, JSON.stringify(rows));
  const last = (rows: Kept[]) => Math.max(0, ...rows.map((row) => row.seq));
  const archive = (rows: Kept[]): Archive => ({
    through: last(rows),
    items: [...rows]
      .sort((a, b) => b.at - a.at || b.seq - a.seq)
      .map(({ seq: _, ...item }) => item),
  });
  function add(items: SavedCast[]) {
    const rows = load();
    const known = new Set(rows.map((row) => row.id));
    let seq = last(rows);
    const fresh = items.filter(
      (item) => !known.has(item.id) && known.add(item.id),
    );
    if (fresh.length)
      keep([...rows, ...fresh.map((item) => ({ ...item, seq: ++seq }))]);
    return fresh.length;
  }
  return {
    place: { zh: "这个浏览器里", en: "in this browser" },
    list: async () => archive(load()),
    save: async (item) => void add([item]),
    remove: async (id, through) => {
      const rows = load().filter((row) =>
        id === "all" ? row.seq > through : row.id !== id,
      );
      keep(rows);
      return archive(rows);
    },
    file: {
      write: () =>
        JSON.stringify({ readings: archive(load()).items }, null, 1) + "\n",
      read: (text) => {
        const data = JSON.parse(text) as { readings?: unknown };
        if (!Array.isArray(data?.readings)) throw Error("No readings in file");
        return add(data.readings.flatMap((entry) => reading(entry) ?? []));
      },
    },
  };
}
