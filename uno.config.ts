import { defineConfig, presetUno, presetAttributify, presetIcons } from 'unocss'

export default defineConfig({
  presets: [
    presetUno(),
    presetAttributify(),
    presetIcons({
      extraProperties: {
        'display': 'inline-block',
        'vertical-align': 'middle',
      },
    }),
  ],
  shortcuts: {
    'btn-primary': 'px-6 py-3 bg-[var(--color-primary)] text-white rounded-lg font-bold cursor-pointer hover:bg-[var(--color-primary-dark)] transition-all duration-300 active:scale-95',
    'btn-outline': 'px-6 py-3 border-2 border-[var(--color-primary)] text-[var(--color-primary)] rounded-lg font-bold cursor-pointer hover:bg-[var(--color-primary)] hover:text-white transition-all duration-300',
    'btn-gold': 'px-6 py-3 bg-gradient-to-r from-[var(--color-gold)] to-amber-500 text-white rounded-lg font-bold cursor-pointer hover:shadow-lg transition-all duration-300',
    'card-hover': 'bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-500 hover:-translate-y-1 cursor-pointer',
    'section-title': 'text-3xl font-bold text-center mb-2 text-[var(--color-ink)]',
    'section-subtitle': 'text-lg text-center text-gray-500 mb-10',
    'container-page': 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8',
  },
  theme: {
    colors: {
      primary: '#C8102E',
      'primary-dark': '#A00D25',
      celadon: '#1A535C',
      rice: '#F7FFF7',
      gold: '#D4AF37',
      ink: '#212121',
      bamboo: '#7CB342',
    },
  },
})
