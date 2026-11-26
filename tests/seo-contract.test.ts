import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { BIO_LINKS, BUSINESS } from '../src/data/business';

const HTML_PAGES = [
  'index.html',
  'linkbio/index.html',
  'privacidade/index.html',
  'termos/index.html',
  '404.html'
];

const FORBIDDEN_REFS = [
  'Upward Academy',
  'Davi Moreira',
  'Luz de Domingo',
  'Cloudflare',
  'GitHub',
  'Lenis',
  'GSAP',
  'Vite',
  'VPS'
];

describe('SEO, GEO 2026 & Editorial Contract', () => {
  it('valida sintaxe JSON-LD @graph e ausencia de noindex em todas as paginas HTML', () => {
    for (const rel of HTML_PAGES) {
      const html = fs.readFileSync(path.resolve(rel), 'utf8');
      expect(html).not.toMatch(/noindex/i);
      const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
      expect(match, `${rel} precisa de JSON-LD`).toBeTruthy();
      const parsed = JSON.parse(match![1]);
      expect(Array.isArray(parsed['@graph'])).toBe(true);
    }
  });

  it('garante zero mencoes ao template anterior ou infraestrutura no HTML visivel', () => {
    for (const rel of HTML_PAGES) {
      const html = fs.readFileSync(path.resolve(rel), 'utf8');
      for (const forbidden of FORBIDDEN_REFS) {
        expect(html.toLowerCase()).not.toContain(forbidden.toLowerCase());
      }
    }
  });

  it('confirma arquivos publicos SEO e consistencia dos canais oficiais', () => {
    const robots = fs.readFileSync(path.resolve('public/robots.txt'), 'utf8');
    const sitemap = fs.readFileSync(path.resolve('public/sitemap.xml'), 'utf8');
    const llms = fs.readFileSync(path.resolve('public/llms.txt'), 'utf8');
    const redirects = fs.readFileSync(path.resolve('public/_redirects'), 'utf8');

    expect(robots).toContain('GPTBot');
    expect(robots).toContain('Sitemap: https://newemporioverdelp.pages.dev/sitemap.xml');
    expect(sitemap).toContain('https://newemporioverdelp.pages.dev/linkbio');
    expect(llms).toContain(BUSINESS.phoneDisplay);
    expect(redirects).not.toMatch(/^\s*\/\*\s+\/index\.html\s+200/m);
    expect(BIO_LINKS.length).toBeGreaterThanOrEqual(5);
  });
});
