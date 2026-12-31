/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
    "./src/app/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', '"Space Grotesk"', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"IBM Plex Mono"', 'monospace'],
        serif: ['"Playfair Display"', 'var(--font-merriweather)', 'Georgia', 'serif'],
      },
      colors: {
        primary: 'var(--aac-primary, #F05A3C)',
        secondary: 'var(--aac-text-primary, #F2EFE9)',
        background: 'var(--aac-bg, #0E1211)',
        accent: 'var(--aac-teal, #2AD1A3)',
        clubBlue: 'var(--aac-teal, #2AD1A3)',
        clubBlueDark: 'var(--aac-surface, #1A2220)',
        clubBlueLight: 'var(--aac-teal, #2AD1A3)',
        goldText: 'var(--aac-primary, #F05A3C)',
        goldAccent: 'var(--aac-primary, #F05A3C)',
        goldMuted: 'var(--aac-copper-deep, #B8381E)',
        darkCarbon: 'var(--aac-bg, #0E1211)',
        darkSlate: 'var(--aac-surface, #1A2220)',
        crimsonRed: 'var(--aac-burgundy, #E06D94)',
        brightRed: 'var(--aac-primary-hover, #FF7357)',
      },
      borderWidth: {
        '6': '6px',
      },
      transitionProperty: {
        'height': 'height',
      },
      height: {
        '128': '32rem',
      },
      animation: {
        'marquee': 'marquee 25s linear infinite',
        'marquee-reverse': 'marquee-reverse 25s linear infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'float': 'float 4s ease-in-out infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'marquee-reverse': {
          '0%': { transform: 'translateX(-50%)' },
          '100%': { transform: 'translateX(0%)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.4', filter: 'drop-shadow(0 0 10px #D2FF00)' },
          '50%': { opacity: '1', filter: 'drop-shadow(0 0 25px #D2FF00)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        }
      }
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}