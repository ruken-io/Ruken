// Checks the owner's two profile asks (2026-12-11 07:53 UTC) at the 4 gallery sizes and exits 1 on any fault:
// 1. Add work and the work viewer: every part of a button (icon, words, tick) sits inside the button, and no button
//    covers another button in the same picture tile ("phone has elements outside the button").
// 2. Your own page: the tab row shows on the first upright screen of a member's page (a maker or team page keeps its
//    chosen layout above the tabs), the private Library tab is first and picked, and the private
//    rows sit in it; other people never see the Library tab ("you have to scroll to see tabs").
// 3. The type switch (owner 2026-12-11 13:59 UTC): one switch segment per type the person has (Member always, Maker,
//    Creator), no switch with one type or on a studio's page, the picked type's tabs and only those, a tab row that
//    fits without scrolling, and a switch under the name and above the buttons, off the banner (owner 14:49 UTC: not on the banner).
// Run from anywhere: node docs/mockups/player/tools/profile-check.cjs (needs Playwright with Chromium).
const { chromium } = require('playwright');
const { join } = require('node:path');
const SIZES = [[820, 1180], [360, 640], [844, 390], [1440, 900]];
const CARDS = ['maker.lbig.mine.editp.eow.addwork', 'maker.lbig.mine.editp.eow.addwork.awvid', 'maker.lbig.mine.editp.eow.addwork.awlink',
  'maker.lbig.mine.editp.eow.addwork.awnoname', 'maker.lbig.mine.editp.eow.addwork.awfail', 'maker.lbig.tworks.wview', 'maker.lbig.tworks.wview.wvid',
  'maker.lbig.tworks.wview.wfail', 'maker.lbig.tworks.wview.wload'];
const MINE = ['player.mine', 'maker.lbig.mine.vmem', 'maker.llinks.mine.vmem', 'maker.lgrid.mine.vmem', 'team.mine'];
const OTHERS = ['player', 'maker.lbig', 'maker.llinks', 'maker.lgrid', 'team', 'team.viewer', 'player.p-leo'];
// hash: [switch segments, picked segment, tabs in order, picked tab]
const TYPES = {
  'player': [[], '', ['Reposts', 'Reviews'], 'Reposts'],
  'player.mine': [[], '', ['Library', 'Reposts', 'Reviews', 'Saved', 'Liked'], 'Library'],
  'team': [[], '', null, ''],
  'maker.lbig': [['Member', 'Maker'], 'Maker', ['Games', 'Work'], 'Games'],
  'maker.lbig.notopen': [['Member', 'Maker'], 'Maker', ['Games'], 'Games'],
  'maker.lbig.vmem': [['Member', 'Maker'], 'Member', ['Reposts', 'Reviews'], 'Reposts'],
  'maker.lbig.vmem.treviews': [['Member', 'Maker'], 'Member', ['Reposts', 'Reviews'], 'Reviews'],
  'maker.lbig.mine': [['Member', 'Maker'], 'Maker', ['Games', 'Work'], 'Games'],
  'maker.lbig.mine.vmem': [['Member', 'Maker'], 'Member', ['Library', 'Reposts', 'Reviews', 'Saved', 'Liked'], 'Library'],
  'maker.llinks.mine.vmem': [['Member', 'Maker'], 'Member', ['Library', 'Reposts', 'Reviews', 'Saved', 'Liked'], 'Library'],
  'maker.lbig.creator': [['Member', 'Maker', 'Creator'], 'Maker', ['Games', 'Work'], 'Games'],
  'maker.lbig.creator.vmem': [['Member', 'Maker', 'Creator'], 'Member', ['Reposts', 'Reviews'], 'Reposts'],
  'maker.lbig.creator.vcre': [['Member', 'Maker', 'Creator'], 'Creator', ['Clips', 'Streams'], 'Clips'],
  'maker.lbig.creator.mine.vcre.tstreams': [['Member', 'Maker', 'Creator'], 'Creator', ['Clips', 'Streams'], 'Streams'],
  'player.creator': [['Member', 'Creator'], 'Creator', ['Clips', 'Streams'], 'Clips'],
  'player.creator.onair.tstreams': [['Member', 'Creator'], 'Creator', ['Clips', 'Streams'], 'Streams'],
  'player.creator.mine.vmem': [['Member', 'Creator'], 'Member', ['Library', 'Reposts', 'Reviews', 'Saved', 'Liked'], 'Library'],
  'maker.lbig.nobanner.creator': [['Member', 'Maker', 'Creator'], 'Maker', ['Games', 'Work'], 'Games'],
};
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
    for (const [hash, [segs, pick, tabs, tpick]] of Object.entries(TYPES)) {
      await open(hash);
      const found = await p.evaluate(([segs, pick, tabs, tpick]) => {
        const out = [], seen = (e) => e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
        const words = (e) => e.textContent.replace(/\s+/g, ' ').trim();
        const sw = document.querySelector('.vsw'), shown = seen(sw) ? [...sw.querySelectorAll('.vw')].filter(seen) : [];
        const got = shown.map(words);
        if (got.join() !== segs.join()) out.push(`switch shows [${got}], wants [${segs}]`);
        if (segs.length && shown.length) {
          const on = shown.filter((e) => getComputedStyle(e.querySelector('.icon') || e).display !== 'none' && e.querySelector('.icon') && getComputedStyle(e.querySelector('.icon')).display !== 'none').map(words);
          if (on.join() !== pick) out.push(`switch picks [${on}], wants ${pick}`);
          const R = (e) => e.getBoundingClientRect(), hit = (a, c) => a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1;
          const s = R(sw), cover = document.querySelector('.cover');
          for (const [n, e] of [['song', document.querySelector('.cover .song')], ['picture', document.querySelector('.who > .face')], ['name', document.querySelector('.who h1')]]) if (seen(e) && hit(s, R(e))) out.push(`switch covers the ${n}`);
          if (s.top < R(document.querySelector('.who .handle')).bottom - 1 || s.bottom > R(document.querySelector('.who .acts')).top + 1) out.push('switch is not between the name and the buttons');
          if (hit(s, R(cover))) out.push('switch sits on the banner');
          const who = R(document.querySelector('.who')); if (s.right > who.right + 1 || s.left < who.left - 1) out.push('switch sticks out of the person column');
          shown.forEach((e) => { if (e.scrollWidth > e.clientWidth + 1) out.push(`switch segment ${words(e)} is cut`); });
          shown.forEach((e) => { if (R(e).height < 40) out.push(`switch segment ${words(e)} is under 40px tall`); });
        }
        const seg = document.querySelector('.seg');
        if (tabs) {
          const ts = [...seg.querySelectorAll('button')].filter(seen), tw = ts.map(words);
          if (tw.join() !== tabs.join()) out.push(`tabs [${tw}], want [${tabs}]`);
          const bg = (e) => getComputedStyle(e).backgroundColor, picked = ts.filter((e) => bg(e) !== 'rgba(0, 0, 0, 0)').map(words);
          if (picked.join() !== tpick) out.push(`picked tab [${picked}], wants ${tpick}`);
          if (seg.scrollWidth > seg.clientWidth + 1) out.push(`tab row scrolls (${seg.scrollWidth} in ${seg.clientWidth})`);
          ts.forEach((e) => { if (e.scrollWidth > e.clientWidth + 1) out.push(`tab ${words(e)} is cut`); });
        }
        if (document.documentElement.scrollWidth > innerWidth + 1) out.push('the page scrolls sideways');
        const v = document.body.dataset.view, top = ['.feat', '.chips', '.bigl'].some((q) => seen(document.querySelector(q)));
        if (document.body.classList.contains('maker') && v !== 'mak' && top) out.push('the maker\'s top shows outside the Maker view');
        return out;
      }, [segs, pick, tabs, tpick]);
      found.forEach((f) => faults.push(`${w}x${h} #${hash}: ${f}`));
    }
    await p.close();
  }
  await b.close();
  faults.forEach((f) => console.log(f));
  console.log(faults.length ? `${faults.length} faults` : '0 faults');
  process.exit(faults.length ? 1 : 0);
})();
