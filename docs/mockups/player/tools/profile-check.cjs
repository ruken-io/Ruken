// Checks the owner's two profile asks (2026-12-11 07:53 UTC) at the 4 gallery sizes and exits 1 on any fault:
// 1. Add work and the work viewer: every part of a button (icon, words, tick) sits inside the button, and no button
//    covers another button in the same picture tile ("phone has elements outside the button").
// 2. Your own page: the tab row shows on the first upright screen of a member's page (a maker or team page keeps its
//    chosen layout above the tabs), the private Library tab is first and picked, and the private
//    rows sit in it; other people never see the Library tab ("you have to scroll to see tabs").
// Run from anywhere: node docs/mockups/player/tools/profile-check.cjs (needs Playwright with Chromium).
const { chromium } = require('playwright');
const { join } = require('node:path');
const SIZES = [[820, 1180], [360, 640], [844, 390], [1440, 900]];
const CARDS = ['maker.lbig.mine.editp.eow.addwork', 'maker.lbig.mine.editp.eow.addwork.awvid', 'maker.lbig.mine.editp.eow.addwork.awlink',
  'maker.lbig.mine.editp.eow.addwork.awnoname', 'maker.lbig.mine.editp.eow.addwork.awfail', 'maker.lbig.tworks.wview', 'maker.lbig.tworks.wview.wvid',
  'maker.lbig.tworks.wview.wfail', 'maker.lbig.tworks.wview.wload'];
const MINE = ['player.mine', 'maker.lbig.mine', 'maker.llinks.mine', 'maker.lgrid.mine', 'team.mine'];
const OTHERS = ['player', 'maker.lbig', 'maker.llinks', 'maker.lgrid', 'team', 'team.viewer', 'player.p-leo'];
const file = `file://${join(__dirname, '..', 'profile.html')}`;

(async () => {
  const b = await chromium.launch();
  const faults = [];
  for (const [w, h] of SIZES) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    const open = async (hash) => { await p.goto(`${file}#${hash}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250); };
    for (const hash of CARDS) {
      await open(hash);
      const found = await p.evaluate(() => {
        const out = [], seen = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
        const aw = document.querySelector('#addworkp'), root = seen(aw) ? aw : document.querySelector('.wviewer');
        const btns = [...root.querySelectorAll('button')].filter(seen).filter((x) => !x.closest('.padbar, .padkeys, .nav, .top, .side'));
        for (const x of btns) {
          const r = x.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
          for (const k of x.querySelectorAll('*')) { if (!seen(k) || k.closest('.clip')) continue; const q = k.getBoundingClientRect(); if (q.width < 1 || q.height < 1) continue;
            if (q.left < r.left - 1 || q.right > r.right + 1 || q.top < r.top - 1 || q.bottom > r.bottom + 1) { out.push(`"${(x.getAttribute('aria-label') || x.textContent).trim()}" has a part outside it (${k.tagName.toLowerCase()}.${k.className.baseVal ?? k.className})`); break; } }
        }
        document.querySelectorAll('#addworkp .th').forEach((t) => { const bs = [...t.querySelectorAll(':scope > button')].filter(seen).map((e) => [e.getAttribute('aria-label'), e.getBoundingClientRect()]);
          for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) { const [a, ra] = bs[i], [c, rc] = bs[j];
            if (ra.left < rc.right && rc.left < ra.right && ra.top < rc.bottom && rc.top < ra.bottom) out.push(`"${a}" covers "${c}" in a picture tile`); }
          const tr = t.getBoundingClientRect(); bs.forEach(([a, r]) => { if (r.left < tr.left - 1 || r.right > tr.right + 1 || r.top < tr.top - 1 || r.bottom > tr.bottom + 1) out.push(`"${a}" sticks out of its picture tile`); }); });
        return out;
      });
      found.forEach((f) => faults.push(`${w}x${h} #${hash}: ${f}`));
    }
    for (const hash of MINE) {
      await open(hash);
      const found = await p.evaluate(() => {
        const out = [], seg = document.querySelector('.seg'), lib = seg.querySelector('.s8'), yours = document.querySelector('.yours');
        if (!lib || !lib.getClientRects().length) return ['no Library tab'];
        const shown = [...seg.querySelectorAll('button')].filter((e) => e.getClientRects().length);
        if (shown[0] !== lib) out.push('Library is not the first tab');
        if (getComputedStyle(lib).backgroundColor === getComputedStyle(shown[1] || lib).backgroundColor) out.push('Library is not picked');
        if (!lib.querySelector('svg, .icon')) out.push('Library has no lock');
        const r = seg.getBoundingClientRect(), nav = document.querySelector('.nav'), nb = nav && nav.getClientRects().length ? nav.getBoundingClientRect() : null;
        const floor = nb && nb.top > innerHeight / 2 ? nb.top : innerHeight;
        if (document.body.classList.contains('player') && innerHeight > innerWidth && r.bottom > floor) out.push(`tabs end at ${Math.round(r.bottom)}px, below the first screen (${Math.round(floor)}px)`);
        if (!yours.getClientRects().length) out.push('private rows not shown under the Library tab');
        else if (yours.getBoundingClientRect().top < r.bottom) out.push('private rows sit above the tabs');
        const grid = document.querySelector('.grid'); if (grid.getClientRects().length && getComputedStyle(grid).display !== 'none') out.push('the games grid shows under the Library tab');
        return out;
      });
      found.forEach((f) => faults.push(`${w}x${h} #${hash}: ${f}`));
    }
    for (const hash of OTHERS) {
      await open(hash);
      const found = await p.evaluate(() => { const l = document.querySelector('.seg .s8'), y = document.querySelector('.yours'); const o = [];
        if (l && l.getClientRects().length) o.push('others see the Library tab'); if (y && y.getClientRects().length) o.push('others see the private rows'); return o; });
      found.forEach((f) => faults.push(`${w}x${h} #${hash}: ${f}`));
    }
    await p.close();
  }
  await b.close();
  faults.forEach((f) => console.log(f));
  console.log(faults.length ? `${faults.length} faults` : '0 faults');
  process.exit(faults.length ? 1 : 0);
})();
