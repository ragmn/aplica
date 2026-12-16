import type { Config } from 'tailwindcss'
import typography from '@tailwindcss/typography'

/** A colour backed by an RGB-triplet CSS variable, so opacity modifiers work. */
const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`

/** Brand red, built around the logo red (#EE1C25). */
const red = {
  50:  '#fff1f2',
  100: '#ffe1e2',
  200: '#ffc7c9',
  300: '#ffa0a4',
  400: '#ff6b71',
  500: '#f83b43',
  600: '#e11d2a',
  700: '#bd1420',
  800: '#9c141e',
  900: '#81161f',
  950: '#46060b',
}

const config: Config = {
  darkMode: ['class'],
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './content/**/*.{md,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Base
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        // Theme-aware surfaces (light on campaign pages, dark under .theme-dark)
        surface: {
          DEFAULT: v('surface'),
          bg:      v('surface'),
          alt:     v('surface-alt'),
          raised:  v('surface-raised'),
          container: {
            lowest:  v('surface-alt'),
            low:     v('surface-alt'),
            DEFAULT: v('surface'),
            high:    v('tint'),
            highest: v('tint-strong'),
          },
        },
        /** Black in light mode, white in dark mode — for hairlines and overlays. */
        ink: v('ink'),
        /** Fixed near-black scale that never inverts (header, hero, dark bands). */
        night: {
          600: '#26262b',
          700: '#1c1c20',
          800: '#151518',
          850: '#101013',
          900: '#0b0b0d',
          950: '#070708',
        },
        // CTA red (logo red family) — primary actions
        cta: {
          DEFAULT: '#E11D2A',
          light:   v('tint'),
          mid:     v('tint-strong'),
          dark:    '#BD1420',
        },
        // Brand red scale (fixed)
        brand: red,
        // Neutral slate: variable-driven so it inverts under .theme-dark
        slate: {
          50:  v('slate-50'),
          100: v('slate-100'),
          200: v('slate-200'),
          300: v('slate-300'),
          400: v('slate-400'),
          500: v('slate-500'),
          600: v('slate-600'),
          700: v('slate-700'),
          800: v('slate-800'),
          900: v('slate-900'),
          950: v('slate-950'),
        },
        // Semantic
        card: 'var(--card)',
        'card-foreground': 'var(--card-foreground)',
        border: 'var(--border)',
        input: 'var(--input)',
        ring: 'var(--ring)',
        muted: {
          DEFAULT: 'var(--muted)',
          foreground: 'var(--muted-foreground)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          foreground: 'var(--accent-foreground)',
        },
        destructive: {
          DEFAULT: 'var(--destructive)',
          foreground: 'var(--destructive-foreground)',
        },
        primary: {
          DEFAULT: 'var(--primary)',
          foreground: 'var(--primary-foreground)',
        },
        secondary: {
          DEFAULT: 'var(--secondary)',
          foreground: 'var(--secondary-foreground)',
        },
        popover: {
          DEFAULT: 'var(--popover)',
          foreground: 'var(--popover-foreground)',
        },
      },
      fontFamily: {
        sans:    ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
        display: ['var(--font-jakarta)', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono:    ['var(--font-mono)', 'monospace'],
      },
      fontSize: {
        'display-2xl': ['4.5rem',  { lineHeight: '1.05', letterSpacing: '-0.04em' }],
        'display-xl':  ['3.75rem', { lineHeight: '1.05', letterSpacing: '-0.03em' }],
        'display-lg':  ['3rem',    { lineHeight: '1.1',  letterSpacing: '-0.025em' }],
        'display-md':  ['2.25rem', { lineHeight: '1.15', letterSpacing: '-0.02em' }],
        'display-sm':  ['1.875rem',{ lineHeight: '1.2',  letterSpacing: '-0.015em' }],
      },
      borderRadius: {
        sm:   'calc(var(--radius) - 4px)',
        md:   'calc(var(--radius) - 2px)',
        lg:   'var(--radius)',
        xl:   '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
        island: '3rem',
        full: '9999px',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        marquee: {
          from: { transform: 'translateX(0)' },
          to:   { transform: 'translateX(-50%)' },
        },
        'spin-slow': {
          from: { transform: 'rotate(0deg)' },
          to:   { transform: 'rotate(360deg)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '1', boxShadow: '0 0 0 0 rgba(225,29,42,0)' },
          '50%':       { opacity: '0.8', boxShadow: '0 0 32px 4px rgba(225,29,42,0.2)' },
        },
        shimmer: {
          from: { backgroundPosition: '0 0' },
          to:   { backgroundPosition: '-200% 0' },
        },
        'bounce-y': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':       { transform: 'translateY(-8px)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':       { transform: 'translateY(-12px)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%':       { transform: 'translateY(-8px) rotate(2deg)' },
        },
      },
      animation: {
        'fade-up':    'fade-up 0.6s ease-out both',
        'fade-in':    'fade-in 0.4s ease-out both',
        marquee:      'marquee 40s linear infinite',
        'spin-slow':  'spin-slow 40s linear infinite',
        'pulse-glow': 'pulse-glow 2.5s ease-in-out infinite',
        shimmer:      'shimmer 2s linear infinite',
        'bounce-y':   'bounce-y 1.5s ease-in-out infinite',
        float:        'float 4s ease-in-out infinite',
        'float-slow': 'float-slow 6s ease-in-out infinite',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':  'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        // Hero gradient (light blue tint)
        'hero-light': 'var(--hero-bg)',
        // Soft blue radial for section accents
        'hero-glow':
          'radial-gradient(ellipse 60% 40% at 70% 50%, rgba(225,29,42,0.08), transparent)',
        'card-glow':
          'radial-gradient(ellipse 200% 100% at 50% 100%, rgba(225,29,42,0.05), transparent)',
        shimmer:
          'linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)',
        'cta-gradient':
          'linear-gradient(135deg, #ff4d55 0%, #E11D2A 55%, #B3121C 100%)',
        'section-gradient':
          'linear-gradient(180deg, rgb(var(--surface)) 0%, rgb(var(--surface-alt)) 100%)',
      },
      backdropBlur: {
        xs: '2px',
      },
      transitionTimingFunction: {
        spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
      boxShadow: {
        // Light card shadow
        card:       '0 1px 3px rgba(0,0,0,0.05), 0 8px 24px rgba(0,0,0,0.07)',
        'card-hover':'0 4px 12px rgba(0,0,0,0.08), 0 16px 40px rgba(0,0,0,0.10)',
        // Ambient
        ambient:    '0 0 60px 0 rgba(0,0,0,0.04)',
        // CTA glow
        cta:        '0 4px 20px rgba(225,29,42,0.28)',
        'cta-hover':'0 8px 32px rgba(225,29,42,0.42)',
        // Inner border (no 1px rule — use box-shadow)
        'inner-border': 'inset 0 0 0 1px rgb(var(--ink) / 0.08)',
        'inner-border-blue': 'inset 0 0 0 1.5px rgba(225,29,42,0.20)',
      },
    },
  },
  plugins: [typography],
}

export default config
