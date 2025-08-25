/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        // Paleta Fixa - Cores oficiais CAIXA
        'primary': {
          130: '#002A4D',
          110: '#00437A', 
          90: '#005CA9',   // Cor principal
          70: '#2D8AD8',
          50: '#6DBAFA',
          30: '#A0D2FC',
          10: '#E5F1FC',
        },
        'secondary': {
          130: '#663a00',
          110: '#a65e00',
          90: '#d87b00',   // Nova cor homologada para botões
          70: '#f39200',   // Laranja oficial
          50: '#fdb548',
          30: '#ffd392',
          10: '#ffefd6',
        },
        'tertiary': {
          130: '#03453b',
          110: '#216e62',
          90: '#359485',
          70: '#54bbab',   // Turquesa oficial
          50: '#81d6c8',
          30: '#b9ebe3',
          10: '#e4f7f4',
        },
        // Escala de cinzas oficial
        'grayscale': {
          130: '#22292e',
          110: '#404b52',
          90: '#64747a',
          70: '#9eb2b8',
          50: '#d0e0e3',
          30: '#eBf1f2',
          10: '#f7fAfa',
          'white': '#FFFFFF',
        },
        // Paleta de Feedback
        'positive': {
          130: '#093a14',
          110: '#0d581c',
          90: '#127527',
          70: '#179231',
          50: '#5cb26e',
          30: '#a2d3ad',
          10: '#e7f4ea',
        },
        'attention': {
          130: '#654c02',
          110: '#977203',
          90: '#ca9804',
          70: '#fcbe05',
          50: '#fdd150',
          30: '#fee59b',
          10: '#fff9e6',
        },
        'negative': {
          130: '#661a1a',
          110: '#8c2323',
          90: '#b22c2c',
          70: '#d93636',
          50: '#e47272',
          30: '#f0afaf',
          10: '#fbebeb',
        },
        'informative': {
          130: '#02414c',
          110: '#026173',
          90: '#038299',
          70: '#04a2bf',
          50: '#4fbed2',
          30: '#9bdae5',
          10: '#e5f6f8',
        },
        // Mantendo compatibilidade
        'caixa-blue': '#005CA9',
        'caixa-orange': '#f39200',
        'caixa-light-blue': '#2D8AD8',
      },
      fontFamily: {
        'caixa': ['CAIXA Std', 'Inter', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif'],
        'sans': ['Inter', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif'],
      },
      fontSize: {
        // Escala tipográfica oficial (base 16px, escala 1.125)
        'caption': ['0.75rem', { lineHeight: '1.2' }],      // 12px
        'text-small': ['0.875rem', { lineHeight: '1.4' }],  // 14px
        'text-standard': ['1rem', { lineHeight: '1.5' }],   // 16px
        'text-large': ['1.125rem', { lineHeight: '1.5' }],  // 18px
        'text-big': ['1.25rem', { lineHeight: '1.4' }],     // 20px
        'text-huge': ['1.5rem', { lineHeight: '1.3' }],     // 24px
        'heading-6': ['1rem', { lineHeight: '1.4' }],       // 16px
        'heading-5': ['1.125rem', { lineHeight: '1.4' }],   // 18px
        'heading-4': ['1.25rem', { lineHeight: '1.3' }],    // 20px
        'heading-3': ['1.5rem', { lineHeight: '1.3' }],     // 24px
        'heading-2': ['1.875rem', { lineHeight: '1.2' }],   // 30px
        'heading-1': ['2.25rem', { lineHeight: '1.1' }],    // 36px
        'display-3': ['2.625rem', { lineHeight: '1.1' }],   // 42px
        'display-2': ['3rem', { lineHeight: '1.1' }],       // 48px
        'display-1': ['3.375rem', { lineHeight: '1.1' }],   // 54px
      },
      spacing: {
        // Espaçamentos oficiais - múltiplos de 4px até 16px, depois múltiplos de 8px
        '1': '0.25rem',   // 4px
        '2': '0.5rem',    // 8px
        '3': '0.75rem',   // 12px
        '4': '1rem',      // 16px
        '6': '1.5rem',    // 24px
        '8': '2rem',      // 32px
        '10': '2.5rem',   // 40px
        '12': '3rem',     // 48px
        '16': '4rem',     // 64px
        '20': '5rem',     // 80px
        '24': '6rem',     // 96px
        '32': '8rem',     // 128px
      },
      borderRadius: {
        // 7 valores de arredondamento oficial
        'none': '0px',
        'xs': '2px',
        'sm': '4px',
        'md': '6px',
        'lg': '8px',
        'xl': '12px',
        '2xl': '16px',
        'full': '9999px',
      },
      boxShadow: {
        // Sombras Material Design 3 (conforme DSC)
        'elevation-1': '0px 1px 2px rgba(0, 0, 0, 0.3), 0px 1px 3px 1px rgba(0, 0, 0, 0.15)',
        'elevation-2': '0px 1px 2px rgba(0, 0, 0, 0.3), 0px 2px 6px 2px rgba(0, 0, 0, 0.15)',
        'elevation-3': '0px 1px 3px rgba(0, 0, 0, 0.3), 0px 4px 8px 3px rgba(0, 0, 0, 0.15)',
        'elevation-4': '0px 2px 3px rgba(0, 0, 0, 0.3), 0px 6px 10px 4px rgba(0, 0, 0, 0.15)',
        'elevation-5': '0px 4px 4px rgba(0, 0, 0, 0.3), 0px 8px 12px 6px rgba(0, 0, 0, 0.15)',
        'elevation-6': '0px 6px 8px rgba(0, 0, 0, 0.3), 0px 12px 16px 8px rgba(0, 0, 0, 0.15)',
      },
    },
  },
  plugins: [],
}