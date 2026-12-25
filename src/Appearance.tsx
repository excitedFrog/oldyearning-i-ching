import { useEffect } from "react";
import {
  localStorageColorSchemeManager,
  useMantineColorScheme,
} from "@mantine/core";
import { Moon, Sun } from "lucide-react";

export const schemeManager = localStorageColorSchemeManager({
  key: "oldyearning.color-scheme",
});

export function BrowserColor() {
  const { colorScheme } = useMantineColorScheme();
  useEffect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", colorScheme === "dark" ? "#131d1c" : "#f4f3ed");
  }, [colorScheme]);
  return null;
}

export function Appearance({ compact = false }: { compact?: boolean }) {
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  if (compact) {
    const dark = colorScheme === "dark";
    const label = dark ? "Use light theme" : "Use dark theme";
    return (
      <button
        className="switchTheme"
        aria-label={label}
        title={label}
        onClick={() => setColorScheme(dark ? "light" : "dark")}
      >
        {dark ? <Sun size={18} /> : <Moon size={18} />}
      </button>
    );
  }
  return (
    <div className="tabs appearance" role="group" aria-label="Theme">
      {(["light", "dark"] as const).map((mode) => {
        const Icon = mode === "light" ? Sun : Moon;
        return (
          <button
            type="button"
            key={mode}
            className={colorScheme === mode ? "chosen" : ""}
            aria-pressed={colorScheme === mode}
            onClick={() => setColorScheme(mode)}
          >
            <Icon size={18} aria-hidden />
            {mode === "light" ? "Light" : "Dark"}
          </button>
        );
      })}
    </div>
  );
}
