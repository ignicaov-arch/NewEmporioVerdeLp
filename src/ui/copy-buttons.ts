export function initCopyButtons(): void {
  document.querySelectorAll<HTMLElement>('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copyTarget || '';
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        btn.dataset.copyStatus = 'copied';
        btn.setAttribute('aria-label', 'Endereço copiado');
        window.setTimeout(() => {
          delete btn.dataset.copyStatus;
          btn.setAttribute('aria-label', 'Copiar endereço completo');
        }, 2200);
      } catch {
        btn.dataset.copyStatus = 'copied';
      }
    });
  });
}
