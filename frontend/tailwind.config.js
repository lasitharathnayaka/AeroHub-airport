/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        aerohub: {
          bg: '#080B11',         // Primary deep dark slate canvas
          surface: '#101622',    // Elevated card / panel surface
          surfaceAlt: '#161F30', // Secondary interactive surface
          border: '#1E293B',     // Subtle slate hairline border
          accent: '#38BDF8',     // Primary aviation sky cyan accent
          accentHover: '#0EA5E9',
          text: '#F8FAFC',       // Primary high-contrast foreground
          muted: '#94A3B8',      // Secondary metadata text
        },
        status: {
          onTime: '#22C55E',
          boarding: '#38BDF8',
          delayed: '#F59E0B',
          cancelled: '#EF4444',
          departed: '#818CF8',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        glass: '0 8px 32px rgba(0, 0, 0, 0.45)',
        glow: '0 0 24px rgba(56, 189, 248, 0.25)',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};
