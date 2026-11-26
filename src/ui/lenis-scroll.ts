import 'lenis/dist/lenis.css';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

export function setupLenisSmoothScroll(): () => void {
  const lenis = new Lenis({
    respectReducedMotion: false,
    lerp: 0.06,
    wheelMultiplier: 1.1,
    overscroll: true,
    smoothWheel: true,
    syncTouch: true,
    syncTouchLerp: 0.075,
    touchMultiplier: 1.5,
    autoRaf: false,
    prevent: (node) =>
      Boolean(node.closest('[data-lenis-prevent], .scrollable-modal'))
  });

  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);

  const onLenisTick = (time: number): void => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(onLenisTick);
  gsap.ticker.lagSmoothing(0);

  let resizeTimer: number | undefined;
  const ro = new ResizeObserver(() => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 150);
  });
  ro.observe(document.body);

  const onAnchorClick = (event: Event): void => {
    const link = (event.target as Element | null)?.closest('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute('href') || '';
    if (href.length <= 1) return;
    const target = document.querySelector<HTMLElement>(href);
    if (!target) return;
    event.preventDefault();
    lenis.scrollTo(target, { offset: -76, duration: 1.15 });
  };
  document.addEventListener('click', onAnchorClick);

  return () => {
    window.clearTimeout(resizeTimer);
    ro.disconnect();
    document.removeEventListener('click', onAnchorClick);
    gsap.ticker.remove(onLenisTick);
    lenis.off('scroll', ScrollTrigger.update);
    lenis.destroy();
    if (window.__lenis === lenis) {
      delete window.__lenis;
    }
  };
}
