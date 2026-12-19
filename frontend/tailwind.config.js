/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#050507',
        surface: '#0B0B0E',
        panel: '#111115',
        elevated: '#18181D',
        border: '#222229',
        'border-strong': '#34343E',
        fg: '#FAFAFA',
        'fg-hover': '#E4E4E7',
        muted: '#B4B4BE',
        subtle: '#9494A0',
        emerald: '#10B981',
        'emerald-bg': '#052E16',
        amber: '#F59E0B',
        danger: '#EF4444',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
