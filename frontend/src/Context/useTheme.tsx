import React, { createContext, useContext, useEffect, useState } from "react";

// Tema aplicației: "light" sau "dark".
// - Se salvează în localStorage ("theme"), deci rămâne aleasă după refresh.
// - Prima dată se ia din setarea sistemului (prefers-color-scheme).
// - Se aplică prin clasa `dark` pe <html>; culorile vin din variabilele CSS din index.css.
// Un script mic din index.html pune clasa ÎNAINTE să pornească React, ca să nu
// clipească pagina albă când tema e întunecată.

type Theme = "light" | "dark";

type ThemeContextType = {
  theme: Theme;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType>({ theme: "light", toggleTheme: () => {} });

const getInitialTheme = (): Theme => {
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") return saved;
  } catch {}
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      localStorage.setItem("theme", theme);
    } catch {}
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);
