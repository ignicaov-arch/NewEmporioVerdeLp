import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function animateCounter(el: HTMLElement): void {
  const target = Number(el.dataset.ate || '0');
  const decimals = Number(el.dataset.decimals || '0');
  const prefix = el.dataset.prefix || '';
  const suffix = el.dataset.suffix || '';
  const state = { value: 0 };

  gsap.to(state, {
    value: target,
    duration: 1.5,
    ease: 'power3.out',
    onUpdate: () => {
      const formatted =
        decimals > 0
          ? state.value.toFixed(decimals).replace('.', ',')
          : Math.round(state.value).toLocaleString('pt-BR');
      el.textContent = `${prefix}${formatted}${suffix}`;
    }
  });
}

export function initHomeMotion(): () => void {
  const ctx = gsap.context(() => {
    const topo = document.getElementById('topo');
    const hero = document.getElementById('inicio');
    const updateHeader = (): void => {
      if (!topo || !hero) return;
      topo.classList.toggle('is-rolou', window.scrollY > hero.offsetHeight - 100);
    };
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
    window.addEventListener('resize', updateHeader, { passive: true });

    gsap.to('.hero__foto img', {
      yPercent: 12,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 0.6
      }
    });

    gsap.to('.data__foto img', {
      yPercent: 10,
      ease: 'none',
      scrollTrigger: {
        trigger: '.data',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.6
      }
    });

    document.querySelectorAll<HTMLElement>('.revela').forEach((el, index) => {
      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: 0.85,
        delay: (index % 3) * 0.06,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          once: true
        },
        onStart: () => {
          el.classList.add('is-visivel');
        }
      });
    });

    const statsList = document.querySelector<HTMLElement>('.sobre__numeros');
    if (statsList) {
      ScrollTrigger.create({
        trigger: statsList,
        start: 'top 88%',
        once: true,
        onEnter: () => {
          statsList.querySelectorAll<HTMLElement>('.conta').forEach(animateCounter);
        }
      });
    }
  }, document.body);

  return () => {
    ctx.revert();
  };
}
