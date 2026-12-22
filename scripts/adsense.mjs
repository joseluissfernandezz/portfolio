/* Activa AdSense con tu ID de editor:  node scripts/adsense.mjs pub-1234567890123456
   - ads.txt en la raíz
   - metaetiqueta de verificación en la portada, el CV, el blog y la privacidad
   - código de anuncios SOLO en los artículos (portada y CV quedan sin publicidad)
   Se puede ejecutar varias veces: sustituye el ID anterior. */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const id = (process.argv[2] || '').replace(/^ca-/, '');
if (!/^pub-\d{16}$/.test(id)) {
  console.error('Uso: node scripts/adsense.mjs pub-XXXXXXXXXXXXXXXX (16 cifras)');
  process.exit(1);
}
const root = fileURLToPath(new URL('../', import.meta.url));
const articles = readdirSync(root + 'blog').filter(f => f.endsWith('.html') && f !== 'index.html').map(f => 'blog/' + f);

for (const file of ['index.html', 'cv.html', 'privacidad.html', 'blog/index.html', ...articles]) {
  const ads = articles.includes(file)
    ? `  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-${id}" crossorigin="anonymous"></script>\n` : '';
  const html = readFileSync(root + file, 'utf8')
    .replace(/^.*(google-adsense-account|adsbygoogle\.js).*\r?\n/gm, '')
    .replace('</head>', `  <meta name="google-adsense-account" content="ca-${id}" />\n${ads}</head>`);
  writeFileSync(root + file, html);
}
writeFileSync(root + 'ads.txt', `google.com, ${id}, DIRECT, f08c47fec0942fa0\n`);
console.log(`AdSense preparado con ${id}: ads.txt, metaetiquetas y ${articles.length} artículos con anuncios.`);
