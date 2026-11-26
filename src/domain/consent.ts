export interface ConsentPreferences {
  readonly essential: true;
  readonly preferences: boolean;
  readonly analytics: boolean;
  readonly marketing: boolean;
  readonly updatedAt: string;
}

export const CONSENT_STORAGE_KEY = 'ev_lgpd_consent_v1';

export const DEFAULT_CONSENT: ConsentPreferences = {
  essential: true,
  preferences: false,
  analytics: false,
  marketing: false,
  updatedAt: ''
};

export function createConsent(
  partial: Partial<Pick<ConsentPreferences, 'preferences' | 'analytics' | 'marketing'>>,
  now: Date = new Date()
): ConsentPreferences {
  return {
    essential: true,
    preferences: Boolean(partial.preferences),
    analytics: Boolean(partial.analytics),
    marketing: Boolean(partial.marketing),
    updatedAt: now.toISOString()
  };
}

export function parseConsent(raw: string | null): ConsentPreferences | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (typeof parsed !== 'object' || parsed === null) return null;
    if (typeof parsed.updatedAt !== 'string' || !parsed.updatedAt) return null;
    return {
      essential: true,
      preferences: Boolean(parsed.preferences),
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      updatedAt: parsed.updatedAt
    };
  } catch {
    return null;
  }
}

export function serializeConsent(prefs: ConsentPreferences): string {
  return JSON.stringify(prefs);
}
