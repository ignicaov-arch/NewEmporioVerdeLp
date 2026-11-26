import { getStoreStatus } from '../domain/hours';
import { buildWhatsAppUrl } from '../domain/whatsapp';

export function bindSharedDom(): void {
  document.documentElement.classList.add('js');

  document.querySelectorAll<HTMLAnchorElement>('[data-whatsapp]').forEach((anchor) => {
    anchor.href = buildWhatsAppUrl(anchor.dataset.whatsapp);
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
  });

  const yearEl = document.getElementById('ano');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const statusText = document.getElementById('store-status-text');
  const statusDetail = document.getElementById('store-status-detail');
  const statusBadge = document.getElementById('store-status-badge');
  if (statusText || statusDetail || statusBadge) {
    const status = getStoreStatus();
    if (statusText) statusText.textContent = status.label;
    if (statusDetail) statusDetail.textContent = status.detail;
    if (statusBadge) statusBadge.dataset.open = String(status.isOpen);
  }
}
