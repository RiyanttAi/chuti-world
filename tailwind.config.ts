import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FFFDF7',
        navy: '#1D3557',
        sky: '#3A86FF',
        coral: '#FF5A5F',
        sun: '#FFD166',
        line: '#EAE6DF',
      },
      fontFamily: {
        sans: ['var(--font-nunito)', 'system-ui', 'sans-serif'],
        display: ['var(--font-poppins)', 'system-ui', 'sans-serif'],
      },
      boxShadow: { soft: '0 6px 24px -10px rgba(29,53,87,.22)' },
    },
  },
  plugins: [],
};
export default config;
