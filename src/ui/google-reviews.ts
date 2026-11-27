import { bindReviewLightbox } from './review-lightbox';

export interface GoogleReview {
  reviewId?: string;
  authorName: string;
  authorUri?: string;
  authorPhoto?: string;
  guideBadge?: string;
  rating: number;
  text: string;
  relativeTime?: string;
  publishTime?: string;
}

export interface GoogleReviewsPayload {
  verified: boolean;
  rating?: number | null;
  userRatingCount?: number;
  reviews: GoogleReview[];
}

const AVATAR_COLORS = ['#12261c', '#2e5a3e', '#3d6b22', '#7c4a2d', '#1e3a2f'];
const STAR_PATH = 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z';

function createEl<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

function createSvgEl(tag: string, attrs: Record<string, string | number>): SVGElement {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

function buildReviewCard(rev: GoogleReview, index: number, isCompact: boolean): HTMLElement {
  const card = createEl('article', isCompact ? 'review-card review-card--compact' : 'review-card');
  card.dataset.author = rev.authorName;
  card.dataset.time = rev.relativeTime || 'Avaliação no Google Maps';
  card.dataset.fullText = rev.text;

  const top = createEl('div', 'gmaps-card-top');
  const wrap = createEl('div', 'gmaps-author-wrap');
  const makeFallback = (): HTMLElement => {
    const fb = createEl('span', 'gmaps-avatar-fallback', (rev.authorName || 'A').trim().charAt(0).toUpperCase());
    fb.style.backgroundColor = AVATAR_COLORS[index % AVATAR_COLORS.length];
    return fb;
  };

  if (rev.authorPhoto && rev.authorPhoto.includes('lh3.googleusercontent.com')) {
    const img = createEl('img', 'gmaps-avatar');
    img.src = rev.authorPhoto;
    img.alt = `Foto de ${rev.authorName}`;
    img.width = 36;
    img.height = 36;
    img.loading = 'lazy';
    img.referrerPolicy = 'no-referrer';
    img.addEventListener('error', () => img.replaceWith(makeFallback()), { once: true });
    wrap.appendChild(img);
  } else {
    wrap.appendChild(makeFallback());
  }

  const meta = createEl('div', 'gmaps-author-meta');
  meta.append(
    createEl('span', 'gmaps-author-name', rev.authorName),
    createEl('span', 'gmaps-author-sub', rev.guideBadge || 'Avaliação no Google Maps')
  );
  wrap.appendChild(meta);

  const dots = createSvgEl('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: '#4f5d53', 'aria-hidden': 'true' });
  [5, 12, 19].forEach((cy) => dots.appendChild(createSvgEl('circle', { cx: 12, cy, r: 1.8 })));
  top.append(wrap, dots);

  const row = createEl('div', 'gmaps-rating-row');
  const stars = createEl('span', 'gmaps-stars');
  stars.setAttribute('aria-label', '5 estrelas');
  for (let i = 0; i < 5; i += 1) {
    const star = createSvgEl('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: '#FBBC04', 'aria-hidden': 'true' });
    star.appendChild(createSvgEl('path', { d: STAR_PATH }));
    stars.appendChild(star);
  }
  row.append(stars, createEl('span', 'gmaps-time', rev.relativeTime || 'Recente no Google'));
  card.append(top, row, createEl('p', 'gmaps-text', rev.text));
  return card;
}

function populateTrack(track: HTMLElement, items: GoogleReview[], isCompact: boolean): void {
  track.replaceChildren();
  const repeatCount = Math.max(1, Math.ceil(6 / Math.max(1, items.length)));
  const unit: GoogleReview[] = [];
  for (let i = 0; i < repeatCount; i += 1) unit.push(...items);

  unit.forEach((rev, i) => track.appendChild(buildReviewCard(rev, i, isCompact)));
  unit.forEach((rev, i) => {
    const clone = buildReviewCard(rev, i, isCompact);
    clone.setAttribute('aria-hidden', 'true');
    clone.dataset.clone = 'true';
    track.appendChild(clone);
  });
}

function initMarqueeFallback(root: Document | HTMLElement): void {
  root.querySelectorAll<HTMLElement>('.marquee-track').forEach((track) => {
    if (track.dataset.rafBound) return;
    track.dataset.rafBound = 'true';
    let paused = false;
    track.addEventListener('mouseenter', () => { paused = true; });
    track.addEventListener('mouseleave', () => { paused = false; });

    setTimeout(() => {
      const st = window.getComputedStyle(track);
      const isLtr = Boolean(track.closest('.marquee-ltr'));
      if (st.animationDuration !== '0.01ms' && st.animationName !== 'none') return;
      const half = track.scrollWidth / 2;
      let offset = isLtr ? -half : 0;
      let last = performance.now();
      const step = (now: number): void => {
        const dt = Math.min((now - last) / 1000, 0.1);
        last = now;
        if (!paused && half > 0) {
          offset = isLtr ? (offset + 52 * dt >= 0 ? -half : offset + 52 * dt) : (Math.abs(offset - 52 * dt) >= half ? 0 : offset - 52 * dt);
          track.style.transform = `translate3d(${offset.toFixed(1)}px, 0, 0)`;
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, 350);
  });
}

export async function hydrateGoogleReviews(): Promise<void> {
  const sections = document.querySelectorAll<HTMLElement>('[data-google-reviews]');
  if (!sections.length) return;

  let payload: GoogleReviewsPayload | null = null;
  for (const url of ['/api/google-reviews', '/data/google-reviews.json']) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        const json = (await res.json()) as GoogleReviewsPayload;
        if (json?.verified && Array.isArray(json.reviews) && json.reviews.length > 0) {
          payload = json;
          break;
        }
      }
    } catch { /* fallback local JSON */ }
  }

  sections.forEach((section) => {
    const limit = Number(section.getAttribute('data-max-reviews') || '20');
    const isSingle = section.getAttribute('data-reviews-layout') === 'single';
    const fiveStars = (payload?.reviews || []).filter((r) => r.rating === 5 && Boolean(r.text?.trim())).slice(0, limit);
    if (!payload?.verified || !fiveStars.length) { section.hidden = true; return; }

    const badge = section.querySelector<HTMLElement>('[data-reviews-badge]');
    if (badge && payload.rating && payload.userRatingCount) {
      badge.textContent = `Avaliações Google · ${Number(payload.rating).toFixed(1).replace('.', ',')} ★ (${payload.userRatingCount} no Google)`;
    }

    const marqueeBox = section.querySelector<HTMLElement>('.testimonials-marquee-container, .marquee-single');
    const staticGrid = section.querySelector<HTMLElement>('[data-reviews-static]');
    const row1 = section.querySelector<HTMLElement>('[data-reviews-row="1"]');
    const row2 = section.querySelector<HTMLElement>('[data-reviews-row="2"]');
    const row2Box = row2?.closest<HTMLElement>('.marquee-row');

    if (isSingle ? fiveStars.length <= 2 : fiveStars.length <= 3) {
      if (marqueeBox) marqueeBox.hidden = true;
      if (staticGrid) { staticGrid.hidden = false; staticGrid.replaceChildren(...fiveStars.map((r, i) => buildReviewCard(r, i, isSingle))); }
    } else if (isSingle && row1) {
      if (staticGrid) staticGrid.hidden = true;
      if (marqueeBox) marqueeBox.hidden = false;
      if (row2Box) row2Box.hidden = true;
      populateTrack(row1, fiveStars, true);
    } else if (row1 && row2) {
      if (staticGrid) staticGrid.hidden = true;
      if (marqueeBox) marqueeBox.hidden = false;
      if (row2Box) row2Box.hidden = false;
      const splitAt = fiveStars.length >= 6 ? Math.ceil(fiveStars.length / 2) : 2;
      populateTrack(row1, fiveStars.length >= 6 ? fiveStars.slice(0, splitAt) : fiveStars, false);
      populateTrack(row2, fiveStars.length >= 6 ? fiveStars.slice(splitAt) : [...fiveStars.slice(splitAt), ...fiveStars.slice(0, splitAt)], false);
    }

    section.hidden = false;
    bindReviewLightbox(section);
    initMarqueeFallback(section);
  });
}
