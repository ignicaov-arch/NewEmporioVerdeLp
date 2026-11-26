import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const ARTIFACT_DIR = 'C:/Users/ricar/.gemini/antigravity/brain/f4670b33-158e-49ad-b36f-c1e85cf229bf';
const RAW_DIR = path.resolve('assets-raw');
const OUT_DIR = path.resolve('public/img');

const GENERATED_SPECS = [
  { out: 'hero-jardim', src: 'hero_jardim_v3_1795702718730.jpg', w: 1600, h: 900, wSm: 800, hSm: 450 },
  { out: 'obra-1-vasos', src: 'obra_1_vasos_1795702675265.jpg', w: 1200, h: 1800, wSm: 800, hSm: 1200 },
  { out: 'obra-2-paisagismo', src: 'obra_2_paisagismo_1795702675505.jpg', w: 1600, h: 1066, wSm: 800, hSm: 533 },
  { out: 'obra-3-flores', src: 'obra_3_flores_1795702674029.jpg', w: 1600, h: 1066, wSm: 800, hSm: 533 },
  { out: 'obra-4-interiores', src: 'obra_4_interiores_1795702685138.jpg', w: 1200, h: 1600, wSm: 800, hSm: 1067 },
  { out: 'obra-5-fazenda', src: 'obra_5_fazenda_1795702726766.jpg', w: 1600, h: 686, wSm: 800, hSm: 343 },
  { out: 'cta-folhas', src: 'hero_jardim_v2_1795702688690.jpg', w: 1600, h: 900, wSm: 800, hSm: 450, darkGrade: true }
];

const MAPS_SPECS = [
  {
    out: 'sobre-viveiro',
    url: 'https://lh3.googleusercontent.com/gps-cs-s/ANWiy9RlDKvcAootgH-otyHQ0-jaw-LtZA1XdVAqcaebK96Hn9kpIZk5HM18oruaONOPYXJl2ZcbNKEAk9PuAf8dAKRNoJlygxLBtqoL8IqslR9hocgtUTyelelL9yFKOiHvQtlWr8SoRg=s1600',
    w: 1200,
    h: 1600,
    wSm: 800,
    hSm: 1067
  },
  {
    out: 'obra-6-mudas',
    url: 'https://lh3.googleusercontent.com/gps-cs-s/ANWiy9SmpR63-I7skkjEjhleBWNFyegDiGcHQ-xPMUG2Y_R6HiWdy5EhWONFvJtOmZZHNoS8fTCy3lXwW_wO0r_wNgeNsJDL0KYBKfmhpy3g4UTtXDuD6xS2O4LAFTLQt_-dZe2Koevc=s1600',
    w: 1200,
    h: 1800,
    wSm: 800,
    hSm: 1200
  },
  {
    out: 'obra-7-folhagens',
    url: 'https://lh3.googleusercontent.com/gps-cs-s/ANWiy9QF3kKASI8y5wFzcLoAp9M6OaFbqg-Nx8_efK5HyS4uJwmgufgMCPv9vCPZ-C4vlXEJ52udFOLG12peGR0owWe4GdHD0FBdLZ3apKqtbdcmxejx2A-f4bHh1cILdWk5zb7-2rbF=s1600',
    w: 1600,
    h: 1066,
    wSm: 800,
    hSm: 533
  },
  {
    out: 'obra-8-bromelias',
    url: 'https://lh3.googleusercontent.com/gps-cs-s/ANWiy9SacYLVZDEnBSLcO9AI_JkeoWoj5ZsiaxPKMmNEf57axVtYyor9HUyhxR5GpL9N5JKb0fUVtO7mA5kKN8Xou1JduWKlY6yKEZg7vd1xoxU0zyCk6jbBfqyVjI6DVLfd_83RaLOq=s1600',
    w: 1200,
    h: 1800,
    wSm: 800,
    hSm: 1200
  }
];

async function convertPair(inputPathOrBuf, spec) {
  let base = sharp(inputPathOrBuf).rotate();
  if (spec.darkGrade) {
    base = base.modulate({ brightness: 0.62, saturation: 0.9 });
  }
  await base
    .clone()
    .resize(spec.w, spec.h, { fit: 'cover', position: 'centre' })
    .webp({ quality: 82 })
    .toFile(path.join(OUT_DIR, `${spec.out}.webp`));

  await base
    .clone()
    .resize(spec.wSm, spec.hSm, { fit: 'cover', position: 'centre' })
    .webp({ quality: 80 })
    .toFile(path.join(OUT_DIR, `${spec.out}-800.webp`));
}

async function run() {
  fs.mkdirSync(RAW_DIR, { recursive: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });

  for (const spec of GENERATED_SPECS) {
    const srcPath = path.join(ARTIFACT_DIR, spec.src);
    if (!fs.existsSync(srcPath)) {
      throw new Error(`Imagem gerada ausente: ${srcPath}`);
    }
    await convertPair(srcPath, spec);
  }

  for (const spec of MAPS_SPECS) {
    const res = await fetch(spec.url);
    if (!res.ok) {
      throw new Error(`Falha ao baixar foto real ${spec.out}: HTTP ${res.status}`);
    }
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(path.join(RAW_DIR, `${spec.out}.jpg`), buf);
    await convertPair(buf, spec);
  }

  await sharp(path.join(ARTIFACT_DIR, 'hero_jardim_v3_1795702718730.jpg'))
    .rotate()
    .resize(1200, 630, { fit: 'cover', position: 'centre' })
    .webp({ quality: 82 })
    .toFile(path.join(OUT_DIR, 'og-capa-1200x630.webp'));

  const favSvg = path.join(OUT_DIR, 'favicon.svg');
  await sharp(favSvg).resize(192, 192).png().toFile(path.join(OUT_DIR, 'icon-192.png'));
  await sharp(favSvg).resize(512, 512).png().toFile(path.join(OUT_DIR, 'icon-512.png'));

  fs.rmSync(RAW_DIR, { recursive: true, force: true });
  const produced = fs.readdirSync(OUT_DIR);
  console.log(`Otimizacao concluida: ${produced.length} arquivos em public/img/`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
