import { createContext, useContext, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [darkMode, setDarkMode] = useState(() => {
    const stored = localStorage.getItem('theme');
    if (stored) return stored === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const toggleTheme = () => setDarkMode(prev => !prev);

  const ThemeToggle = ({ className = '' }) => (
    <motion.button
      onClick={toggleTheme}
      className={`relative w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-300 focus:outline-none bg-muted ${className}`}
      style={{
        boxShadow: darkMode
          ? '2px 2px 0px 0px rgba(30,30,30,1), inset 0 1px 0 rgba(255,255,255,0.1)'
          : '2px 2px 0px 0px rgba(120,113,108,0.4), inset 0 1px 0 rgba(255,255,255,0.8)'
      }}
      whileTap={{
        boxShadow: darkMode
          ? '1px 1px 0px 0px rgba(30,30,30,1), inset 0 1px 0 rgba(255,255,255,0.1)'
          : '1px 1px 0px 0px rgba(120,113,108,0.4), inset 0 1px 0 rgba(255,255,255,0.8)',
        y: 1,
        x: 1
      }}
      transition={{ type: 'spring', stiffness: 600, damping: 15 }}
      aria-label={`Switch to ${darkMode ? 'light' : 'dark'} mode`}
    >
      <motion.div
        key={darkMode ? 'moon' : 'sun'}
        initial={{ rotate: -90, opacity: 0, scale: 0 }}
        animate={{ rotate: 0, opacity: 1, scale: 1 }}
        exit={{ rotate: 90, opacity: 0, scale: 0 }}
        transition={{ duration: 0.2 }}
      >
        {darkMode ? (
          <Moon className="w-4 h-4 text-blue-400" />
        ) : (
          <Sun className="w-4 h-4 text-yellow-500" />
        )}
      </motion.div>
    </motion.button>
  );

  return (
    <ThemeContext.Provider value={{ darkMode, toggleTheme, ThemeToggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
