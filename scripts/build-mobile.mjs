import { cp, mkdir, readFile, writeFile, readdir, access } from 'node:fs/promises';
import { resolve, join, relative } from 'node:path';
import { build } from 'esbuild';

const root = resolve(import.meta.dirname, '..');
const output = join(root, 'www');
await mkdir(output, { recursive: true });
for (const name of ['index.html', 'reset-password.html', 'Admin', 'Doctor', 'Secretary', 'Javascript', 'css']) {
  await cp(join(root, name), join(output, name), { recursive: true });
}
let firebase = false;
try { await access(join(root, 'android/app/google-services.json')); firebase = true; } catch {}
await mkdir(join(output, 'mobile'), { recursive: true });
await build({ entryPoints: [join(root, 'mobile/supabase-entry.js')], bundle: true, outfile: join(output, 'mobile/supabase.js'), format: 'iife', minify: true });
await build({ stdin: { contents: "import './camera.js'; import './push.js'; import './print.js';", resolveDir: join(root, 'mobile') }, bundle: true, outfile: join(output, 'mobile/native.js'), format: 'iife', minify: true, define: { ENT_FIREBASE_CONFIGURED: String(firebase) } });
async function patchHtml(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name);
    if (entry.isDirectory()) { await patchHtml(file); continue; }
    if (!entry.name.endsWith('.html')) continue;
    const prefix = relative(dir, output).replaceAll('\\', '/') || '.';
    let html = await readFile(file, 'utf8');
    html = html.replace(/<script\b[^>]*src=["']https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js@2[^"']*["'][^>]*>\s*<\/script>/gi, `<script src="${prefix}/mobile/supabase.js" defer></script>`);
    html = html.replace('</head>', `<script src="${prefix}/mobile/native.js" defer></script>\n</head>`);
    await writeFile(file, html);
  }
}
await patchHtml(output);
console.log(`Mobile assets built; Firebase ${firebase ? 'enabled' : 'absent (local notifications)'}.`);
