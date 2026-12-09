import {defineTheme} from '@astryxdesign/core/theme';
import {themePalette} from '@astryxdesign/core/palette';
import {neutralTheme} from '@astryxdesign/theme-neutral';

// Light only: a calm white storefront; dark mode is not in scope.
export const colorModes = ['light'];

/**
 * Massimo: calm white, ink text, and one accent taken from the jewelry, antique gold.
 * Gold marks selection, focus and the one key figure; primary actions stay ink.
 */
export const massimoTheme = defineTheme({
  name: 'massimo',
  extends: neutralTheme,
  palette: themePalette({accent: '#7a5a22', neutral: '#77746f', recipe: 'astryx-oklch-v2'}),
  typography: {
    // Families come from next/font variables set on <html> in app/layout.tsx.
    body: {family: 'var(--font-body)', fallbacks: '"Helvetica Neue", Arial, sans-serif'},
    heading: {family: 'var(--font-display)', fallbacks: 'Georgia, "Times New Roman", serif'},
    scale: {base: 15, ratio: 1.25},
  },
  // Square corners are part of the brand (ITURA-like editorial look), applied everywhere.
  radius: {base: 0, multiplier: 0},
  components: {
    button: {
      // Primary actions are ink, not gold: gold stays rare.
      'variant:primary': {
        backgroundColor: 'var(--color-text-primary)',
        color: 'var(--color-background-body)',
      },
      // Outlined secondary action instead of a grey fill.
      'variant:secondary': {
        backgroundColor: 'transparent',
        borderWidth: '1px',
        borderStyle: 'solid',
        borderColor: 'var(--color-text-primary)',
      },
    },
    heading: {
      // A fashion-scale display serif; tight tracking only at display sizes. Keyed per level so the
      // display size, not the level's default, is what shows (hero is level 1, page titles level 1,
      // the studio band level 2).
      'type:display-1+level:1': {fontSize: 'clamp(2.75rem, 2rem + 3.2vw, 4.5rem)', lineHeight: '1.04', letterSpacing: '-0.02em', fontWeight: '400'},
      'type:display-2+level:1': {fontSize: 'clamp(2.25rem, 1.8rem + 1.6vw, 3.25rem)', lineHeight: '1.08', letterSpacing: '-0.015em', fontWeight: '400'},
      'type:display-2+level:2': {fontSize: 'clamp(2.25rem, 1.8rem + 1.6vw, 3.25rem)', lineHeight: '1.08', letterSpacing: '-0.015em', fontWeight: '400'},
    },
    // Text colours for the ink band: a light gold that reads on ink, and a quiet ivory.
    text: {
      'color:ink-accent': {color: 'var(--massimo-gold)'},
      'color:ink-secondary': {color: 'var(--massimo-on-ink-secondary)'},
    },
    // Custom variant: the one dark band (announcement bar and the studio story), <Section variant="ink">.
    section: {
      'variant:ink': {backgroundColor: 'var(--massimo-ink)', color: 'var(--massimo-on-ink)'},
    },
    // A solid red label for sold-out products, laid over the card image: <Token color="sold-out">.
    token: {
      'color:sold-out': {backgroundColor: 'var(--color-error)', color: 'var(--color-on-error)', borderColor: 'var(--color-error)'},
    },
    // Full-width slides (the hero slideshow): the scroller fills the carousel instead of sizing to its items.
    'carousel-scroller': {
      base: {flexGrow: '1', minWidth: '0', width: '100%'},
    },
    'top-nav-heading': {
      base: {fontFamily: 'var(--font-family-heading)', letterSpacing: '0.18em'},
    },
  },
  tokens: {
    '--color-background-body': ['#ffffff', '#ffffff'],
    '--color-background-surface': ['#ffffff', '#ffffff'],
    '--color-background-card': ['#ffffff', '#ffffff'],
    // Image slots, the announcement bar and quiet bands: a barely warm off-white.
    '--color-background-muted': ['#f5f4f2', '#f5f4f2'],
    '--color-text-primary': ['#161514', '#161514'],
    '--color-text-secondary': ['#5c5852', '#5c5852'],
    '--color-accent': ['#7a5a22', '#7a5a22'],
    '--color-on-accent': ['#ffffff', '#ffffff'],
  },
  localTokens: {
    // Metal finishes for the finish chips: one hue each, a light-to-shade tone shift like polished metal.
    '--massimo-gold-light': '#ecd9a6',
    '--massimo-gold': '#c9a55c',
    '--massimo-gold-shade': '#8f6d2e',
    '--massimo-silver-light': '#f4f5f6',
    '--massimo-silver': '#c4c7cb',
    '--massimo-silver-shade': '#868a90',
    // The ink band behind the studio story.
    '--massimo-ink': '#161514',
    '--massimo-on-ink': '#f5f4f2',
    '--massimo-on-ink-secondary': '#b5b0a8',
  },
});
