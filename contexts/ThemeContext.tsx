// Powered by OnSpace.AI
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { DarkColors, LightColors } from '@/constants/theme';

interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
  C: typeof DarkColors;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState(true);

  const toggleTheme = () => setIsDark(prev => !prev);
  const C = isDark ? DarkColors : LightColors;

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme, C }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
