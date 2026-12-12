import type { Config } from 'tailwindcss'

/**
 * Design tokens — see DESIGN-NOTES.md for rationale.
 * Colours are exposed both as CSS variables (app/assets/css/main.css)
 * and as Tailwind colours so they can be used with opacity modifiers.
 */
export default <Partial<Config>>{
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#12100E',
          900: '#0D0B0A',
          800: '#1A1714',
          700: '#231F1B',
          600: '#2E2924'
        },
        ivory: {
          DEFAULT: '#EDE6DB',
          muted: '#A39A8E',
          subtle: '#6F675D'
        },
        brass: {
          DEFAULT: '#C6A47A',
          light: '#DCC3A1',
          deep: '#9C7C55'
        },
        clay: {
          DEFAULT: '#B4654A'
        }
      },
      fontFamily: {
        // Stacks live in fonts.css so the raw font-family rules share them.
        // Noto faces sit first; their unicode-range skips Latin and Cyrillic.
        display: 'var(--font-display)',
        sans: 'var(--font-sans)'
      },
      fontSize: {
        // Fluid type scale (ratio ≈ 1.25 on mobile → ≈ 1.414 on desktop)
        'eyebrow': ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.32em' }],
        'caption': ['0.8125rem', { lineHeight: '1.25rem' }],
        'body': ['1rem', { lineHeight: '1.7' }],
        'lead': ['clamp(1.0625rem, 0.95rem + 0.45vw, 1.3125rem)', { lineHeight: '1.65' }],
        'h4': ['clamp(1.375rem, 1.2rem + 0.6vw, 1.75rem)', { lineHeight: '1.2' }],
        'h3': ['clamp(1.75rem, 1.4rem + 1.2vw, 2.5rem)', { lineHeight: '1.1' }],
        'h2': ['clamp(2.25rem, 1.6rem + 2.6vw, 4rem)', { lineHeight: '1.02', letterSpacing: '-0.01em' }],
        'h1': ['clamp(2.75rem, 1.8rem + 4.2vw, 6rem)', { lineHeight: '0.98', letterSpacing: '-0.015em' }],
        'display': ['clamp(3.25rem, 1.9rem + 6.4vw, 8.5rem)', { lineHeight: '0.92', letterSpacing: '-0.02em' }]
      },
      spacing: {
        'section': 'clamp(5rem, 3rem + 8vw, 10rem)',
        'gutter': 'clamp(1.25rem, 0.5rem + 3vw, 2.5rem)'
      },
      maxWidth: {
        'shell': '88rem'
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'in-out-soft': 'cubic-bezier(0.65, 0, 0.35, 1)'
      },
      transitionDuration: {
        '900': '900ms',
        '1200': '1200ms'
      }
    }
  }
}
