'use client';

import {useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore} from 'react';
import {Carousel, type CarouselHandle} from '@astryxdesign/core/Carousel';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Pagination} from '@astryxdesign/core/Pagination';
import {IconButton} from '@astryxdesign/core/IconButton';
import {Icon} from '@astryxdesign/core/Icon';
import {PauseIcon, PlayIcon} from '@heroicons/react/24/outline';
import {ProductImage} from '@/components/product/ProductImage';

export type HeroSlide = {src: string; alt: string};

const INTERVAL_MS = 5000;
const MAX_SLIDES = 5;

// Visitors who ask for reduced motion start paused; they can still press play.
const motionQuery = '(prefers-reduced-motion: reduce)';
const subscribeMotion = (cb: () => void) => {
  const mq = window.matchMedia(motionQuery);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};
const prefersReducedMotion = () => window.matchMedia(motionQuery).matches;
// False while rendering on the server and hydrating, true after: the loop clones are client-only.
const useIsClient = () => useSyncExternalStore(() => () => {}, () => true, () => false);

/** Moves the scroller without animation, e.g. from a clone to the real slide it copies. */
function jumpTo(scroller: HTMLElement, left: number) {
  scroller.style.scrollBehavior = 'auto';
  scroller.scrollLeft = left;
  scroller.style.scrollBehavior = '';
}

/**
 * The hero campaign images as an endless slideshow in the hero's 4:5 frame, built on Astryx Carousel
 * (snap, arrows over the image) with auto-advance every 5s and position dots.
 *
 * Seamless loop: after hydration the track is [copy of last, ...slides, copy of first]. Landing on a copy
 * instantly swaps to the real slide it shows, so next from the last slide and previous from the first
 * keep moving the same way instead of rewinding.
 *
 * Auto-advance pauses on hover and keyboard focus, when the tab is hidden, and with the pause button
 * (WCAG 2.2.2 for moving content).
 */
export function HeroCarousel({slides}: {slides: HeroSlide[]}) {
  const items = slides.slice(0, MAX_SLIDES);
  const count = items.length;
  const canLoop = count > 1;
  const isClient = useIsClient();
  const hasClones = isClient && canLoop;
  const track = hasClones ? [items[count - 1], ...items, items[0]] : items;
  const offset = hasClones ? 1 : 0; // track position of the real first slide

  const handle = useRef<CarouselHandle>(null);
  const root = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const reducedMotion = useSyncExternalStore(subscribeMotion, prefersReducedMotion, () => false);
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const [isInteracting, setIsInteracting] = useState(false);
  const isPaused = userPaused ?? reducedMotion;

  const scroller = () => root.current?.querySelector<HTMLElement>('.astryx-carousel-scroller') ?? null;

  // Once the clones exist, start on the real first slide before the browser paints.
  useLayoutEffect(() => {
    const el = scroller();
    if (el && hasClones) jumpTo(el, el.clientWidth);
  }, [hasClones]);

  // Track the visible slide for the dots, and swap a clone for its real slide once scrolling settles.
  useEffect(() => {
    const el = scroller();
    if (!el) return;
    let settle: number | undefined;
    const position = () => Math.round(el.scrollLeft / Math.max(el.clientWidth, 1));
    const onScroll = () => {
      setIndex((((position() - offset) % count) + count) % count);
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        if (!hasClones) return;
        const p = position();
        if (p === 0) jumpTo(el, count * el.clientWidth); // copy of the last slide → real last
        else if (p === count + 1) jumpTo(el, el.clientWidth); // copy of the first slide → real first
      }, 120);
    };
    el.addEventListener('scroll', onScroll, {passive: true});
    return () => {
      el.removeEventListener('scroll', onScroll);
      window.clearTimeout(settle);
    };
  }, [hasClones, count, offset]);

  useEffect(() => {
    if (isPaused || isInteracting || !canLoop) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') handle.current?.scrollNext();
    }, INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [isPaused, isInteracting, canLoop]);

  // Dots scroll the frame directly: one slide is exactly one frame wide.
  const goTo = (i: number) => {
    const el = scroller();
    el?.scrollTo({left: (i + offset) * el.clientWidth, behavior: reducedMotion ? 'auto' : 'smooth'});
  };

  if (count === 0) return null;

  return (
    <VStack gap={3} align="stretch" width="100%">
      <VStack
        align="stretch"
        width="100%"
        onMouseEnter={() => setIsInteracting(true)}
        onMouseLeave={() => setIsInteracting(false)}
        onFocus={() => setIsInteracting(true)}
        onBlur={(e: React.FocusEvent) => !e.currentTarget.contains(e.relatedTarget) && setIsInteracting(false)}>
        {/* hasLoop stays off: the clones make the loop, so the arrows never need to rewind. */}
        <Carousel ref={root} className="massimo-hero-carousel" label="Campaign images" handleRef={handle} hasSnap hasEdgeFade={false} gap={0}>
          {track.map((slide, i) => {
            const isClone = hasClones && (i === 0 || i === track.length - 1);
            return (
              <VStack key={isClone ? `clone-${i}` : slide.src} width="100%" aria-hidden={isClone || undefined} inert={isClone || undefined}>
                <ProductImage src={slide.src} alt={isClone ? '' : slide.alt} sizes="(min-width: 768px) 50vw, 100vw" isPriority={i === offset} />
              </VStack>
            );
          })}
        </Carousel>
      </VStack>
      {canLoop && (
        <HStack justify="center" align="center" gap={2}>
          <Pagination
            className="massimo-hero-dots"
            label="Choose a campaign image"
            variant="dots"
            size="sm"
            page={index + 1}
            totalPages={count}
            onChange={(page) => goTo(page - 1)}
          />
          <IconButton
            label={isPaused ? 'Play slideshow' : 'Pause slideshow'}
            variant="ghost"
            size="sm"
            icon={<Icon icon={isPaused ? PlayIcon : PauseIcon} size="sm" />}
            onClick={() => setUserPaused(!isPaused)}
          />
        </HStack>
      )}
    </VStack>
  );
}
