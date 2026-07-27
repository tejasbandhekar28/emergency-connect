import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

/** Handles light / dark mode with localStorage persistence. */
export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(
    () => localStorage.getItem('ec-theme') === 'dark'
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('ec-theme', dark ? 'dark' : 'light');
  }, [dark]);

  return (
    <ThemeContext.Provider value={{ dark, toggle: () => setDark((d) => !d) }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
