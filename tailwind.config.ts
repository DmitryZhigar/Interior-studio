import type { Config } from 'tailwindcss'

/**
 * FIRANKA design tokens. CSS variables live in app/assets/css/main.css.
 * `brass` is kept as an alias of the crimson accent so admin screens that
 * still use those class names continue to compile and stay usable.
 */
export default <Partial<Config>>{
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#141210',
          900: '#0D0B0A',
          800: '#1B1917',
          700: '#211F1C',
          600: '#2A2724'
        },
        ivory: {
          DEFAULT: '#F6F3EF',
          muted: '#A9A29A',
          secondary: '#BDB7AF',
          subtle: '#787878',
          dim: '#6F6962'
        },
        accent: {
          DEFAULT: '#B91C1C',
          hover: '#D32929',
          light: '#E78277',
          brand: '#A30003'
        },
        brass: {
          DEFAULT: '#B91C1C',
          light: '#DC2626',
          deep: '#991B1B'
        },
        clay: {
          DEFAULT: '#E78277'
        }
      },
      fontFamily: {
        display: 'var(--font-display)',
        sans: 'var(--font-sans)',
        jost: 'var(--font-jost)'
      },
      fontSize: {
        eyebrow: ['0.6875rem', { lineHeight: '1rem', letterSpacing: '0.16em' }],
        caption: ['0.8125rem', { lineHeight: '1.25rem' }],
        body: ['1rem', { lineHeight: '1.5625' }],
        lead: ['1rem', { lineHeight: '1.5625' }],
        h4: ['1.25rem', { lineHeight: '1.4' }],
        h3: ['1.625rem', { lineHeight: '2.125rem' }],
        h2: ['2.25rem', { lineHeight: '2.6875rem' }],
        h1: ['3.5rem', { lineHeight: '3.75rem' }],
        display: ['4.5rem', { lineHeight: '1.08' }]
      },
      spacing: {
        section: 'clamp(4.5rem, 3rem + 6vw, 6.75rem)',
        gutter: 'clamp(1.25rem, 0.6rem + 2.4vw, 4.5rem)'
      },
      maxWidth: {
        shell: '81rem',
        wide: '83rem'
      },
      borderRadius: {
        btn: '6px',
        card: '8px'
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'in-out-soft': 'cubic-bezier(0.65, 0, 0.35, 1)'
      },
      transitionDuration: {
        900: '900ms',
        1200: '1200ms'
      }
    }
  }
}
