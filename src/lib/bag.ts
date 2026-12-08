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
