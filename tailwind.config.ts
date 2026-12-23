import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class', '[data-theme="dark"]'],
  content: [
    './src/renderer/index.html',
    './src/renderer/src/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Nunito"', '"Noto Sans Myanmar"', '"Pyidaungsu"', '"Myanmar Text"', 'sans-serif'],
        myanmar: ['"Noto Sans Myanmar"', '"Pyidaungsu"', '"Myanmar Text"', 'sans-serif']
      },
      colors: {
        canvas: 'var(--bg-canvas-solid)',
        surface: 'var(--surface-glass)',
        'surface-strong': 'var(--surface-strong)',
        border: 'var(--surface-border)',
        ink: 'var(--text-primary)',
        muted: 'var(--text-muted)',
        lotus: 'var(--accent-lotus)',
        'lotus-soft': 'var(--accent-lotus-soft)',
        sage: 'var(--accent-sage)',
        'sage-soft': 'var(--accent-sage-soft)',
        rose: 'var(--accent-error)',
        'rose-soft': 'var(--accent-error-soft)',
        gold: 'var(--accent-gold)',
        'gold-soft': 'var(--accent-gold-soft)'
      },
      boxShadow: {
        glass: 'var(--shadow-glass)',
        glow: 'var(--shadow-glow)',
        key: 'var(--shadow-key)'
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.75rem'
      }
    }
  },
  plugins: []
};

export default config;
