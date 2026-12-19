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
          900: '#0E0C0B',
          800: '#1A1816',
          700: '#211F1C',
          600: '#2A2724'
        },
        ivory: {
          DEFAULT: '#F6F3EF',
          muted: '#A9A29A',
          subtle: '#6F6962'
        },
        accent: {
          DEFAULT: '#B91C1C',
          hover: '#DC2626',
          light: '#F87171'
        },
        brass: {
          DEFAULT: '#B91C1C',
          light: '#DC2626',
          deep: '#991B1B'
        },
        clay: {
          DEFAULT: '#B91C1C'
        }
      },
      fontFamily: {
        display: 'var(--font-display)',
        sans: 'var(--font-sans)'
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
        display: ['3.5rem', { lineHeight: '3.75rem' }]
      },
      spacing: {
        section: 'clamp(4.5rem, 3rem + 6vw, 7.5rem)',
        gutter: 'clamp(1.25rem, 0.6rem + 2.4vw, 3.5rem)'
      },
      maxWidth: {
        shell: '83rem'
      },
      borderRadius: {
        btn: '0.5rem'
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
