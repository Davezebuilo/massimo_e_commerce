import {defineTheme} from '@astryxdesign/core/theme';
import {themePalette} from '@astryxdesign/core/palette';
import {neutralTheme} from '@astryxdesign/theme-neutral';

// Light only: the storefront is an ivory editorial look; dark mode is not in scope.
export const colorModes = ['light'];

export const massimoTheme = defineTheme({
  name: 'massimo',
  extends: neutralTheme,
  palette: themePalette({accent: '#111111', neutral: '#8a847a', recipe: 'astryx-oklch-v2'}),
  typography: {
    // Families come from next/font variables set on <html> in app/layout.tsx.
    body: {family: 'var(--font-body)', fallbacks: '"Helvetica Neue", Arial, sans-serif'},
    heading: {family: 'var(--font-display)', fallbacks: 'Georgia, "Times New Roman", serif'},
    scale: {base: 15, ratio: 1.25},
  },
  radius: {base: 0, multiplier: 0},
  components: {
    // ITURA-style outlined secondary action instead of a grey fill.
    button: {
      'variant:secondary': {
        backgroundColor: 'transparent',
        borderWidth: '1px',
        borderStyle: 'solid',
        borderColor: 'var(--color-text-primary)',
      },
    },
    'top-nav-heading': {
      base: {fontFamily: 'var(--font-family-heading)', letterSpacing: '0.18em'},
    },
  },
  tokens: {
    '--color-background-body': ['#faf8f4', '#faf8f4'],
    '--color-background-surface': ['#faf8f4', '#faf8f4'],
    '--color-background-card': ['#ffffff', '#ffffff'],
    '--color-background-muted': ['#f1ede6', '#f1ede6'],
    '--color-accent': ['#111111', '#111111'],
    '--color-on-accent': ['#faf8f4', '#faf8f4'],
  },
});
