// Swatch colours for option values. Metals use theme tokens (polished tone shifts); fabrics are flat.
// Add an entry when the admin creates a new finish or colour; unknown values fall back to a neutral chip.

export type Swatch = {kind: 'metal'; light: string; base: string; shade: string} | {kind: 'flat'; color: string};

export const swatches: Record<string, Swatch> = {
  '18k Gold': {kind: 'metal', light: 'var(--massimo-gold-light)', base: 'var(--massimo-gold)', shade: 'var(--massimo-gold-shade)'},
  'Sterling Silver': {kind: 'metal', light: 'var(--massimo-silver-light)', base: 'var(--massimo-silver)', shade: 'var(--massimo-silver-shade)'},
  Ivory: {kind: 'flat', color: '#efe9dc'},
  Black: {kind: 'flat', color: '#1b1a19'},
  Oat: {kind: 'flat', color: '#d8ccb6'},
  White: {kind: 'flat', color: '#ffffff'},
  Burgundy: {kind: 'flat', color: '#5a1a24'},
  Champagne: {kind: 'flat', color: '#d9c39a'},
  Camel: {kind: 'flat', color: '#b08458'},
  Emerald: {kind: 'flat', color: '#1f5a43'},
  Taupe: {kind: 'flat', color: '#a89b8c'},
};

/** Options that get chips instead of text buttons. */
export const swatchOptions = ['Finish', 'Colour'];
