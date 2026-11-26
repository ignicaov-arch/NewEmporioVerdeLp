import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initLinkBioMotion(): () => void {
  const ctx = gsap.context(() => {
    gsap.from('.bio-stagger', {
      opacity: 0,
      y: 20,
      duration: 0.72,
      stagger: 0.055,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });

    gsap.to('.bio-cover__img', {
      yPercent: 12,
      ease: 'none',
      scrollTrigger: {
        trigger: '.bio-cover',
        start: 'top top',
        end: 'bottom top',
        scrub: 0.5
      }
    });
  }, document.body);

  return () => {
    ctx.revert();
  };
}
