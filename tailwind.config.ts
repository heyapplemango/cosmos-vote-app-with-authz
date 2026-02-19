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
        background: '#1D1D1D',
        gray: {
          100: '#D9D9D9',
          400: '#555555',
          600: '#474747',
          800: '#373737',
          900: '#2A2A2A',
        },
        purple: {
          DEFAULT: '#6459E3',
          lite: '#AFA8FF',
          accent: '#6B46C1',
        },
        lime: '#D2FF89',
        'slate-dark': '#2D3748',
        'slate-light': '#E2E8F0',
        'vote-yes': '#07C7EE',
        'vote-no': '#F56565',
        'vote-veto': '#ED8936',
        'vote-abstain': '#A0AEC0',
        'vote-not': '#718096',
      },
    },
  },
  plugins: [],
};

export default config;
