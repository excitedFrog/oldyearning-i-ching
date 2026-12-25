import type { Pair } from "./prompts";

/** A label in both languages, Chinese first, on one line where it fits. */
export function Label({ zh, en }: Pair) {
  return (
    <>
      <span lang="zh-Hans">{zh}</span> <span lang="en">{en}</span>
    </>
  );
}

/** The 渴慕 label: the same type as its neighbours, with noisy edges like a moth's. */
export function Yearning() {
  return (
    <b style={{ filter: "url(#mothEdge)" }}>
      <Label zh="渴慕" en="Yearning" />
    </b>
  );
}
/** The filter behind that label. One copy per page is enough. */
export function MothEdge() {
  return (
    <svg className="mothEdge" width="0" height="0" aria-hidden="true">
      <filter id="mothEdge" x="-10%" y="-20%" width="120%" height="140%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.9"
          numOctaves="2"
          seed="3"
        />
        <feDisplacementMap
          in="SourceGraphic"
          scale="1.4"
          xChannelSelector="R"
          yChannelSelector="G"
          colorInterpolationFilters="sRGB"
        />
      </filter>
    </svg>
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
