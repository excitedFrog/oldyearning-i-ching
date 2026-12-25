import { useEffect, useRef, useState } from "react";
import { Modal } from "@mantine/core";
import {
  ArrowRight,
  Download,
  History as Clock,
  Trash2,
  Upload,
} from "lucide-react";
import { clockOptions, zoneAt } from "../clock";
import type { Archive, SavedCast, Store } from "./archive";
import { Plate } from "./Cards";
import { Diagram } from "./Diagram";
import { Both, Label } from "./Bilingual";
import { read } from "./changes";
import type { Pair } from "./prompts";

export const castDate = (at: number) =>
  // 2026-12-24 22:12 reads the same in both languages.
  new Date(at)
    .toLocaleString("sv-SE", {
      timeZone: zoneAt(at),
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      ...clockOptions,
    })
    .replace(",", "");

function Entry({
  item,
  open,
  remove,
}: {
  item: SavedCast;
  open: () => void;
  remove: () => void;
}) {
  const { first, after, shifts, changeLabel } = read(
    item.throws.map((t) => t.value),
  );
  return (
    <div className="pastCast">
      <button className="pastOpen" onClick={open}>
        <span className="pastArt" aria-hidden>
          <Plate g={first} />
        </span>
        <span className="pastTitle">
          <small>{castDate(item.at)}</small>
          {item.question && <strong>{item.question}</strong>}
          <span className={item.question ? undefined : "castNames"}>
            {first.number} <Label zh={first.name} en={first.title} />
            {shifts.length > 0 && (
              <>
                {" → "}
                {after.number} <Label zh={after.name} en={after.title} />
              </>
            )}
          </span>
        </span>
        <span className="pastLines">
          <span className="pastFigures">
            <Diagram g={first} changes={shifts} marks />
            {shifts.length > 0 && (
              <>
                <ArrowRight size={15} aria-hidden />
                <Diagram g={after} changes={shifts} />
              </>
            )}
          </span>
          <small lang="zh-Hans">{changeLabel}</small>
        </span>
        <ArrowRight size={18} />
      </button>
      <button className="pastDelete" onClick={remove}>
        <Trash2 size={16} />
        <Label zh="删除" en="Delete" />
      </button>
    </div>
  );
}

/* A visitor's readings exist only in their browser, so they can take a copy along. */
function Copies({
  file,
  added,
}: {
  file: NonNullable<Store["file"]>;
  added: () => void;
}) {
  const picker = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState<Pair | null>(null);
  function save() {
    const url = URL.createObjectURL(
      new Blob([file.write()], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "yijing-readings.json";
    link.click();
    URL.revokeObjectURL(url);
  }
  async function load(chosen?: File) {
    if (!chosen) return;
    try {
      const count = file.read(await chosen.text());
      setNote({
        zh: count ? `已加入 ${count} 卦。` : "没有新的卦可加入。",
        en: count
          ? `${count} ${count === 1 ? "reading" : "readings"} added.`
          : "Nothing new to add.",
      });
      added();
    } catch {
      setNote({
        zh: "读不出这个文件。",
        en: "That file could not be read.",
      });
    }
  }
  return (
    <div className="pastCopies">
      <button className="textBtn" onClick={save}>
        <Download size={16} aria-hidden />
        <Label zh="导出" en="Export" />
      </button>
      <button className="textBtn" onClick={() => picker.current?.click()}>
        <Upload size={16} aria-hidden />
        <Label zh="导入" en="Import" />
      </button>
      <input
        ref={picker}
        type="file"
        accept="application/json,.json"
        aria-label="导入 Import file"
        hidden
        onChange={(e) => {
          void load(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <small role="status">{note && <Label {...note} />}</small>
    </div>
  );
}

export function History({
  store,
  open,
  deleted,
}: {
  store: Store;
  open: (item: SavedCast) => void;
  deleted: (ids: string[]) => void;
}) {
  const [archive, setArchive] = useState<Archive | null>(null);
  const [confirm, setConfirm] = useState<SavedCast | "all" | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [reload, retry] = useState(0);
  useEffect(() => {
    let active = true;
    setError("");
    store
      .list()
      .then((data) => {
        if (active) setArchive(data);
      })
      .catch(() => {
        if (active)
          setError("没能读出旧卦。 Couldn’t load the saved readings.");
      });
    return () => {
      active = false;
    };
  }, [store, reload]);
  async function remove() {
    if (!confirm || !archive || pending) return;
    setPending(true);
    setError("");
    try {
      const updated = await store.remove(
        confirm === "all" ? "all" : confirm.id,
        archive.through,
      );
      setArchive(updated);
      deleted(
        confirm === "all" ? archive.items.map((item) => item.id) : [confirm.id],
      );
      setConfirm(null);
    } catch {
      setError(
        "未能确认是否删除，请重新打开旧卦查看。 Couldn’t confirm deletion. Reopen History to check.",
      );
    } finally {
      setPending(false);
    }
  }
  const count = archive?.items.length ?? 0;
  return (
    <section className="panel castHistory">
      <div className="yiHint">
        <Both
          text={{
            zh: "点开旧卦，先重读当时的问题，再对照本卦与变卦，看看事态从哪一爻开始转折。",
            en: "Open a past cast. Reread the question first, then set the original beside the changed figure and see at which line things began to turn.",
          }}
        />
      </div>
      <div className="pastHead">
        <h2>
          <Clock size={22} />
          <Label zh="旧卦" en="Reading history" />
        </h2>
        {count > 0 && (
          <small>
            <Label
              zh={"共 " + count + " 卦"}
              en={
                count + (count === 1 ? " reading" : " readings, newest first")
              }
            />
          </small>
        )}
        {count > 0 && (
          <button className="pastDelete" onClick={() => setConfirm("all")}>
            <Trash2 size={17} />
            <Label zh="全部删除" en="Delete all" />
          </button>
        )}
      </div>
      {store.file && (
        <Copies file={store.file} added={() => retry((n) => n + 1)} />
      )}
      {archive ? (
        count ? (
          <div className="pastEntries">
            {archive.items.map((item) => (
              <Entry
                key={item.id}
                item={item}
                open={() => open(item)}
                remove={() => setConfirm(item)}
              />
            ))}
          </div>
        ) : (
          <div className="pastBlank">
            <h3>
              <Label zh="尚无旧卦" en="No saved readings" />
            </h3>
            <Both
              text={{
                zh: "掷完六爻，第一卦就会存在这里。",
                en: "Complete all six lines to save your first reading here.",
              }}
            />
          </div>
        )
      ) : error ? (
        <div className="notice alert" role="alert">
          {error}
          <button className="textBtn" onClick={() => retry((n) => n + 1)}>
            <Label zh="重试" en="Retry" />
          </button>
        </div>
      ) : (
        <p>
          <Label zh="正在取出旧卦…" en="Opening readings…" />
        </p>
      )}
      <Modal
        opened={!!confirm}
        title={
          confirm === "all" ? (
            <Label zh="删除全部旧卦？" en="Delete all readings?" />
          ) : (
            <Label zh="删除这一卦？" en="Delete this reading?" />
          )
        }
        onClose={() => {
          if (!pending) {
            setConfirm(null);
            setError("");
          }
        }}
        centered
        size="sm"
        transitionProps={{ duration: 0 }}
        closeButtonProps={{ "aria-label": "关闭 Close" }}
      >
        <div className="stack">
          {confirm && confirm !== "all" && (
            <p className="pastQuestion">
              {confirm.question || castDate(confirm.at)}
            </p>
          )}
          {confirm && (
            <Both
              text={
                confirm === "all"
                  ? {
                      zh: `将永久删除全部 ${count} 卦及所问之事。`,
                      en:
                        count === 1
                          ? "This permanently deletes the saved reading and its question."
                          : `This permanently deletes all ${count} saved readings and their questions.`,
                    }
                  : {
                      zh: "所问之事与六次所掷将永久删除。",
                      en: "The question and all six throws will be permanently deleted.",
                    }
              }
            />
          )}
          {error && (
            <p className="notice alert" role="alert">
              {error}
            </p>
          )}
          <div className="actions">
            <button
              data-autofocus
              disabled={pending}
              onClick={() => {
                setConfirm(null);
                setError("");
              }}
            >
              <Label zh="取消" en="Cancel" />
            </button>
            <button className="warn" disabled={pending} onClick={remove}>
              {confirm === "all" ? (
                <Label zh="删除全部" en="Delete all readings" />
              ) : (
                <Label zh="删除此卦" en="Delete reading" />
              )}
            </button>
          </div>
        </div>
      </Modal>
    </section>
  );
}
