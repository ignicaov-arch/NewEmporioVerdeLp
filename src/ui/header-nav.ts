export function initHeaderNav(): void {
  const topo = document.getElementById('topo');
  const abrir = document.getElementById('abrir');
  const menu = document.getElementById('menu');
  if (!topo || !abrir || !menu) return;

  const setMenuState = (open: boolean): void => {
    topo.classList.toggle('is-aberto', open);
    abrir.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-locked', open);
    if (open) {
      window.__lenis?.stop();
    } else {
      window.__lenis?.start();
    }
  };

  abrir.addEventListener('click', () => {
    const nextOpen = !topo.classList.contains('is-aberto');
    setMenuState(nextOpen);
  });

  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuState(false));
  });

  document.addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.key === 'Escape' && topo.classList.contains('is-aberto')) {
      setMenuState(false);
    }
  });

  document.addEventListener('click', (event: MouseEvent) => {
    if (!topo.classList.contains('is-aberto')) return;
    if (!topo.contains(event.target as Node)) {
      setMenuState(false);
    }
  });
}
