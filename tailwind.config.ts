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
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        'bg-primary': '#0E0E0E',
        'bg-secondary': '#1A1A1A',
        'gold-primary': '#D4AF37',
        'gold-soft': '#C5A05A',
        'text-primary': '#FFFFFF',
        'text-secondary': '#BFBFBF',
        'border': '#2E2E2E',
        'error': '#E0A800',
      },
    },
  },
  plugins: [],
}
export default config

