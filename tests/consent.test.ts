import { describe, expect, it } from 'vitest';
import {
  createConsent,
  DEFAULT_CONSENT,
  parseConsent,
  serializeConsent
} from '../src/domain/consent';

describe('LGPD Consent Preferences', () => {
  it('mantem categorias opcionais desligadas por padrao', () => {
    expect(DEFAULT_CONSENT.essential).toBe(true);
    expect(DEFAULT_CONSENT.preferences).toBe(false);
    expect(DEFAULT_CONSENT.analytics).toBe(false);
    expect(DEFAULT_CONSENT.marketing).toBe(false);
  });

  it('serializa e restaura consentimento valido mantendo essential sempre true', () => {
    const fixedDate = new Date('2026-11-26T14:00:00.000Z');
    const created = createConsent({ analytics: true, marketing: false }, fixedDate);
    const json = serializeConsent(created);
    const parsed = parseConsent(json);
    expect(parsed).toEqual({
      essential: true,
      preferences: false,
      analytics: true,
      marketing: false,
      updatedAt: '2026-11-26T14:00:00.000Z'
    });
  });

  it('descarta payload invalido ou sem timestamp', () => {
    expect(parseConsent(null)).toBeNull();
    expect(parseConsent('{invalido')).toBeNull();
    expect(parseConsent(JSON.stringify({ analytics: true }))).toBeNull();
  });
});
