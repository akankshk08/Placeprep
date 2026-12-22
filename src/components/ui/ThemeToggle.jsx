import React, { useState } from 'react';
import { flushSync } from 'react-dom';
import { Moon, Sun } from 'lucide-react';

// The saved theme is applied before first paint by the inline script in index.html.
const THEME_KEY = 'pp_theme';

const applyTheme = (theme) => {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem(THEME_KEY, theme); } catch { /* storage blocked: applies to this visit only */ }
};

export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'));
  const next = theme === 'dark' ? 'light' : 'dark';
  const label = `Switch to ${next} mode`;

  const toggle = () => {
    const root = document.documentElement;
    const swap = () => {
      // Element-level transitions are paused so everything changes together
      root.classList.add('theme-switching');
      applyTheme(next);
      flushSync(() => setTheme(next));
      void root.offsetWidth;
      root.classList.remove('theme-switching');
    };

    // 200ms cross-fade where supported (see ::view-transition in index.css)
    if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // A quick second click skips the running fade, which rejects `ready`; that is expected
      document.startViewTransition(swap).ready.catch(() => {});
    } else {
      swap();
    }
  };

  return (
    <button type="button" className="btn btn-ghost header-icon-btn" onClick={toggle} title={label} aria-label={label}>
      {theme === 'dark' ? <Sun size={18} strokeWidth={1.8} /> : <Moon size={18} strokeWidth={1.8} />}
    </button>
  );
}
