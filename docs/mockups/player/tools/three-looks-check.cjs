// Checks for the owner's 13:59 UTC 12-11 card: the Feed and game page match Play on the picked Yes/No,
// the dark report text box and "Try again" after a failed report. Serve docs/mockups/player on a port
// (python3 -m http.server 8765), then: node three-looks-check.cjs [port]
const { chromium } = require('playwright');
const port = process.argv[2] || 8765;
const SZ = { t: [820,1180], p: [360,640], s: [844,390], c: [1440,900] };
const out = []; const ok = (name, cond, info) => out.push(`${cond ? 'PASS' : 'FAIL'} ${name}${info !== undefined ? '  ' + JSON.stringify(info) : ''}`);
(async () => {
  const b = await chromium.launch(); const pages = {};
  const ev = async (sz, file, hash, fn) => { if (!pages[sz]) pages[sz] = await (await b.newContext({ viewport: { width: SZ[sz][0], height: SZ[sz][1] } })).newPage();
    const p = pages[sz]; await p.goto(`http://localhost:${port}/${file}#${hash}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250);
    return p.evaluate(fn).catch(e => ({ error: e.message.split('\n')[0] })); };
  const vis = (sel) => [...document.querySelectorAll(sel)].find(x => x.getClientRects().length > 0);
  const def = 'const vis = ' + vis.toString() + ';';
  const F = (body) => new Function(def + body);
  // 1. game page Write a review: a picked Yes takes Play's look; Yes/No corners 30px
  const play = await ev('c', 'play.html', 'write.filled', F(`const y=vis('#wr .yn .f'), c=getComputedStyle(y); return {bg:c.backgroundColor, col:c.color, tick:getComputedStyle(y,'::after').backgroundImage.includes('svg'), rad:c.borderTopLeftRadius}`));
  for (const sz of 'tpsc') for (const h of ['write.filled','write.typing','write.busy','write.failed','write.editing','write.editing.updated']) {
    const v = await ev(sz, 'game.html', h, F(`const y=vis('#write .yn .y'), n=vis('#write .yn .y + button'), c=getComputedStyle(y), a=getComputedStyle(y,'::after'); return {bg:c.backgroundColor, nbg:getComputedStyle(n).backgroundColor, col:c.color, tick:(a.maskImage||a.webkitMaskImage||'').includes('svg') && a.backgroundColor===c.color, rad:c.borderTopLeftRadius, nrad:getComputedStyle(n).borderTopLeftRadius}`));
    if (h === 'write.typing' && 'ps'.includes(sz)) { ok(`1 ${sz} game ${h} Yes/No under the keyboard (hidden, as on Play)`, !!v.error, v); continue; }
    ok(`1 ${sz} game ${h} picked Yes = Play's rule (No's fill, pale blue words, tick)`, v.bg === v.nbg && v.col === play.col && v.tick && v.rad === '30px' && v.nrad === '30px', [v, play]); }
  for (const h of ['write','write.nostars','write.starsonly']) { const v = await ev('c', 'game.html', h, F(`const y=vis('#write .yn .y'), c=getComputedStyle(y); const a=getComputedStyle(y,'::after'); return {col:c.color, tick:(a.maskImage||a.webkitMaskImage||'').includes('svg') || a.backgroundImage.includes('svg')}`));
    ok(`1 c game ${h} Yes not picked`, v.col !== play.col && !v.tick, v); }
  // 2. the report text box is Play's dark box, same height and words size
  for (const sz of 'tpsc') { const pb = await ev(sz, 'play.html', 'problem', F(`const a=vis('#pb .area'), c=getComputedStyle(a); return {bg:c.backgroundColor, h:Math.round(a.getBoundingClientRect().height), fs:c.fontSize, rad:c.borderTopLeftRadius}`));
    for (const [file, h] of [['feed-a-reels.html','report.other'], ['game.html','thread.report.other']]) {
      const v = await ev(sz, file, h, F(`const a=vis('#report .otherbox .field'), c=getComputedStyle(a), r=a.getBoundingClientRect(); return {bg:c.backgroundColor, col:c.color, h:Math.round(r.height), fs:c.fontSize, rad:c.borderTopLeftRadius, inView: r.bottom <= innerHeight + 1}`));
      const hOk = sz === 's' ? v.h >= 60 : v.h === pb.h;
      ok(`2 ${sz} ${file} ${h} box = Play's dark box`, v.bg === pb.bg && v.col === 'rgb(255, 255, 255)' && hOk && v.fs === pb.fs && v.rad === pb.rad, [v, pb]); } }
  // 3. a failed report's main button says Try again with the round arrow, on all three
  for (const sz of 'tpsc') for (const [file, h, sel] of [['feed-a-reels.html','report.rfail','#report .go'], ['game.html','thread.report.sendfail','#report .go'], ['play.html','problem.failed','#pb .post']]) {
    const v = await ev(sz, file, h, F(`const g=vis('${sel}'); const sp=[...g.children].filter(x=>x.getClientRects().length); return {txt:g.innerText.trim(), icon:sp.some(x=>x.querySelector('.icon, [data-icon=restart], svg'))}`));
    ok(`3 ${sz} ${file} ${h} says Try again`, v.txt === 'Try again' && v.icon, v); }
  await b.close(); console.log(out.join('\n')); const f = out.filter(x => x.startsWith('FAIL')).length; console.log(`${out.length} checks, ${f} fail`); process.exit(f ? 1 : 0);
})();
