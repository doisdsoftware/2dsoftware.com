module.exports = {
  content: [
    './index.html',
    './index.tsx',
    './App.tsx',
    './components/**/*.{ts,tsx}',
    './constants.tsx',
    './constants/**/*.{ts,tsx}',
    './utils/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0F172A',
          soft: '#1E293B',
          muted: '#475569',
        },
        mist: {
          DEFAULT: '#F8FAFC',
          deep: '#EEF2F7',
        },
        paper: '#FFFFFF',
        line: '#E2E8F0',
        brand: {
          DEFAULT: '#2563EB',
          deep: '#1D4ED8',
          soft: '#3B82F6',
          faint: '#DBEAFE',
        },
        sky: {
          DEFAULT: '#0EA5E9',
          faint: '#E0F2FE',
        },
        emerald: {
          DEFAULT: '#059669',
          soft: '#10B981',
          faint: '#D1FAE5',
        },
        // aliases usados em classes antigas
        pine: {
          DEFAULT: '#2563EB',
          soft: '#3B82F6',
          faint: '#DBEAFE',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Sora', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        panel: '0 1px 0 rgba(15,23,42,0.04), 0 14px 36px -18px rgba(37,99,235,0.22)',
        lift: '0 18px 40px -18px rgba(37,99,235,0.35)',
        glow: '0 12px 28px -10px rgba(37,99,235,0.55)',
      },
      borderRadius: {
        panel: '1rem',
      },
    },
  },
  future: {
    hoverOnlyWhenSupported: true,
  },
  plugins: [],
};
