import { type Figure } from "./changes";

const rising = [0, 1, 2, 3, 4, 5];

/** Six lines, drawn top to bottom. Changing lines are banded, and marks adds ○ or ×. */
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
          {marks && changes.includes(i) && <b>{yang(i) ? "○" : "×"}</b>}
        </span>
      ))}
    </span>
  );
}
