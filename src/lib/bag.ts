// Pure bag line logic, shared by the guest store now and the server cart later.

export type BagLine = {productId: string; variantId: string; quantity: number};

export const MAX_PER_LINE = 10;

/** Adds quantity to an existing line or appends one; caps at `max` (stock) and MAX_PER_LINE. */
export function addLine(lines: BagLine[], line: BagLine, max: number): BagLine[] {
  const cap = Math.min(max, MAX_PER_LINE);
  const existing = lines.find((l) => l.variantId === line.variantId);
  if (!existing) return cap > 0 ? [...lines, {...line, quantity: Math.min(line.quantity, cap)}] : lines;
  return lines.map((l) => (l === existing ? {...l, quantity: Math.min(l.quantity + line.quantity, cap)} : l));
}

export function bagCount(lines: BagLine[]): number {
  return lines.reduce((sum, l) => sum + l.quantity, 0);
}

export function setLineQuantity(lines: BagLine[], variantId: string, quantity: number, max: number): BagLine[] {
  const q = Math.min(Math.max(Math.trunc(quantity), 0), Math.min(max, MAX_PER_LINE));
  return q === 0 ? removeLine(lines, variantId) : lines.map((l) => (l.variantId === variantId ? {...l, quantity: q} : l));
}

export function removeLine(lines: BagLine[], variantId: string): BagLine[] {
  return lines.filter((l) => l.variantId !== variantId);
}

/** A bag line joined with live catalog data (from the server; never trusted from the client). */
export type BagItem = BagLine & {
  name: string;
  slug: string;
  image?: {url: string; alt: string};
  optionLabel: string;
  stock: number;
  /** Unit prices in minor units, by currency. */
  prices: Partial<Record<string, number>>;
};

/**
 * Subtotal in minor units for lines that can be bought: quantity clamped to stock, sold-out lines skipped.
 * `isComplete` is false when some line has no price in this currency (it can't be checked out in it).
 */
export function subtotal(items: BagItem[], currency: string): {amount: number; isComplete: boolean} {
  let amount = 0;
  let isComplete = true;
  for (const item of items) {
    const quantity = Math.min(item.quantity, item.stock);
    if (quantity <= 0) continue;
    const unit = item.prices[currency];
    if (unit === undefined) isComplete = false;
    else amount += unit * quantity;
  }
  return {amount, isComplete};
}
