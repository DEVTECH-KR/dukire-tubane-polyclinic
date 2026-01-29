/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2c4964',
          light: '#3a5a7c',
          dark: '#1e3448',
        },
        secondary: {
          DEFAULT: '#1977cc',
          light: '#2b8ada',
          dark: '#1565b0',
        },
        accent: {
          DEFAULT: '#1eb5b6',
          light: '#2ec9ca',
          dark: '#189a9b',
        },
        background: {
          DEFAULT: '#f8f9fa',
          light: '#ffffff',
          dark: '#e9ecef',
        },
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
        heading: ['Ubuntu', 'sans-serif'],
        body: ['Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 0 30px rgba(0, 0, 0, 0.08)',
        cardHover: '0 0 30px rgba(0, 0, 0, 0.15)',
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-in-out',
        'slide-up': 'slideUp 0.6s ease-out',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
}
