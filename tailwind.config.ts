import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        arcade: {
          purple: '#9D4EDD',
          pink: '#FF006E',
          cyan: '#00F5FF',
          green: '#00FF41',
          yellow: '#FFD60A',
          dark: '#0A0E27',
          darker: '#050714',
        }
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'cursive'],
        mono: ['monospace'],
      },
      boxShadow: {
        'pixel': '4px 4px 0px 0px rgba(0, 0, 0, 0.8)',
        'pixel-lg': '8px 8px 0px 0px rgba(0, 0, 0, 0.8)',
        'glow': '0 0 10px rgba(157, 78, 221, 0.5)',
        'glow-lg': '0 0 20px rgba(157, 78, 221, 0.8)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 2s infinite',
        'level-up': 'levelup 0.6s ease-out',
        'fade-out': 'fadeout 2s ease-out forwards',
      },
      keyframes: {
        levelup: {
          '0%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.3)', opacity: '0.8' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        fadeout: {
          '0%': { opacity: '1' },
          '100%': { opacity: '0.2' },
        },
      },
    },
  },
  plugins: [],
}

export default config
