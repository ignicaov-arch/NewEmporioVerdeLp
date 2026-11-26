import { describe, expect, it } from 'vitest';
import { getStoreStatus } from '../src/domain/hours';

describe('Store Opening Hours (America/Sao_Paulo)', () => {
  it('indica aberto em dia util dentro de 08:00-18:00', () => {
    const status = getStoreStatus(new Date('2026-11-26T14:30:00-03:00'));
    expect(status.isOpen).toBe(true);
    expect(status.label).toBe('Aberto agora');
  });

  it('indica fechado antes de abrir e apos 18:00 em dia util', () => {
    const early = getStoreStatus(new Date('2026-11-26T07:15:00-03:00'));
    expect(early.isOpen).toBe(false);
    expect(early.label).toBe('Abre às 08:00');

    const fridayNight = getStoreStatus(new Date('2026-11-27T19:00:00-03:00'));
    expect(fridayNight.isOpen).toBe(false);
    expect(fridayNight.detail).toContain('sábado');
  });

  it('respeita horario reduzido de sabado (08:00-12:00)', () => {
    const satOpen = getStoreStatus(new Date('2026-11-28T10:30:00-03:00'));
    expect(satOpen.isOpen).toBe(true);

    const satEarly = getStoreStatus(new Date('2026-11-28T07:30:00-03:00'));
    expect(satEarly.isOpen).toBe(false);

    const satClosed = getStoreStatus(new Date('2026-11-28T14:00:00-03:00'));
    expect(satClosed.isOpen).toBe(false);
    expect(satClosed.detail).toContain('segunda');
  });

  it('marca domingo como fechado', () => {
    const sunday = getStoreStatus(new Date('2026-11-29T11:00:00-03:00'));
    expect(sunday.isOpen).toBe(false);
    expect(sunday.label).toContain('domingos');
  });
});
