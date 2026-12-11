// Checks the owner's two profile asks (2026-12-11 07:53 UTC) at the 4 gallery sizes and exits 1 on any fault:
// 1. Add work and the work viewer: every part of a button (icon, words, tick) sits inside the button, and no button
//    covers another button in the same picture tile ("phone has elements outside the button").
// 2. Your own page: the tab row shows on the first upright screen of a member's page (a maker or team page keeps its
//    chosen layout above the tabs), the private Library tab is first and picked, and the private
//    rows sit in it; other people never see the Library tab ("you have to scroll to see tabs").
// 3. The type switch (owner 2026-12-11 13:59 UTC): one switch segment per type the person has (Member always, Maker,
//    Creator), no switch with one type or on a studio's page, the picked type's tabs and only those, a tab row that
//    fits without scrolling, and a switch under the name and above the buttons, off the banner (owner 14:49 UTC: not on the banner).
// 4. The switch's end-to-end fixes (reviews/profile-switch/e2e, 12-11): taps land where they say, every view's tabs have their
//    states, nothing is cut or hidden on a sideways phone, and the Spanish page fits.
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
  'maker.lbig.notopen': [['Member', 'Maker'], 'Maker', null, ''],
  'maker.lbig.vmem': [['Member', 'Maker'], 'Member', ['Reposts', 'Reviews'], 'Reposts'],
  'maker.lbig.vmem.treviews': [['Member', 'Maker'], 'Member', ['Reposts', 'Reviews'], 'Reviews'],
  'maker.lbig.mine': [['Member', 'Maker'], 'Maker', ['Games', 'Work'], 'Games'],
  'maker.lbig.mine.vmem': [['Member', 'Maker'], 'Member', ['Library', 'Reposts', 'Reviews', 'Saved', 'Liked'], 'Library'],
  'maker.llinks.mine.vmem': [['Member', 'Maker'], 'Member', ['Library', 'Reposts', 'Reviews', 'Saved', 'Liked'], 'Library'],
  'maker.lbig.creator': [['Member', 'Maker', 'Creator'], 'Maker', ['Games', 'Work'], 'Games'],
  'maker.lbig.creator.vmem': [['Member', 'Maker', 'Creator'], 'Member', ['Reposts', 'Reviews'], 'Reposts'],
  'maker.lbig.creator.vcre': [['Member', 'Maker', 'Creator'], 'Creator', ['Fan clips', 'Streams'], 'Fan clips'],
  'maker.lbig.creator.mine.vcre.tstreams': [['Member', 'Maker', 'Creator'], 'Creator', ['Fan clips', 'Streams'], 'Streams'],
  'player.creator': [['Member', 'Creator'], 'Creator', ['Fan clips', 'Streams'], 'Fan clips'],
  'player.creator.onair.tstreams': [['Member', 'Creator'], 'Creator', ['Fan clips', 'Streams'], 'Streams'],
  'player.creator.mine.vmem': [['Member', 'Creator'], 'Member', ['Library', 'Reposts', 'Reviews', 'Saved', 'Liked'], 'Library'],
  'maker.lbig.nobanner.creator': [['Member', 'Maker', 'Creator'], 'Maker', ['Games', 'Work'], 'Games'],
};
const seenJs = `const seen = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';`;
const T = (body) => new Function(`${seenJs} const out = []; const R = (e) => e.getBoundingClientRect(); const side = innerHeight < 500; ${body}; return out;`);
const fitsJs = `if (document.documentElement.scrollWidth > innerWidth + 1) out.push('the page scrolls sideways (' + document.documentElement.scrollWidth + ')');
  document.querySelectorAll('.vsw .vw').forEach((e) => { if (seen(e) && R(e).height < 44) out.push('switch segment under 44px'); if (seen(e) && e.scrollWidth > e.clientWidth + 1) out.push('switch segment cut'); });`;
const countsJs = `const f = [...document.querySelectorAll('.facts .fcount')].filter(seen); if (!f.length) out.push('no counts');
  f.forEach((e) => { let a = e.parentElement; while (a && a !== document.body) { const cs = getComputedStyle(a); if (/auto|scroll|hidden/.test(cs.overflowY) && R(e).bottom > R(a).bottom + 1) { out.push('a count is hidden inside a box that scrolls'); break; } a = a.parentElement; } });`;
const wideJs = (sel) => `const x = document.querySelector('${sel}'), g = document.querySelector('.seg'); if (!seen(x)) out.push('${sel} not shown'); else if (seen(g) && R(x).width < R(g).width - 40) out.push('${sel} is ' + Math.round(R(x).width) + ' wide under tabs ' + Math.round(R(g).width) + ' wide');`;
const tabsJs = (want) => `const t = [...document.querySelectorAll('.seg button')].filter(seen).map((e) => e.textContent.replace(/\\s+/g, ' ').trim()).join(); if (t !== '${want}') out.push('tabs [' + t + '], want [${want}]');`;
const E2E = [
  ...['maker.lbig', 'maker.lbig.vmem', 'maker.lbig.mine', 'maker.lbig.mine.vmem', 'player.creator', 'maker.lbig.creator.vcre', 'maker.lbig.creator.mine'].map((h) => [h, T(fitsJs + countsJs)]),
  ...['maker.lbig.creator.les', 'maker.lbig.creator.mine.les', 'maker.lbig.mine.vmem.les', 'player.creator.tstreams.les', 'team.mine'].map((h) => [h, T(fitsJs + `const g = document.querySelector('.seg'); if (seen(g) && g.scrollWidth > g.clientWidth + 1 && !document.body.classList.contains('les')) out.push('tab row scrolls');`)]),
  ['player.creator.les', T(`[...document.querySelectorAll('.vsw .vw, .seg button')].filter(seen).forEach((e) => { if (/^(Creator|Fan clips|Streams)$/.test(e.textContent.trim())) out.push('English word in Spanish: ' + e.textContent.trim()); });`)],
  ['maker.lbig.newmk', T(tabsJs(''))], ['maker.lbig.mine.newmk', T(tabsJs(''))],
  ['maker.lbig.notopen.tworks', T(`if (seen(document.querySelector('.works'))) out.push('work shows with Open to work off');`)],
  ['maker.lbig.notopen', T(`if (seen(document.querySelector('.seg'))) out.push('a tab row with one tab');`)],
  ['player.creator.tstreams.tload', T(`if (!seen(document.querySelector('.tskel'))) out.push('Streams loading not drawn'); if (seen(document.querySelector('.strv'))) out.push('stream rows show while loading');`)],
  ['player.creator.tstreams.tfail', T(`if (!seen(document.querySelector('.tfailb'))) out.push('Streams failed not drawn');`)],
  ['maker.lbig.mine.vmem.tload', T(`if (!seen(document.querySelector('.tskel'))) out.push('Library loading not drawn'); if (seen(document.querySelector('.yours'))) out.push('Library rows show while loading');`)],
  ['maker.lbig.mine.vmem.tfail', T(`if (!seen(document.querySelector('.tfailb'))) out.push('Library failed not drawn');`)],
  ['player.creator.fcnone', T(`if (!seen(document.querySelector('.tabnone .e-fc'))) out.push('no empty fan clips line');`)],
  ['player.creator.mine.fcnone', T(`if (!seen(document.querySelector('.tabnone .e-postfc'))) out.push('no Post a fan clip on your own empty tab');`)],
  ['player.creator.stnone', T(tabsJs(''))],
  ['player.creator.mine', T(`if (!seen(document.querySelector('.grid .addfc'))) out.push('no Post a fan clip tile on your own page');`)],
  ['player.creator.tstreams', T(`if (/Not live/.test(document.querySelector('.strv').textContent.replace(/\\s+/g, ' ')) && [...document.querySelectorAll('.strv small')].some((e) => seen(e) && /Not live/.test(e.textContent))) out.push('says Not live right now');`)],
  ['player.creator.onair.kick.tstreams', T(`const r = [...document.querySelectorAll('.strv .sch')]; if (getComputedStyle(r[1]).boxShadow === 'none' || getComputedStyle(r[0]).boxShadow !== 'none') out.push('the Kick row is not the lit one'); if (!/Kick/.test(document.querySelector('.lvbar b').textContent)) out.push('bar does not say Kick');`)],
  ['maker.lbig.mine.pad.swpad', T(`const n = [...document.querySelectorAll('.page *')].filter((e) => seen(e) && getComputedStyle(e).outlineStyle !== 'none' && parseFloat(getComputedStyle(e).outlineWidth) >= 2).length; if (n !== 1) out.push(n + ' rings on the page');`)],
  ['maker.lbig.creator.pad.swpad.vmem', T(`const f = document.querySelector('.vsw .vw.pf'); if (!f || !f.classList.contains('vw-mem')) out.push('ring is not on the picked Member');`)],
  ['maker.lbig.tposts.tfail.pad', T(`const f = document.querySelector('.tfailb button'); if (getComputedStyle(f).outlineStyle === 'none') out.push('ring is not on Try again');`)],
  ['maker.lbig.creator.mine.pad.editp.eshow', T(`const f = document.querySelector('#editp .shwpick .pf'); if (!seen(f)) out.push('no ring on Show my page as');`)],
  ['maker.lbig.creator.mine.editp.eshow', T(`const bs = [...document.querySelectorAll('#editp .shwpick .fr')].filter(seen); if (new Set(bs.map((e) => Math.round(R(e).top))).size > 1) out.push('Show my page as choices stack');`)],
  ['player.creator.onair.pad.lvpad', T(`if (getComputedStyle(document.querySelector('.lvbar a')).outlineStyle === 'none') out.push('no ring on Watch');`)],
  ['player.creator.pad.tstreams.stpad', T(`if (getComputedStyle(document.querySelector('.strv .sch')).outlineStyle === 'none') out.push('no ring on a stream row');`)],
  ['maker.lbig.mine.editp.eow.addwork.awvid', T(`if (!document.querySelector('#addworkp .rtop .x[aria-label=Close]').getAttribute('onclick').includes('leaveq')) out.push('Close throws the work away without asking');`)],
  ['player.creator.onair.tstreams', T(`if (!/feed-a-reels\.html#fresh\.live\.watch/.test(document.querySelector('.strv .sch').getAttribute('href'))) out.push('the live row leaves Ruken instead of watching here');`)],
  ['maker.lbig.tworks.wview.w2', T(`const c = document.querySelector('.wvw .vtop b'); if (seen(c) && R(c).bottom > innerHeight + 1) out.push('caption under the screen edge');`)],
  ['maker.lbig.tworks.wview.wvid', T(`const c = document.querySelector('.wvw .vtop b'); if (seen(c) && R(c).bottom > innerHeight + 1) out.push('caption under the screen edge');`)],
];
if (true) { for (const h of ['maker.lbig.mine', 'maker.lbig.mine.tgames']) E2E.push([h, T(`if (side) { ${wideJs('.mknum')} }`)]); for (const h of ['player.creator.tstreams', 'player.creator.onair.tstreams']) E2E.push([h, T(`if (side) { ${wideJs('.strv')} }`)]); }
E2E.push(['maker.lbig.mine', T(`if (side) document.querySelectorAll('.acts button .icon').forEach((i) => { if (seen(i) && R(i).width < 16) out.push('a button picture is squashed (' + Math.round(R(i).width) + 'px)'); });`)]);
// 5. The switch's visual fixes (reviews/profile-switch/visual, 12-11): no empty band or bare right side on a sideways phone, counts
//    on one line there, the picked type is the owner's picked look (pale blue words, tick after; consistency pass 12-11) at every size with one plain ring, stream names in one column,
//    Watch centred, one gap under the tabs, a new maker's counts alike, your own tabs start above the menu bar on a phone.
const V5 = [
  ...['maker.lbig', 'maker.lbig.vmem', 'player.creator', 'maker.lgrid', 'maker.lbig.mine.vmem', 'player'].map((h) => [h, T(`if (side) { const g = document.querySelector('.seg'), w = document.querySelector('.who'); if (seen(g) && !seen(document.querySelector('.feat')) && R(g).top > innerHeight) out.push('tabs start under the first screen (' + Math.round(R(g).top) + ')'); if (seen(g) && R(g).left < R(w).right) out.push('tabs run under the person column'); if (seen(g) && seen(document.querySelector('.feat')) && R(g).top - R(document.querySelector('.chips')).bottom > 40) out.push('an empty band above the tabs'); const f = [...document.querySelectorAll('.facts .fcount')].filter(seen); if (new Set(f.map((e) => Math.round(R(e).top))).size > 1) out.push('counts on two lines'); }`)]),
  ...['maker.lbig', 'maker.lbig.vmem', 'player.creator', 'maker.lbig.creator.les'].map((h) => [h, T(`const v = document.body.dataset.view, e = document.querySelector('.vsw .vw-' + v); if (getComputedStyle(e).color !== 'rgb(167, 212, 228)') out.push('picked type is not pale blue words'); const tk = e.querySelector('.icon'); if (!tk || !seen(tk) || R(tk).left < R(e.querySelector('span')).right - 1) out.push('picked type has no tick after its word'); const w = document.querySelector('.who'), s = document.querySelector('.vsw'); if (R(s).right > R(w).right + 1) out.push('switch sticks out of the person column');`)]),
  ['maker.lbig.creator.pad.swpad', T(`const f = document.querySelector('.vsw .vw.pf'); if (f && (getComputedStyle(f).transform !== 'none' || /167, 212, 228/.test(getComputedStyle(f).boxShadow))) out.push('the switch ring has a halo or grows');`)],
  ['player.creator.tstreams', T(`const n = [...document.querySelectorAll('.strv .sch')].filter(seen).map((e) => Math.round(R(e.querySelector('.stx') || e).left)); if (new Set(n).size > 1) out.push('stream names start at ' + n.join(', '));`)],
  ['player.creator.onair', T(`const a = document.querySelector('.lvbar a'), i = a.querySelector('.icon'), t = a.querySelector('span'); const mid = (R(i).left + R(t).right) / 2, am = (R(a).left + R(a).right) / 2; if (Math.abs(mid - am) > 4) out.push('Watch is not centred');`)],
  ['player.creator.tstreams.tfail', T(`const g = R(document.querySelector('.seg')).bottom, c = R(document.querySelector('.tfailb')).top; if (c - g > 26) out.push('the failed card sits ' + Math.round(c - g) + 'px under the tabs');`)],
  ['maker.lbig.newmk', T(`const z = [...document.querySelectorAll('.facts .fcount b')].filter(seen).map((b) => getComputedStyle(b).fontSize); if (new Set(z).size > 1) out.push('counts in different sizes ' + z.join(', '));`)],
  ['maker.lbig.mine.tsaved', T(`if (innerWidth < 400) { scrollTo(0, 0); const g = document.querySelector('.seg'), n = document.querySelector('.nav'); if (R(g).top + scrollY > R(n).top + scrollY - 0) out.push('your own tabs start under the menu bar'); }`)],
];
// [from, what to tap, where it must land]
const TAPS = [
  ['maker.lbig.vmem', '.facts .f-mk:nth-child(3)', 'maker.lbig.vmak.tgames'], ['maker.lbig.mine.vmem', '.facts .f-mk:nth-child(3)', 'maker.lbig.mine.vmak.tgames'],
  ['maker.lbig.creator.vcre', '.facts .f-mk:nth-child(3)', 'maker.lbig.creator.vmak.tgames'],
  ['maker.lbig.tworks.wview.w2', '.wvw :is(.nav2.r, .strip .s2)', 'maker.lbig.tworks.wview.w3'],
];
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
        const aw = document.querySelector('#addworkp'), root = seen(aw) ? aw : document.querySelector('.wvw');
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
          const hd = document.querySelector('.who .handle'), above = seen(hd) ? hd : document.querySelector('.who h1'); if (s.top < R(above).bottom - 1 || s.bottom > R(document.querySelector('.who .acts')).top + 1) out.push('switch is not between the name and the buttons');
          if (hit(s, R(cover))) out.push('switch sits on the banner');
          const who = R(document.querySelector('.who')); if (s.right > who.right + 1 || s.left < who.left - 1) out.push('switch sticks out of the person column');
          shown.forEach((e) => { if (e.scrollWidth > e.clientWidth + 1) out.push(`switch segment ${words(e)} is cut`); });
          shown.forEach((e) => { if (R(e).height < 44) out.push(`switch segment ${words(e)} is under 44px tall`); });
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
    for (const [hash, test] of [...E2E, ...V5]) {
      await open(hash);
      const found = await p.evaluate(test);
      found.forEach((f) => faults.push(`${w}x${h} #${hash}: ${f}`));
    }
    for (const [from, sel, want] of TAPS) {
      await open(from);
      await p.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].find((x) => x.getClientRects().length); if (e) e.click(); }, sel);
      await p.waitForTimeout(150);
      const got = await p.evaluate(() => location.hash.slice(1));
      if (got !== want) faults.push(`${w}x${h} #${from}: tapping ${sel} lands on #${got}, wants #${want}`);
    }
    await p.close();
  }
  await b.close();
  faults.forEach((f) => console.log(f));
  console.log(faults.length ? `${faults.length} faults` : '0 faults');
  process.exit(faults.length ? 1 : 0);
})();
