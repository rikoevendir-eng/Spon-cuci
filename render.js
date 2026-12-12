// Render index.html menjadi final.mp4 (1080x1920, 30 fps)
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), { once } = require('events');
const FPS = 30, out = path.join(__dirname, 'out');

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
  page.on('pageerror', e => { console.error('ERROR HALAMAN:', e.message); process.exit(1); });
  // pakai three.js r128 dari node_modules supaya render tidak bergantung pada CDN
  await page.route('**/three.min.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(require.resolve('three/build/three.min.js')) }));
  await page.goto('file://' + path.join(__dirname, 'index.html'));
  await page.evaluate(() => window.ready);
  const dur = await page.evaluate(() => FK.DUR);

  if (process.argv[2] === 'stills') {
    for (const t of process.argv.slice(3).map(Number)) {
      const url = await page.evaluate(t => (FK.frameAt(t), FK.canvas.toDataURL('image/jpeg', 0.85)), t);
      fs.writeFileSync(path.join(out, `s_${String(Math.round(t * 10)).padStart(4, '0')}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
    }
    return browser.close();
  }

  console.log('Membuat efek suara...');
  fs.writeFileSync(path.join(out, 'sfx.wav'), Buffer.from(await page.evaluate(() => FK.renderSfxWav()), 'base64'));

  const silent = path.join(out, 'video.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
  const total = Math.floor(dur * FPS), t0 = Date.now();
  for (let i = 0; i < total; i++) {
    const url = await page.evaluate(t => (FK.frameAt(t), FK.canvas.toDataURL('image/jpeg', 0.92)), i / FPS);
    if (!ff.stdin.write(Buffer.from(url.split(',')[1], 'base64'))) await once(ff.stdin, 'drain');
    if (i % 150 === 0) console.log(`frame ${i}/${total}  (${((Date.now() - t0) / 1000).toFixed(0)} detik)`);
  }
  ff.stdin.end();
  const [code] = await once(ff, 'close');
  if (code !== 0) throw new Error('ffmpeg gagal');
  await browser.close();

  // suara narator penuh, efek suara di bawahnya
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-i', path.join(__dirname, 'voice.mp3'), '-i', path.join(out, 'sfx.wav'),
    '-filter_complex', '[1:a]aresample=48000[v];[2:a]aresample=48000[s];[v][s]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.95[a]',
    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', path.join(out, 'final.mp4')], { stdio: 'inherit' });
  console.log('SELESAI -> out/final.mp4');
})().catch(e => { console.error(e); process.exit(1); });
