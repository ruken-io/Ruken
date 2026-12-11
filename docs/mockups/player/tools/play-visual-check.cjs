// Checks for the Play visual Fable rerun findings (reviews/play-visual-fable). Serve docs/mockups/player on a port (python3 -m http.server 8765), then: node play-visual-check.cjs [port]
const { chromium } = require('playwright');
const port = process.argv[2] || 8765;
const SZ = { t: [820,1180], p: [360,640], s: [844,390], c: [1440,900] };
const out = []; const ok = (name, cond, info) => out.push(`${cond ? 'PASS' : 'FAIL'} ${name}${info !== undefined ? '  ' + JSON.stringify(info) : ''}`);
(async () => {
  const b = await chromium.launch(); const pages = {};
  const at = async (sz, hash, fn, arg, file='play.html') => { const k = sz; if (!pages[k]) pages[k] = await (await b.newContext({ viewport: { width: SZ[sz][0], height: SZ[sz][1] } })).newPage();
    const p = pages[k]; await p.goto(`http://localhost:${port}/${file}#${hash}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250); return p.evaluate(fn, arg); };
  const R = (sel) => { const e = [...document.querySelectorAll(sel)].find(x => x.getClientRects().length > 0); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, b: r.bottom, r: r.right }; };
  const def = `window.R = ${R.toString()};`;
  const ev = (sz, hash, body, file) => at(sz, hash, new Function(def + body), undefined, file).catch(e => ({ error: e.message.split('\n')[0] }));
  // 1.1 / 1.3 sideways tiles one curve, pictures on one line, labels start on one line
  { const v = await ev('s', 'open', `const bs=[...document.querySelectorAll('.row button,.grp button')].filter(x=>x.getClientRects().length>0); return {rad:bs.map(x=>getComputedStyle(x).borderTopLeftRadius), ic:bs.map(x=>Math.round(x.querySelector('.icon:not([style*=none])')?.getBoundingClientRect().y ?? -1)), lab:bs.map(x=>Math.round([...x.querySelectorAll('span')].find(s=>s.offsetParent)?.getBoundingClientRect().y))};`);
    ok('1.1 sideways tiles one radius', new Set(v.rad).size === 1, v.rad); ok('1.3 sideways pictures one line', Math.max(...v.ic) - Math.min(...v.ic) <= 1, v.ic); ok('1.3 labels start one line', Math.max(...v.lab) - Math.min(...v.lab) <= 1, v.lab); }
  for (const sz of ['t','p','c']) { const v = await ev(sz, 'open', `return [getComputedStyle(document.querySelector('.grp')).borderTopLeftRadius, getComputedStyle(document.querySelector('.row button')).borderTopLeftRadius]`); ok(`1.2 ${sz} grp radius = tiles`, v[0] === v[1], v); }
  // 1.4 drag rail gap
  for (const sz of 'tpsc') { const v = await ev(sz, 'drag', `const t=R('.tab'); const a=getComputedStyle(document.querySelector('.screen'),'::after'); return {tab:t.x, railR: parseFloat(a.left)+parseFloat(a.width)}`); ok(`1.4 ${sz} gap rail-tab >= 5`, v.tab - v.railR >= 5, v); }
  // 1.5 muted tile colour differs
  { const v = await ev('t', 'open.muted', `return getComputedStyle(document.querySelector('.snd')).color`); ok('1.5 muted tile is sage', v !== 'rgb(255, 255, 255)', v); }
  // 2.1 loading card height = loaded
  for (const sz of 'tc') { const a = await ev(sz, 'reviews.loading', `return R('.rv').b`); const c = await ev(sz, 'reviews', `return R('.rv').b`); ok(`2.1 ${sz} loading card ends with loaded (±24)`, Math.abs(a - c) <= 24, [a, c]); }
  // 2.3 sideways first skeleton row no line
  { const v = await ev('s', 'reviews.loading', `return getComputedStyle(document.querySelector('.rskel > div')).borderTopWidth`); ok('2.3 no line above first loading row', v === '0px', v); }
  // 2.5/4.7 sideways list full height; buttons in left column
  for (const h of ['reviews','reviews.posted','reviews.mine','reviews.changed']) { const v = await ev('s', h, `const l=R('.rv .list'), g=R('.rv .go'), t=R('.rv .top'); return {listTop:l.y, listB:l.b, goR:g.r, listX:l.x, goB:g.b, topB:t.b}`); ok(`2.5 ${h} list beside buttons, full height`, v.goR < v.listX && v.listB >= v.goB - 1, v); }
  // 5.5 Saved under the score
  { const v = await ev('s', 'reviews.changed', `const s=R('.sum'), t=R('.rv .thanks'); return {gap: t.y - s.b}`); ok('5.5 Saved. sits under the score (gap<=16)', v.gap <= 16, v); }
  // 2.6/4.6 phone score beside words
  for (const h of ['reviews','reviews.posted','reviews.mine']) { const v = await ev('p', h, `const a=R('.sum .big'), w=R('.sum .word'); return {big:a.y, word:w.y, bigR:a.r, wordX:w.x}`); ok(`2.6 phone ${h} score beside words`, v.wordX > v.bigR, v); }
  // 2.7 empty star same glyph
  { const v = await ev('c', 'reviews', `return [...document.querySelectorAll('.rev .st')].map(s=>s.textContent).join('')`); ok('2.7 no outline star', !v.includes('☆'), v); }
  // 2.8/4.5 no blank band when the list fits
  for (const [sz,h] of [['t','reviews'],['c','reviews'],['t','reviews.posted'],['t','reviews.mine']]) { const v = await ev(sz, h, `const r=[...document.querySelectorAll('.rv .rev')].filter(x=>x.offsetParent).pop().querySelector('p').getBoundingClientRect(); const l=document.querySelector('.rv .list'); return {gap: R('.rv .go').y - r.bottom, fits: l.classList.contains('fit')}`); ok(`2.8 ${sz} ${h} last review to Keep playing <= 30 (or list scrolls)`, v.gap <= 30 || !v.fits, v); }
  // 3.1 / 3.2 rows stay put
  for (const sz of 'ps') { const a = await ev(sz, 'write', `return R('#wr .yq').y`); const c = await ev(sz, 'write.filled', `return R('#wr .yq').y`); ok(`3.1/3.2 ${sz} question stays put`, Math.abs(a-c) <= 1, [a,c]); }
  // 3.2/4.3/5.2/5.3 switch fully drawn, not under a fade
  for (const [sz,h] of [['p','write'],['p','write.filled'],['p','write.busy'],['p','write.change'],['p','write.pad'],['s','write.pad'],['s','write'],['p','write.failed']]) { const v = await ev(sz, h, `const m=document.querySelector('#wr > .mid'); const mr=m.getBoundingClientRect(); const t=R('#wr .tg'); const fade=!m.classList.contains('fit') && getComputedStyle(m).maskImage!=='none'; return {tgB:t.b, midB:mr.bottom, fade, clip: t.b > mr.bottom + 0.5}`); ok(`3.2 ${sz} ${h} switch whole and unfaded`, !v.clip && (!v.fade || v.tgB <= v.midB - 28), v); }
  // 3.3 sideways Keep playing centred in right half
  for (const h of ['write','write.filled']) { const v = await ev('s', h, `const l=R('#wr .bot .links .later'), m=R('#wr .tx'); return {c:l.x+l.w/2, col:m.x+m.w/2}`); ok(`3.3 ${h} Keep playing centred`, Math.abs(v.c - v.col) <= 3, v); }
  // 3.4 no lone word
  { const v = await ev('p', 'reviews.failed', `const p=document.querySelector('.rfail p'); const r=document.createRange(); r.selectNodeContents(p); const rs=[...r.getClientRects()]; return rs.map(x=>Math.round(x.width))`); ok('3.4 rfail last line > 1 word (last line width >= 80)', v[v.length-1] >= 80, v); }
  // 3.5 phone message centred
  for (const h of ['reviews.none','reviews.failed']) { const v = await ev('p', h, `const g=R(document.body.classList.contains('none')?'.nor':'.rfail'), t=R('.rv .top'), f=R('.rv .foot'); return {above:g.y-t.b, below:f.y-g.b}`); ok(`3.5 phone ${h} centred`, Math.abs(v.above - v.below) <= 24, v); }
  // 3.6/5.4 phone buttons keep pictures, nothing overflows
  for (const h of ['reviews.short','reviews.none','reviews.changed','reviews']) { const v = await ev('p', h, `return [...document.querySelectorAll('.rv .two button')].filter(x=>x.offsetParent).map(x=>({ic:!!x.querySelector('.icon') && [...x.querySelectorAll('.icon')].some(i=>i.getBoundingClientRect().width>0), over:x.scrollWidth>x.clientWidth+1}))`); ok(`3.6 phone ${h} buttons keep pictures, no overflow`, v.every(x=>x.ic && !x.over), v); }
  for (const h of ['reviews','reviews.changed','reviews.short']) { const v = await ev('s', h, `return [...document.querySelectorAll('.rv .two button')].filter(x=>x.offsetParent).map(x=>({over:x.scrollWidth>x.clientWidth+1, w:x.clientWidth, sw:x.scrollWidth}))`); ok(`sideways ${h} buttons no overflow`, v.every(x=>!x.over), v); }
  // 3.7 face edge lines up
  for (const sz of 'tpsc') { const v = await ev(sz, 'reviews', `const v=[...document.querySelectorAll('.rev')].find(x=>x.getClientRects().length); const a=v.querySelector('.who .avatar').getBoundingClientRect(), m=v.querySelector('.meta').getBoundingClientRect(); return {edge:a.x-2, meta:m.x}`); ok(`3.7 ${sz} face edge = text edge`, Math.abs(v.edge - v.meta) <= 0.6, v); }
  // 3.8 rfail: replaced by the consistency Fable rerun (b1 #13, b2 #14): left-aligned in a raised panel, as the Inbox and the game page's store
  for (const sz of 'tpsc') { const v = await ev(sz, 'reviews.failed', `const f=document.querySelector('.rfail'); const r=document.createRange(); r.selectNodeContents(f.querySelector('b')); const b=r.getBoundingClientRect(), pn=f.getBoundingClientRect(); return {left:Math.round(b.x-pn.x), align:getComputedStyle(f).textAlign, bg:getComputedStyle(f).backgroundColor}`); ok(`3.8 ${sz} rfail left in a raised panel`, v.align === 'left' && v.left <= 24 && v.bg !== 'rgba(0, 0, 0, 0)', v); }
  // 4.1 sideways pad.keys gap
  { const v = await ev('s', 'write.pad.keys', `return {gap: R('#wr .post').y - R('#wr .area').b, scroll: document.querySelector('#wr > .mid').scrollHeight - document.querySelector('#wr > .mid').clientHeight}`); ok('4.1 sideways keys box-button gap >= 8, no scroll', v.gap >= 8 && v.scroll <= 0, v); }
  // 4.2 phone typing gap
  for (const h of ['write.typing','write.pad.keys']) { const v = await ev('p', h, `return {gap: R('#wr .post').y - R('#wr .area').b}`); ok(`4.2 phone ${h} box-button gap <= 24`, v.gap <= 24, v); }
  // 5.7 pausebar lines up (game page)
  for (const sz of 'tps') { const v = await ev(sz, 'reviews.fromplay', `const pb=document.querySelector('.pausebar span').getBoundingClientRect(); const btn=R('.pausebar button'); const h=[...document.querySelectorAll('h1,h2,.rhead,.tbar h2')].map(x=>x.getBoundingClientRect()).find(r=>r.width>0&&r.y>pb.bottom); return {pb:pb.x, page:h&&h.x, btnR: innerWidth - btn.r}`, 'game.html'); ok(`5.7 ${sz} pausebar left = page left`, v.page != null && Math.abs(v.pb - v.page) <= 1, v); }
  // 5.9 questions same weight
  { const v = await ev('c', 'problem', `return [...document.querySelectorAll('#pb .q')].filter(x=>x.offsetParent).map(x=>getComputedStyle(x).fontWeight)`); ok('5.9 problem questions one weight', new Set(v).size === 1, v); }
  // 5.10/6.5 phone problem: box shows a full line
  for (const h of ['problem','problem.none','problem.unsafe','problem.failed','problem.busy']) { const v = await ev('p', h, `const m=document.querySelector('#pb > .mid').getBoundingClientRect(); const a=R('#pb .area'), q=R('#pb .tx .q'); return {areaTop:a.y, qB:q.b, fadeTop:m.bottom-28}`); ok(`6.5 phone ${h} label whole and box starts above the fade`, v.qB <= v.fadeTop && v.areaTop + 20 <= v.fadeTop + 28, v); }
  // 6.4 label balanced
  { const v = await ev('p', 'problem.none', `const p=document.querySelector('#pb .tx .q'); const r=document.createRange(); r.selectNodeContents(p); return [...r.getClientRects()].map(x=>Math.round(x.width))`); ok('6.4 label last line >= 80', v[v.length-1] >= 80, v); }
  // 5.11/6.2 sideways problem box grows to buttons
  for (const h of ['problem','problem.none','problem.unsafe','problem.busy','problem.failed']) { const v = await ev('s', h, `const a=R('#pb .area'), bt=R('#pb .bot'), p=R('#pb .post'), tx=R('#pb .tx'); return {gap: bt.y - a.b, postW:p.w, colW:tx.w}`); ok(`6.2 sideways ${h} box ends near the buttons, Send wide`, v.gap <= 40 && v.postW >= v.colW * 0.6, v); }
  // 6.1 sideways problem pad.keys
  { const v = await ev('s', 'problem.pad.keys', `const a=R('#pb .area'), p=R('#pb .post'), c=R('#pb'); return {aw:a.w, cw:c.w, py:p.y, ay:a.y, ab:a.b}`); ok('6.1 sideways keys box across the card', v.aw >= v.cw * 0.55 && v.py < v.ab, v); }
  // 6.3 busy single dim
  { const v = await ev('t', 'problem.busy', `const q=document.querySelector('#pb .tx .q'); let o=1, e=q; while(e){o*=parseFloat(getComputedStyle(e).opacity); e=e.parentElement;} const q1=document.querySelector('#pb > .mid > .q'); let o1=1; e=q1; while(e){o1*=parseFloat(getComputedStyle(e).opacity); e=e.parentElement;} return [o,o1]`); ok('6.3 both labels dimmed once', Math.abs(v[0] - v[1]) < .01 && v[0] >= .59, v); }
  // 6.6 keys: no fade on the box
  for (const sz of 'ps') { const v = await ev(sz, 'problem.pad.keys', `const m=document.querySelector('#pb > .mid'); return getComputedStyle(m).display==='contents' || getComputedStyle(m).maskImage==='none'`); ok(`6.6 ${sz} keys no fade`, v, v); }
  // 6.7 tick size
  for (const sz of 'tc') { const v = await ev(sz, 'problemsent', `return R('#ps .big .icon').w`); ok(`6.7 ${sz} tick 32`, v >= 31, v); }
  // nothing wider than the screen
  for (const sz of 'tpsc') for (const h of ['open','reviews','reviews.posted','write','write.filled','problem','problem.unsafe','reviews.loading']) { const v = await ev(sz, h, `return document.documentElement.scrollWidth - innerWidth`); if (v > 0) ok(`overflow ${sz} ${h}`, false, v); }
  console.log(out.join('\n')); console.log(out.filter(x=>x.startsWith('FAIL')).length + ' failing of ' + out.length); await b.close();
})();
