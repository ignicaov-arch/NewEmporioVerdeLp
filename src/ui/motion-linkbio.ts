import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initLinkBioMotion(): () => void {
  const ctx = gsap.context(() => {
    gsap.from('.bio-stagger', {
      y: 16,
      duration: 0.65,
      stagger: 0.05,
      ease: 'power3.out',
      clearProps: 'transform'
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
