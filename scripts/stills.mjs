// Renderiza quadros de verificação (em SEGUNDOS): node scripts/stills.mjs 2 10.5 95
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
import path from 'path';

const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const outDir = process.env.OUT ?? 'out/frames';
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const opts = fs.existsSync(browserExecutable) ? {browserExecutable} : {};
const composition = await selectComposition({serveUrl, id: process.env.COMP ?? 'EmTempos2026', ...opts});
const frames = process.argv.slice(2).map((s) => Math.min(composition.durationInFrames - 1, Math.round(Number(s) * 30)));
for (const frame of frames) {
  const output = `${outDir}/f${String(frame).padStart(4, '0')}.jpg`;
  await renderStill({serveUrl, composition, frame, output, imageFormat: 'jpeg', jpegQuality: 80, scale: 0.5, ...opts});
  console.log('ok', output);
}
