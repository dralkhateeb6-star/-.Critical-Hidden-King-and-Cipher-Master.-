// One-time helper: renders the app icon and splash source images from the CRITICAL
// emblem (assets/emblem.svg, taken as-is from the suite's start page).
// Run locally with Playwright, then: npx @capacitor/assets generate --android
// The generated Android resources are committed, so CI does not need this script.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const A = path.join(__dirname, '..', 'assets');
const svg = fs.readFileSync(path.join(A, 'emblem.svg'), 'utf8');
const fontCss = fs.readFileSync(path.join(__dirname, '..', 'web-extra', 'fonts', 'fonts.css'), 'utf8')
  .replace(/https:\/\/localhost\/fonts\//g, 'file://' + path.join(__dirname, '..', 'web-extra', 'fonts') + '/');
const NAVY = 'radial-gradient(ellipse 80% 70% at 50% 35%, #22386F 0%, #0E1A3A 55%, #0B1430 100%)';

function page(size, body, bg) {
  return `<!doctype html><html><head><style>${fontCss}
  html,body{margin:0;width:${size}px;height:${size}px;overflow:hidden;background:${bg}}
  .c{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center}
  h1{margin:0;font:700 ${Math.round(size * 0.075)}px 'Cinzel Decorative',serif;letter-spacing:${Math.round(size * 0.004)}px;
     background:linear-gradient(#FFF0C2 0%,#F0CC74 38%,#B98731 62%,#F3D58A 100%);-webkit-background-clip:text;color:transparent;
     filter:drop-shadow(0 ${size * 0.002}px ${size * 0.002}px rgba(0,0,0,.55))}
  </style></head><body><div class="c">${body}</div></body></html>`;
}
const emb = (w) => svg.replace('<svg ', `<svg width="${w}" height="${Math.round(w * 132 / 160)}" `);

(async () => {
  const b = await chromium.launch();
  const jobs = [
    ['icon-only.png', 1024, emb(820), NAVY],
    ['icon-foreground.png', 1024, emb(720), 'transparent'],
    ['icon-background.png', 1024, '', NAVY],
    ['splash.png', 2732, emb(820) + '<h1 style="margin-top:40px">CRITICAL</h1>', NAVY],
  ];
  for (const [name, size, body, bg] of jobs) {
    const p = await b.newPage({ viewport: { width: size, height: size } });
    await p.setContent(page(size, body, bg));
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(A, name), omitBackground: bg === 'transparent' });
    await p.close();
  }
  await b.close();
})();
