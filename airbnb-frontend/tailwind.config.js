/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        rouge: {
          50:  '#fff1f0',
          100: '#ffe0de',
          200: '#ffc5c1',
          300: '#ff9e98',
          400: '#ff6b61',
          500: '#FF385C',
          600: '#e8193a',
          700: '#c4102e',
          800: '#a2102b',
          900: '#871229',
        },
        sand: {
          50:  '#faf9f7',
          100: '#f2ede6',
          200: '#e8dfd4',
          300: '#d6c9b8',
          400: '#bfab95',
          500: '#a89078',
          600: '#8f7460',
          700: '#775f50',
          800: '#634f44',
          900: '#53423a',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"DM Mono"', 'monospace'],
      },
      boxShadow: {
        'card': '0 2px 16px -2px rgba(0,0,0,0.10), 0 1px 4px -1px rgba(0,0,0,0.06)',
        'card-hover': '0 8px 40px -4px rgba(0,0,0,0.18), 0 2px 8px -2px rgba(0,0,0,0.08)',
        'glass': '0 4px 24px -4px rgba(0,0,0,0.12)',
        'rouge': '0 4px 20px -4px rgba(255,56,92,0.4)',
      },
      borderRadius: {
        'xl2': '1.25rem',
        'xl3': '1.5rem',
      },
      backgroundImage: {
        'hero-pattern': "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
      },
      animation: {
        'shimmer': 'shimmer 1.8s infinite linear',
        'fade-up': 'fadeUp 0.5s ease forwards',
        'scale-in': 'scaleIn 0.3s ease forwards',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
}
