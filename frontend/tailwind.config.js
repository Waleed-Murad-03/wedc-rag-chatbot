/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#f3f4f6',
        ink: '#010521',
        muted: '#868a9c',
        brand: { DEFAULT: '#4f7a33', dark: '#2f4a1a', soft: '#e8f0e1' },
      },
      fontFamily: {
        mono: ['"Geist Mono"', 'ui-monospace', 'Menlo', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
};
