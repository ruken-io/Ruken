// Checks the Gamepad help picture on every page that shows it, at the 4 gallery sizes, and exits 1 on any fault:
// every leader ends on a dot on its part, on another leader, or under its label; no label covers the pad or another
// label; every label stays inside its card. Run from anywhere: node docs/mockups/player/tools/gamepad-check.cjs
// (needs Playwright with Chromium, as in the cloud containers).
const { chromium } = require('playwright');
const { join } = require('node:path');
const STATES = [['feed-a-reels', 'fresh.pad.padhelp'], ['game', 'ruken.pad.padhelp'], ['game', 'ruken.viewing.pad.padhelp'], ['join', 'join.pad.padhelp'], ['join', 'pay.pad.padhelp'], ['join', 'done.pad.padhelp'], ['profile', 'maker.lbig.pad.padhelp']];
const SIZES = [[820, 1180], [360, 640], [844, 390], [1440, 900]];
const dir = join(__dirname, '..');

(async () => {
  const b = await chromium.launch();
  let faults = 0;
  for (const [w, h] of SIZES) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    for (const [page, hash] of STATES) {
      await p.goto(`file://${dir}/${page}.html#${hash}`);
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(300);
      const found = await p.evaluate(() => {
        const out = [], fig = document.querySelector('#padhelp .pfig'), svg = fig.querySelector('.pdraw');
        const m = svg.getScreenCTM(), pt = (x, y) => { const q = new DOMPoint(x, y).matrixTransform(m); return [q.x, q.y]; };
        const labels = [...fig.querySelectorAll('.pl')].filter((l) => l.getClientRects().length).map((l) => ({ job: l.dataset.job, r: l.getBoundingClientRect() }));
        const inR = ([x, y], r, pad = 0) => x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
        const hit = (a, c) => a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom;
        const dots = [...svg.querySelectorAll('.gp-pin circle')].map((c) => pt(+c.getAttribute('cx'), +c.getAttribute('cy')));
        const segs = [], ends = [];
        svg.querySelectorAll('.gp-lead path').forEach((path) => {
          const subs = path.getAttribute('d').split('M').filter(Boolean).map((s) => s.split('L').map((xy) => pt(...xy.trim().split(/\s+/).map(Number))));
          subs.forEach((s) => { for (let i = 1; i < s.length; i++) segs.push([s[i - 1], s[i]]); ends.push(s[0], s[s.length - 1]); });
        });
        const onSeg = ([x, y], [[ax, ay], [bx, by]]) => {
          const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)) : 0;
          return Math.hypot(ax + t * dx - x, ay + t * dy - y) < 0.6 && !(t === 0 || t === 1);
        };
        ends.forEach((e) => {
          if (dots.some((d) => Math.hypot(d[0] - e[0], d[1] - e[1]) < 1)) return;
          if (labels.some((l) => inR(e, l.r, -1))) return;
          if (segs.some((s) => onSeg(e, s))) return;
          out.push(`leader ends in the air at ${e.map(Math.round)}`);
        });
        const art = [...svg.querySelectorAll('[data-part], [filter]')].map((g) => g.getBoundingClientRect());
        const card = document.querySelector('#padhelp').getBoundingClientRect();
        labels.forEach((l, i) => {
          if (art.some((a) => hit(l.r, a))) out.push(`label ${l.job} covers the pad`);
          labels.slice(i + 1).forEach((o) => { if (hit(l.r, o.r)) out.push(`labels ${l.job} and ${o.job} overlap`); });
          if (l.r.left < card.left + 8 || l.r.right > card.right - 8) out.push(`label ${l.job} leaves the card`);
        });
        return out;
      });
      for (const f of found) { console.log(`${page}#${hash} ${w}x${h}: ${f}`); faults++; }
    }
    await p.close();
  }
  await b.close();
  console.log(faults ? `gamepad check: ${faults} faults` : 'gamepad check: 0 faults');
  process.exit(faults ? 1 : 0);
})();
