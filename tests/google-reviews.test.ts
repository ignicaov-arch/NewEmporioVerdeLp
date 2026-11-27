import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { selectLatestFiveStarWindow, verifyExactBusinessMatch } from '../scripts/sync_google_reviews.mjs';

function makeReview(id: number, rating: number, daysAgo: number, text = `Avaliação real número ${id}`) {
  const publishTime = new Date(Date.UTC(2026, 10, 27 - daysAgo)).toISOString();
  return {
    reviewId: `rev-${id}`,
    authorName: `Cliente ${id}`,
    rating,
    text,
    relativeTime: `há ${daysAgo} dias`,
    publishTime
  };
}

describe('Google Reviews GMN 5 Estrelas (50 -> 20)', () => {
  it('mantem janela deslizante 50->20 ordenada por publishTime DESC filtrando apenas rating === 5', () => {
    const incoming = [
      ...Array.from({ length: 25 }, (_, i) => makeReview(i + 1, 5, i + 1)),
      makeReview(90, 4, 0, 'Bom atendimento 4 estrelas'),
      makeReview(91, 3, 2, 'Regular 3 estrelas'),
      makeReview(92, 5, 1, '   ')
    ];

    const { recentPool, fiveStarLatest } = selectLatestFiveStarWindow(incoming, [], {
      fetchLimit: 50,
      displayLimit: 20
    });

    expect(recentPool.length).toBe(28);
    expect(fiveStarLatest.length).toBe(20);
    expect(fiveStarLatest.every((r: { rating: number; text: string }) => r.rating === 5 && r.text.trim().length > 0)).toBe(true);
    expect(fiveStarLatest[0]?.reviewId).toBe('rev-1');

    const newerIncoming = [makeReview(200, 5, 0, 'Chegou hoje 5 estrelas!')];
    const rotated = selectLatestFiveStarWindow(newerIncoming, recentPool, {
      fetchLimit: 50,
      displayLimit: 20
    });
    expect(rotated.fiveStarLatest[0]?.reviewId).toBe('rev-200');
    expect(rotated.fiveStarLatest.length).toBe(20);
  });

  it('preserva contagem real menor que 20 sem inventar avaliacoes e trava homonimos', () => {
    const realFile = JSON.parse(fs.readFileSync(path.resolve('public/data/google-reviews.json'), 'utf8'));
    expect(realFile.verified).toBe(true);
    expect(realFile.reviews.length).toBeGreaterThanOrEqual(4);
    expect(realFile.reviews.length).toBeLessThanOrEqual(20);
    expect(realFile.reviews.every((r: { rating: number }) => r.rating === 5)).toBe(true);

    expect(
      verifyExactBusinessMatch(
        {
          displayName: { text: 'Empório Verde' },
          formattedAddress: 'R. Bahia, 694 - Santa Eugênia II, Lagoa da Prata - MG, 35593-156',
          nationalPhoneNumber: '(37) 99128-5523'
        },
        { nameToken: 'emporio verde', city: 'lagoa da prata', phoneDigits: '37991285523' }
      )
    ).toBe(true);

    expect(
      verifyExactBusinessMatch(
        {
          displayName: { text: 'Empório Verde Paisagismo' },
          formattedAddress: 'Av. Paulista, 100 - São Paulo - SP',
          nationalPhoneNumber: '(11) 99999-0000'
        },
        { nameToken: 'emporio verde', city: 'lagoa da prata', phoneDigits: '37991285523' }
      )
    ).toBe(false);
  });

  it('garante 2 faixas cruzadas no site e estritamente 1 faixa no linkbio', () => {
    const homeHtml = fs.readFileSync(path.resolve('index.html'), 'utf8');
    const bioHtml = fs.readFileSync(path.resolve('linkbio/index.html'), 'utf8');

    expect(homeHtml).toContain('data-google-reviews');
    expect(homeHtml).toContain('data-reviews-layout="dual"');
    expect(homeHtml).toContain('data-reviews-row="1"');
    expect(homeHtml).toContain('data-reviews-row="2"');
    expect(homeHtml).toContain('marquee-ltr');
    expect(homeHtml).toContain('marquee-rtl');

    expect(bioHtml).toContain('data-google-reviews');
    expect(bioHtml).toContain('data-reviews-layout="single"');
    expect(bioHtml).toContain('marquee-single');
    expect(bioHtml).toContain('data-reviews-row="1"');
    expect(bioHtml).not.toContain('data-reviews-row="2"');
    expect(bioHtml).not.toContain('data-reviews-layout="dual"');
    expect(bioHtml).not.toContain('marquee-ltr');
  });
});
