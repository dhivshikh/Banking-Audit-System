/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: '#1E3A5F',
        gold: '#2563EB',
        background: '#F0F4F8',
        card: '#FFFFFF',
        cardForeground: '#1E293B',
        primary: '#2563EB',
        primaryForeground: '#FFFFFF',
        secondary: '#EFF6FF',
        accent: '#1D4ED8',
        destructive: '#DC2626',
        success: '#16A34A',
        muted: '#F1F5F9',
        mutedForeground: '#64748B',
        border: '#E2E8F0',
        sidebar: '#1E3A5F',
        sidebarText: '#CBD5E1',
        sidebarActive: '#2563EB',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
