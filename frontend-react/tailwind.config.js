/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        parchment: '#FAF7F2',
        sidebar: '#F5EFE6',
        amber: { DEFAULT: '#C4922A', light: '#E8B84B', dark: '#9D7320' },
        text: { primary: '#3D2B1F', secondary: '#7A5C44' },
        border: '#E8DDD0',
        card: '#FFFDF9',
        success: '#7A9E7E',
        error: '#B85C4A',
      },
      fontFamily: { sans: ['system-ui', 'Georgia', 'serif'] },
    }
  },
  plugins: []
}
