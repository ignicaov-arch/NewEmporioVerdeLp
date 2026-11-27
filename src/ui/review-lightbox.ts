function makeRichLine<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  text: string,
  styleProps?: Partial<CSSStyleDeclaration>
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.textContent = text;
  if (styleProps) Object.assign(node.style, styleProps);
  return node;
}

export function bindReviewLightbox(root: Document | HTMLElement): void {
  const modal = document.getElementById('reviewLightbox');
  const modalRich = document.getElementById('reviewLightboxRich');
  const modalCard = modal?.querySelector<HTMLElement>('.review-lightbox-card');
  if (modalCard) modalCard.dataset.lenisPrevent = 'true';

  const closeModal = (): void => {
    if (!modal) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  const openModal = (card: HTMLElement): void => {
    if (!modal || !modalRich) return;
    const tm = makeRichLine('small', card.dataset.time || 'Avaliação no Google Maps', { color: '#4f5d53' });
    const txt = makeRichLine('p', card.dataset.fullText || '', { margin: '0' });
    modalRich.replaceChildren(
      makeRichLine('strong', card.dataset.author || 'Cliente Google'),
      tm,
      txt
    );
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  if (modal && !modal.dataset.bound) {
    modal.dataset.bound = 'true';
    document.getElementById('reviewLightboxClose')?.addEventListener('click', closeModal);
    document.getElementById('reviewLightboxBackdrop')?.addEventListener('click', closeModal);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
    });
  }

  root.querySelectorAll<HTMLElement>('.review-card').forEach((card) => {
    if (card.dataset.bound) return;
    card.dataset.bound = 'true';
    let timer: ReturnType<typeof setTimeout> | null = null;
    let sx = 0;
    let sy = 0;
    let held = false;

    card.addEventListener('click', () => {
      if (held) { held = false; return; }
      openModal(card);
    });
    card.addEventListener('touchstart', (e) => {
      const t = e.touches[0];
      if (!t) return;
      sx = t.clientX;
      sy = t.clientY;
      held = false;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => { held = true; openModal(card); }, 450);
    }, { passive: true });
    card.addEventListener('touchmove', (e) => {
      const t = e.touches[0];
      if (!t) return;
      if (Math.abs(t.clientX - sx) > 10 || Math.abs(t.clientY - sy) > 10) {
        if (timer) clearTimeout(timer);
      }
    }, { passive: true });
    const clearTouch = (): void => { if (timer) clearTimeout(timer); };
    card.addEventListener('touchend', clearTouch, { passive: true });
    card.addEventListener('touchcancel', clearTouch, { passive: true });
  });
}
