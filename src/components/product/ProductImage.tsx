import Image from 'next/image';
import {AspectRatio} from '@astryxdesign/core/AspectRatio';

type Props = {src: string; alt: string; ratio?: number; sizes: string; isPriority?: boolean};

// Astryx has no image primitive (its templates put an <img> in AspectRatio); next/image fills the box.
export function ProductImage({src, alt, ratio = 4 / 5, sizes, isPriority}: Props) {
  return (
    <AspectRatio ratio={ratio} fit="cover">
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={isPriority}
        style={{objectFit: 'cover'}}
        // SVGs (e.g. pasted in the admin) skip the optimizer; photos are optimized.
        unoptimized={src.endsWith('.svg')}
      />
    </AspectRatio>
  );
}
