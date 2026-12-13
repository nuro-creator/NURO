// NURO posts — "نور على الفكرة" concept.
// Builds one HTML per post from POSTS and renders each to a 1080x1350 PNG.
// Run: node posts/build.js
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const W = 1080, H = 1350;
const OUT = path.join(__dirname, 'out');

// beam: polygon in % of the canvas (x y pairs), light source sits on its narrow end.
// word: the giant word revealed by the light. top: its vertical position (px).
const POSTS = [
  {
    id: '01-alfikra',
    word: 'الفكرة',
    top: 430,
    beam: '96% -4%, 104% 4%, 52% 100%, 6% 100%',
    line: ['الفكرة موجودة', 'ينقصها الضوء.'],
  },
  {
    id: '02-attafaseel',
    word: 'التفاصيل',
    top: 600,
    size: 270,
    right: 60,
    beam: '58% -4%, 70% -4%, 66% 100%, 18% 100%',
    line: ['الناس لا ترى الجهد', 'ترى التفاصيل.'],
  },
  {
    id: '03-ibda',
    word: 'ابدأ',
    top: 380,
    beam: '104% 30%, 104% 40%, -4% 92%, -4% 48%',
    line: ['لا تنتظر الوضوح الكامل.', 'الطريق يضيء وأنت تمشي.'],
  },
];

function beamMask(poly, blur) {
  const pts = poly.split(',').map(p => p.trim().split(/\s+/).map(v => parseFloat(v) * 10).join(',')).join(' ');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" preserveAspectRatio="none">
    <filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${blur}"/></filter>
    <polygon points="${pts}" fill="white" filter="url(#b)"/></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
}

function html(p) {
  const mask = beamMask(p.beam, 9);
  const air = beamMask(p.beam, 22);
  const src = p.beam.split(',').slice(0, 2).map(s => s.trim().split(/\s+/).map(parseFloat));
  const sx = Math.min(100, Math.max(0, (src[0][0] + src[1][0]) / 2));
  const sy = Math.min(100, Math.max(0, (src[0][1] + src[1][1]) / 2));
  return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<link rel="stylesheet" href="../fonts/fonts.css">
<style>
  :root{--ink:#0d0c0b;--shade:#262320;--light:#f3e6cf;--glow:#ffcf8a;}
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{width:${W}px;height:${H}px;background:var(--ink);overflow:hidden}
  .post{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:var(--ink)}
  .air{position:absolute;inset:0;-webkit-mask:${air} 0 0/100% 100% no-repeat;
       background:radial-gradient(circle at ${sx}% ${sy}%, rgba(255,214,150,.30), rgba(255,214,150,.10) 45%, rgba(255,214,150,.03) 90%)}
  .source{position:absolute;left:${sx}%;top:${sy}%;width:260px;height:260px;transform:translate(-50%,-50%);
       background:radial-gradient(circle, #fff6e6 0 6%, rgba(255,207,138,.55) 18%, rgba(255,207,138,0) 62%)}
  .word{position:absolute;top:${p.top}px;right:${p.right ?? -40}px;white-space:nowrap;
       font-family:Alexandria;font-weight:900;font-size:${p.size ?? 400}px;line-height:1.25;letter-spacing:0}
  .word.dim{color:var(--shade)}
  .lit{position:absolute;inset:0;-webkit-mask:${mask} 0 0/100% 100% no-repeat}
  .word.on{color:var(--light);text-shadow:0 0 60px rgba(255,207,138,.35)}
  .grain{position:absolute;inset:0;opacity:.07;mix-blend-mode:screen;
       background-image:url("data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><filter id="n"><feTurbulence baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/></filter><rect width="200" height="200" filter="url(#n)"/></svg>')}")}
  .line{position:absolute;right:96px;bottom:150px;font-family:'IBM Plex Sans Arabic';font-weight:600;
       font-size:50px;line-height:1.45;color:var(--light)}
  .line span{display:block}
  .line span+span{color:#b9ab95;font-weight:400}
  .mark{position:absolute;left:96px;bottom:160px;font-family:Alexandria;font-weight:300;
       font-size:30px;letter-spacing:.32em;color:#8a7f70;direction:ltr}
</style></head><body><div class="post">
  <div class="air"></div>
  <div class="word dim">${p.word}</div>
  <div class="lit"><div class="word on">${p.word}</div></div>
  <div class="source"></div>
  <div class="grain"></div>
  <div class="line">${p.line.map(l => `<span>${l}</span>`).join('')}</div>
  <div class="mark">NURO</div>
</div></body></html>`;
}

(async () => {
  fs.mkdirSync(path.join(__dirname, 'html'), { recursive: true });
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  for (const p of POSTS) {
    const file = path.join(__dirname, 'html', `${p.id}.html`);
    fs.writeFileSync(file, html(p));
    await page.goto('file://' + file);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(OUT, `${p.id}.png`) });
    console.log('rendered', p.id);
  }
  await browser.close();
})();
