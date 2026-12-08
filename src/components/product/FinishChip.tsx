import {useId} from 'react';
import {swatches} from '@/config/swatches';

/**
 * The signature detail: a small polished chip for a metal finish or fabric colour.
 * Decorative; the value is always named in text or an accessible label beside it.
 */
export function FinishChip({value, size = 14}: {value: string; size?: number}) {
  const id = useId();
  const swatch = swatches[value];
  const fill =
    swatch?.kind === 'metal' ? `url(#${id})` : swatch?.kind === 'flat' ? swatch.color : 'var(--color-background-muted)';
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden focusable="false">
      {swatch?.kind === 'metal' && (
        <defs>
          {/* Light from the top left, like a polished disc on the bench. */}
          <radialGradient id={id} cx="35%" cy="30%" r="75%">
            <stop offset="0%" style={{stopColor: swatch.light}} />
            <stop offset="55%" style={{stopColor: swatch.base}} />
            <stop offset="100%" style={{stopColor: swatch.shade}} />
          </radialGradient>
        </defs>
      )}
      <circle cx="8" cy="8" r="7.5" fill={fill} stroke="rgba(22,21,20,0.14)" strokeWidth="1" />
    </svg>
  );
}
