/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Dark Web3 palette — primary ink inverted
        'dgb-ink': '#E6E8EC',          // near-white text on dark
        'dgb-ink-soft': '#B3B8C2',     // secondary text
        'dgb-source': '#6B7280',       // tertiary / source lines
        'dgb-rule': '#2A2D34',         // borders
        'dgb-rule-soft': '#1A1D24',    // subtle dividers

        // Surface tiers — near-black to elevated
        'dgb-bg': '#0A0B0D',           // page background
        'dgb-surface': '#13151A',      // card background
        'dgb-surface-2': '#1A1D24',    // elevated / hover state
        'dgb-surface-3': '#21252E',    // highest tier

        // Accent colors
        'dgb-accent': '#00D084',       // primary neon green
        'dgb-accent-soft': '#00D08422', // green with low alpha for glows
        'dgb-cyan': '#00E5FF',         // secondary accent cyan
        'dgb-cyan-soft': '#00E5FF22',
        'dgb-violet': '#8B5CF6',       // tertiary accent
        'dgb-violet-soft': '#8B5CF622',

        // Highlight — assumption-bearing values (DGB Highlight Gold, dark-theme version)
        'dgb-highlight': '#FFC857',
        'dgb-highlight-bg': '#3D2F0A',

        // Red for warnings / value-destruction
        'dgb-red': '#FF4D6D',
        'dgb-red-soft': '#FF4D6D22',
      },
      fontSize: {
        'body': ['14px', '20px'],      // mobile-first body — 14px readable on phones, responsive scales
        'body-sm': ['11px', '15px'],   // Ch 5 compact table standard — desktop table rows
        'source': ['10px', '13px'],
        'h4': ['13px', '17px'],
        'h3': ['16px', '20px'],
        'h2': ['20px', '26px'],
        'h1': ['28px', '34px'],
      },
      fontFamily: {
        sans: [
          '"Inter"',
          '"SF Pro Display"',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
        display: [
          '"Space Grotesk"',
          '"Inter"',
          '"Helvetica Neue"',
          'sans-serif',
        ],
        mono: [
          '"JetBrains Mono"',
          '"SF Mono"',
          '"Fira Code"',
          'ui-monospace',
          'monospace',
        ],
      },
      boxShadow: {
        'glow-accent': '0 0 20px rgba(0, 208, 132, 0.3)',
        'glow-cyan': '0 0 20px rgba(0, 229, 255, 0.3)',
        'glow-violet': '0 0 20px rgba(139, 92, 246, 0.3)',
        'card': '0 1px 2px rgba(0, 0, 0, 0.5), 0 4px 12px rgba(0, 0, 0, 0.3)',
        'card-hover': '0 2px 4px rgba(0, 0, 0, 0.6), 0 8px 24px rgba(0, 0, 0, 0.4)',
      },
      backgroundImage: {
        'grid-dot': 'radial-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px)',
        'gradient-accent': 'linear-gradient(135deg, #00D084 0%, #00E5FF 100%)',
        'gradient-surface': 'linear-gradient(180deg, #13151A 0%, #0F1116 100%)',
      },
    },
  },
  plugins: [],
};
