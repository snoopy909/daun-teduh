import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: '#F8F7F3',
          50: '#FCFBF9',
          100: '#F8F7F3',
          200: '#EFECE3',
          300: '#E3DEC9',
        },
        forest: {
          DEFAULT: '#1B4332',
          50: '#EDF3F0',
          100: '#D4E4DC',
          500: '#2D6A4F',
          600: '#1B4332',
          700: '#143326',
          800: '#0E241B',
        },
        sage: {
          DEFAULT: '#52796F',
          light: '#D8E2DC',
          soft: '#EBF0ED',
          dark: '#3D5E56',
        },
        terracotta: {
          DEFAULT: '#C86D51',
          light: '#F4E3DC',
          hover: '#B55D42',
        },
        charcoal: {
          DEFAULT: '#1F2933',
          muted: '#52606D',
          subtle: '#7B8794',
        },
      },
      fontFamily: {
        serif: ['var(--font-playfair)', 'Georgia', 'serif'],
        sans: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        botanical: '0 10px 35px -12px rgba(27, 67, 50, 0.10)',
        'botanical-lg': '0 22px 50px -15px rgba(27, 67, 50, 0.16)',
        card: '0 4px 20px -4px rgba(31, 41, 51, 0.06)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
};

export default config;
