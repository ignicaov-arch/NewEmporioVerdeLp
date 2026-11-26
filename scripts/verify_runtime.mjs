import { spawn } from 'child_process';
import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:4173';

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Preview nao respondeu em ${url}`);
}

async function launchBrowser() {
  for (const opts of [{ headless: true }, { headless: true, channel: 'msedge' }, { headless: true, channel: 'chrome' }]) {
    try {
      return await chromium.launch(opts);
    } catch {
      // try next channel
    }
  }
  throw new Error('Nenhum navegador Chromium/Edge/Chrome disponivel para Playwright');
}

async function verifyLenisOnRoute(browser, route) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle' });

  const lenisInit = await page.evaluate(() => ({
    hasClass: document.documentElement.classList.contains('lenis'),
    prefersReduced: window.__lenis?.prefersReducedMotion
  }));
  if (!lenisInit.hasClass || lenisInit.prefersReduced !== false) {
    throw new Error(`Lenis mal inicializado em ${route}: ${JSON.stringify(lenisInit)}`);
  }

  await page.mouse.wheel(0, 640);
  await page.waitForTimeout(80);
  const midState = await page.evaluate(() => ({
    yMid: window.scrollY,
    isSmooth: window.__lenis?.isSmooth === true,
    hasSmoothClass: document.documentElement.classList.contains('lenis-smooth')
  }));
  await page.waitForTimeout(450);
  const yEnd = await page.evaluate(() => window.scrollY);

  if (!midState.isSmooth || !midState.hasSmoothClass || !(midState.yMid > 0 && yEnd > midState.yMid)) {
    throw new Error(`Inercia Lenis falhou em ${route}: ${JSON.stringify({ ...midState, yEnd })}`);
  }

  const brokenImgs = await page.evaluate(() =>
    Array.from(document.querySelectorAll('img'))
      .filter((img) => img.loading !== 'lazy' && img.naturalWidth === 0)
      .map((img) => img.src)
  );
  if (brokenImgs.length > 0) {
    throw new Error(`Imagens quebradas em ${route}: ${brokenImgs.join(', ')}`);
  }
  if (errors.length > 0) {
    throw new Error(`Erros console em ${route}: ${errors.join(' | ')}`);
  }
  await context.close();
  console.log(`[OK] Lenis 144Hz reducedMotion=${route}: yMid=${Math.round(midState.yMid)}, yEnd=${Math.round(yEnd)}`);
}

async function verifyBreakpointsAndForm(browser) {
  const sizes = [
    [375, 812],
    [768, 1024],
    [1024, 768],
    [1440, 900],
    [1920, 1080]
  ];
  for (const route of ['/', '/linkbio']) {
    for (const [width, height] of sizes) {
      const ctx = await browser.newContext({ viewport: { width, height } });
      const page = await ctx.newPage();
      await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      if (overflow) {
        throw new Error(`Estouro horizontal em ${route} (${width}x${height})`);
      }
      if (route === '/' && width === 375) {
        const minFont = await page.evaluate(() =>
          Math.min(
            ...Array.from(document.querySelectorAll('#consulta input, #consulta select')).map((el) =>
              parseFloat(getComputedStyle(el).fontSize)
            )
          )
        );
        if (minFont < 16) {
          throw new Error(`Input com fonte < 16px no mobile: ${minFont}px`);
        }
      }
      await ctx.close();
    }
  }

  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.locator('#consulta button[type="submit"]').click();
  const errText = await page.locator('#consulta-feedback').innerText();
  if (!errText.includes('Selecione')) {
    throw new Error(`Validacao vazia falhou: ${errText}`);
  }
  await page.selectOption('#campo-servico', 'mudas e vasos na loja');
  await page.fill('#campo-nome', 'Ricardo Silva');
  await page.fill('#campo-local', 'Centro');
  await page.evaluate(() => {
    window.open = () => null;
  });
  await page.locator('#consulta button[type="submit"]').click();
  const okText = await page.locator('#consulta-feedback').innerText();
  if (!okText.includes('WhatsApp')) {
    throw new Error(`Envio valido falhou: ${okText}`);
  }
  await ctx.close();
  console.log('[OK] 5 breakpoints (375..1920), iOS font>=16px e formulario ponta a ponta validados.');
}

async function main() {
  const srv = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', '4173', '--strictPort', '--host', '127.0.0.1'], {
    stdio: 'ignore'
  });
  try {
    await waitForServer(`${BASE}/`);
    const browser = await launchBrowser();
    try {
      await verifyLenisOnRoute(browser, '/');
      await verifyLenisOnRoute(browser, '/linkbio');
      await verifyBreakpointsAndForm(browser);
    } finally {
      await browser.close();
    }
  } finally {
    srv.kill('SIGTERM');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
