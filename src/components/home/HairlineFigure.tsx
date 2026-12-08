'use client';

import {useEffect, useRef} from 'react';

// Hairline figures (public/hairline): the kernel, unchanged, plus one file per figure. Each figure file
// ends by calling window.hairline(figure); this host collects them by name and mounts each one into its
// own <figure>, the way the Hairline bench does, without the bench's slider and read-out.

type Handle = {set: (value: number) => void; destroy: () => void};
type Figure = {
  name: string;
  range: [number, number, number];
  mount: (host: {stage: HTMLElement; svg: SVGSVGElement; read: {textContent: string}}, value: number) => Handle;
};
type Kernel = {inject: (root: Document) => void; mk: (tag: string, attrs: Record<string, string>, parent: Element) => SVGSVGElement};
declare global {
  interface Window {
    HL?: Kernel;
    hairline?: (figure: Figure) => void;
  }
}

const waiting = new Map<string, (figure: Figure) => void>();
const figures = new Map<string, Promise<Figure>>();
let kernel: Promise<void> | null = null;

function addScript(src: string, isModule = false) {
  return new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    if (isModule) script.type = 'module';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Could not load ${src}`));
    document.head.appendChild(script);
  });
}

function loadKernel() {
  kernel ??= addScript('/hairline/kernel.js').then(() => {
    window.hairline = (figure) => waiting.get(figure.name)?.(figure);
    window.HL?.inject(document);
  });
  return kernel;
}

function loadFigure(name: string) {
  let figure = figures.get(name);
  if (!figure) {
    figure = loadKernel().then(
      () =>
        new Promise<Figure>((resolve, reject) => {
          waiting.set(name, resolve);
          addScript(`/hairline/${name}.js`, true).catch(reject);
        }),
    );
    figures.set(name, figure);
  }
  return figure;
}

/** An interactive line figure. Before it loads, and without JavaScript, the box keeps its 5:4 space. */
export function HairlineFigure({name, label}: {name: string; label: string}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const stage = ref.current;
    let handle: Handle | null = null;
    let isCancelled = false;
    loadFigure(name)
      .then((figure) => {
        if (isCancelled || !stage || !window.HL) return;
        const svg = window.HL.mk('svg', {viewBox: '0 0 400 320', 'aria-hidden': 'true'}, stage);
        handle = figure.mount({stage, svg, read: {textContent: ''}}, figure.range[1]);
      })
      .catch(() => {}); // A figure that fails to load leaves its empty box; the text beside it still says it all.
    return () => {
      isCancelled = true;
      handle?.destroy();
      stage?.replaceChildren();
    };
  }, [name]);

  return <figure ref={ref} className="massimo-hairline" data-hairline={name} role="img" aria-label={label} />;
}
