"use client";

import { useCallback, useEffect, useState } from "react";

const THEME_KEY = "theme";
const DARK = "dark";
const LIGHT = "light";

function getTheme(): "dark" | "light" {
  if (typeof document === "undefined") return DARK;
  return document.documentElement.classList.contains("dark") ? DARK : LIGHT;
}

export function useTheme() {
  const [theme, setThemeState] = useState<"dark" | "light">(DARK);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setThemeState(getTheme());
    setMounted(true);
  }, []);

  const setTheme = useCallback((value: "dark" | "light") => {
    const root = document.documentElement;
    // Match Tailwind docs: localStorage.theme drives the script on next load
    if (value === DARK) {
      localStorage.setItem(THEME_KEY, DARK);
      root.classList.add("dark");
    } else {
      localStorage.setItem(THEME_KEY, LIGHT);
      root.classList.remove("dark");
    }
    setThemeState(value);
  }, []);

  return { theme: mounted ? theme : DARK, setTheme };
}
