import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { MantineProvider } from "@mantine/core";
import "@mantine/core/styles.css";
import "./styles.css";
import "./site.css";
import Oracle from "./Oracle";
import { Appearance, BrowserColor, schemeManager } from "./Appearance";
import { browserStore } from "./yi/archive";
import mark from "./mark.webp";

const store = browserStore(localStorage);
const sections = ["cast", "cards", "principles", "history"];
const chosen = () => Math.max(0, sections.indexOf(location.hash.slice(1)));

// A static page has no server routes, so the section lives in the hash.
function Site() {
  const [section, go] = useState(chosen);
  useEffect(() => {
    const update = () => go(chosen());
    addEventListener("hashchange", update);
    return () => removeEventListener("hashchange", update);
  }, []);
  return (
    <>
      <header>
        <div className="bar">
          <a className="brand" href="#cast">
            <img alt="" src={mark} />
            <span>
              <span lang="zh-Hans">渴慕</span> Yearning
            </span>
          </a>
          <Appearance compact />
        </div>
      </header>
      <main>
        <Oracle
          start={section}
          store={store}
          visit={(next) => {
            if (next !== chosen()) location.hash = sections[next];
          }}
        />
      </main>
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <MantineProvider
    colorSchemeManager={schemeManager}
    defaultColorScheme="light"
  >
    <BrowserColor />
    <Site />
  </MantineProvider>,
);
