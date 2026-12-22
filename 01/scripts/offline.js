// Generate one portable HTML file. Nothing needs to be fetched from a file:// page.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => readFileSync(resolve(root, path), 'utf8');
const encode = (type, bytes) => 'data:' + type + ';base64,' + bytes.toString('base64');
const asset = (name, type) => encode(type, readFileSync(resolve(root, 'assets', name)));

// Preserve ES module scope while replacing relative imports with embedded modules.
function moduleURL(file) {
  const source = read(file).replace(/from '([.][^']+\.js)'/g, (_, path) => {
    return "from '" + moduleURL(resolve(root, dirname(file), path)) + "'";
  });
  return encode('text/javascript', Buffer.from(source));
}

const catalog = JSON.parse(read('catalog.json'));
const snapshot = existsSync(resolve(root, 'ratings.local.json')) ? JSON.parse(read('ratings.local.json')) : null;
const images = { 'god-emperor': asset('god-emperor.webp', 'image/webp') };
for (const [id, movie] of Object.entries(catalog.titles)) {
  const wide = (movie.backdrop || (id === 'loki' ? 'loki-show' : id)) + '-wide';
  for (const key of [movie.cover || id, wide]) images[key] ??= asset(key + '.jpg', 'image/jpeg');
}

const data = JSON.stringify({ catalog, snapshot, images }).replaceAll('<', '\\u003c');
const css = read('style.css').replace('assets/barlow-condensed.ttf', asset('barlow-condensed.ttf', 'font/ttf'));
const boot = `<script>
  globalThis.offlinePlanner = ${data};
  // Keep the large image strings out of the DOM when rebuilding search results.
  const images = globalThis.offlinePlanner.images;
  for (const key of Object.keys(images)) {
    const binary = atob(images[key].split(',')[1]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const type = images[key].slice(5, images[key].indexOf(';'));
    images[key] = URL.createObjectURL(new Blob([bytes], {type}));
  }
</script>
<script type="module" src="${moduleURL('app.js')}"></script>`;
const html = read('index.html')
  .replaceAll('assets/marvel.svg', asset('marvel.svg', 'image/svg+xml'))
  .replace('assets/home-mobile.jpg', asset('home-mobile.jpg', 'image/jpeg'))
  .replace('assets/home-ensemble.jpg', asset('home-ensemble.jpg', 'image/jpeg'))
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>' + css + '</style>')
  .replace(/<script type="module" id="boot">[\s\S]*?<\/script>/, () => boot);

if (!html.includes('globalThis.offlinePlanner =') || html.includes('assets/')) {
  throw new Error('Incomplete offline build. Check the HTML template and asset paths.');
}
writeFileSync(resolve(root, 'Marvel Watch Planner.html'), html);
console.log('Built Marvel Watch Planner.html with', Object.keys(images).length, 'poster and backdrop images.');
