import {
  CONSENT_STORAGE_KEY,
  createConsent,
  parseConsent,
  serializeConsent,
  type ConsentPreferences
} from '../domain/consent';

function saveAndApply(prefs: ConsentPreferences): void {
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, serializeConsent(prefs));
  } catch {
    // Armazenamento indisponivel em modo restrito
  }
  document.documentElement.dataset.consentPreferences = String(prefs.preferences);
  document.documentElement.dataset.consentAnalytics = String(prefs.analytics);
  document.documentElement.dataset.consentMarketing = String(prefs.marketing);
}

export function initCookieConsent(): void {
  const banner = document.getElementById('cookie-banner');
  const modal = document.getElementById('cookie-modal');
  if (!banner || !modal) return;

  const prefCheck = document.getElementById('consent-pref') as HTMLInputElement | null;
  const analyticsCheck = document.getElementById('consent-analytics') as HTMLInputElement | null;
  const marketingCheck = document.getElementById('consent-marketing') as HTMLInputElement | null;

  const syncCheckboxes = (prefs: ConsentPreferences | null): void => {
    if (prefCheck) prefCheck.checked = Boolean(prefs?.preferences);
    if (analyticsCheck) analyticsCheck.checked = Boolean(prefs?.analytics);
    if (marketingCheck) marketingCheck.checked = Boolean(prefs?.marketing);
  };

  const closeModal = (): void => {
    modal.setAttribute('hidden', '');
    window.__lenis?.start();
  };

  const openModal = (): void => {
    let saved: ConsentPreferences | null = null;
    try {
      saved = parseConsent(window.localStorage.getItem(CONSENT_STORAGE_KEY));
    } catch {
      saved = null;
    }
    syncCheckboxes(saved);
    modal.removeAttribute('hidden');
    window.__lenis?.stop();
  };

  let existing: ConsentPreferences | null = null;
  try {
    existing = parseConsent(window.localStorage.getItem(CONSENT_STORAGE_KEY));
  } catch {
    existing = null;
  }

  if (existing) {
    saveAndApply(existing);
    banner.setAttribute('hidden', '');
  } else {
    banner.removeAttribute('hidden');
  }

  const acceptAll = (): void => {
    saveAndApply(createConsent({ preferences: true, analytics: true, marketing: true }));
    banner.setAttribute('hidden', '');
    closeModal();
  };

  const rejectOptional = (): void => {
    saveAndApply(createConsent({ preferences: false, analytics: false, marketing: false }));
    banner.setAttribute('hidden', '');
    closeModal();
  };

  document.getElementById('cookie-accept-all')?.addEventListener('click', acceptAll);
  document.getElementById('cookie-reject-all')?.addEventListener('click', rejectOptional);
  document.getElementById('cookie-open-settings')?.addEventListener('click', openModal);
  document.getElementById('cookie-modal-accept')?.addEventListener('click', acceptAll);
  document.getElementById('cookie-modal-reject')?.addEventListener('click', rejectOptional);
  document.getElementById('cookie-modal-close')?.addEventListener('click', closeModal);

  document.getElementById('cookie-modal-save')?.addEventListener('click', () => {
    saveAndApply(
      createConsent({
        preferences: Boolean(prefCheck?.checked),
        analytics: Boolean(analyticsCheck?.checked),
        marketing: Boolean(marketingCheck?.checked)
      })
    );
    banner.setAttribute('hidden', '');
    closeModal();
  });

  document.querySelectorAll('[data-open-cookies]').forEach((btn) => {
    btn.addEventListener('click', openModal);
  });

  modal.addEventListener('click', (event: MouseEvent) => {
    if (event.target === modal) closeModal();
  });

  document.addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.key === 'Escape' && !modal.hasAttribute('hidden')) closeModal();
  });
}
