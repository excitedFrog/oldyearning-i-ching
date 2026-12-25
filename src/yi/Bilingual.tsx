import type { Pair } from "./prompts";

/** A label in both languages, Chinese first, on one line where it fits. */
export function Label({ zh, en }: Pair) {
  return (
    <>
      <span lang="zh-Hans">{zh}</span> <span lang="en">{en}</span>
    </>
  );
}

/** Two paragraphs with the same meaning, Chinese first. */
export function Both({ text, className }: { text: Pair; className?: string }) {
  return (
    <>
      <p className={className} lang="zh-Hans">
        {text.zh}
      </p>
      <p className={className} lang="en">
        {text.en}
      </p>
    </>
  );
}
