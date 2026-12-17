/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,js}"],
  theme: {
    extend: {
      colors: {
        canvas: '#f4f7f8',
        surface: '#ffffff',
        'surface-soft': '#f8fafc',
        'surface-strong': '#eef2f6',
        sidebar: {
          DEFAULT: '#0f2a2e',
          hover: '#173c42',
          border: '#1e4b52',
        },
        hairline: '#e2e8f0',
        'hairline-soft': '#f1f5f9',
        'border-strong': '#cbd5e1',
        primary: {
          DEFAULT: '#0f766e',
          active: '#115e59',
          soft: '#f0fdfa',
          disabled: '#99f6e4',
        },
        accent: {
          DEFAULT: '#b45309',
          soft: '#fef3c7',
        },
        ink: '#0f172a',
        body: '#334155',
        muted: {
          DEFAULT: '#64748b',
          soft: '#94a3b8',
        },
        'on-primary': '#ffffff',
        'error-text': {
          DEFAULT: '#dc2626',
          hover: '#b91c1c',
        },
        'legal-link': '#0284c7',
        scrim: '#0f172a',
      },
      fontFamily: {
        sans: ['"Inter"', '"Segoe UI"', 'system-ui', '-apple-system', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        sm: '8px',
        md: '12px',
        xl: '20px',
      },
      boxShadow: {
        card: '0 1px 3px rgba(15, 23, 42, 0.06), 0 6px 16px rgba(15, 23, 42, 0.04)',
      },
      spacing: {
        xxs: '2px',
        section: '64px',
      }
    },
  },
  plugins: [],
};
