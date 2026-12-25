import { type Figure } from "./changes";

const rising = [0, 1, 2, 3, 4, 5];

/** ○ for an old yang line, × for an old yin. Drawn rather than typed, because the two
    characters come out in different sizes, and on some phones far too large. */
export function Mark({ yang }: { yang: boolean }) {
  return (
    <svg
      className="yiMark"
      data-mark={yang ? "yang" : "yin"}
      viewBox="0 0 12 12"
      aria-hidden="true"
    >
      {yang ? (
        <circle cx="6" cy="6" r="4.9" />
      ) : (
        <path d="M1.1 1.1 10.9 10.9M10.9 1.1 1.1 10.9" />
      )}
    </svg>
  );
}

/** Six lines, drawn top to bottom. Each changing line has its own band, and marks adds ○ or ×. */
export function Diagram({
  g,
  changes = [],
  marks = false,
}: {
  g: Figure;
  changes?: number[];
  marks?: boolean;
}) {
  const yang = (i: number) => !!((g.bits >> i) & 1);
  return (
    <span
      className="diagram"
      aria-label={
        "Lines from the bottom, " +
        rising
          .map(
            (i) =>
              (yang(i) ? "yang" : "yin") +
              (changes.includes(i) ? " changing" : ""),
          )
          .join(", ")
      }
      role="img"
    >
      {[...rising].reverse().map((i) => (
        <span key={i} className={changes.includes(i) ? "changing" : undefined}>
          <i className={yang(i) ? "yang" : "yin"} />
          {marks && changes.includes(i) && <Mark yang={yang(i)} />}
        </span>
      ))}
    </span>
  );
}
