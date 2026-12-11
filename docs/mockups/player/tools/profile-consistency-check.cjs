// Checks the profile switch's consistency fixes (reviews/profile-switch/consistency, 2026-12-11) at the 4 gallery sizes and
// exits 1 on any fault: the work viewer is the game page's viewer, one picked look and one gamepad ring, fan clip tiles like the
// game page's, one way to write thousands and the feed's words, stream rows the size of link rows, the game page's "didn't load"
// card, one language on a Spanish screen, private tabs marked one way, Add work's rules, and one word for the same thing.
// Serve docs/mockups/player (python3 -m http.server 8765), then: node docs/mockups/player/tools/profile-consistency-check.cjs [port]
const { chromium } = require('playwright');
const port = process.argv[2] || 8765;
const SIZES = [[820, 1180], [360, 640], [844, 390], [1440, 900]];
const H = `const V = (s) => [...document.querySelectorAll(s)].find((x) => x.getClientRects().length > 0 && getComputedStyle(x).visibility !== 'hidden');
  const R = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; };
  const out = [];`;
const box = (sel) => `(() => { ${H} const e = V(${JSON.stringify(sel)}); return e ? R(e) : null; })()`;
// [hash, js returning a list of faults]
const T = (js) => `(() => { ${H} ${js}; return out; })()`;
const CHECKS = [
  ['maker.lbig.tworks.wview.wvid', T(`const t = V('.wvw .vctl small'); if (!t || t.textContent.trim() !== '0:12 / 0:34') out.push('video time is not one "0:12 / 0:34" label'); if (V('.wvw .nav2') || V('.wvw .strip')) out.push('a single video shows arrows or a strip')`)],
  ['maker.lbig.tworks.wview.wfail', T(`const f = V('.wvw .vfail b'); if (!f || f.innerText.trim() !== "This picture won't show") out.push('failed picture words are not the game viewer\\'s'); if (!V('.wvw .media .wp1')) out.push('the failed picture is not kept under the cover')`)],
  ['maker.lbig.tworks.wview', T(`if (V('.wvw .nav2.l')) out.push('the first picture shows a back arrow'); if (V('.wvw .wvn')) out.push('a count chip is still drawn')`)],
  ['maker.lbig.tworks.wview.w4', T(`if (V('.wvw .nav2.r')) out.push('the last picture shows a next arrow')`)],
  ['maker.lbig.creator.pad.swpad', T(`const e = V('.vsw .vw.pf'), c = e && getComputedStyle(e); if (!c || c.outlineOffset !== '2px' || c.outlineWidth !== '3px' || c.boxShadow !== 'none') out.push('switch ring is not 3px, 2px outside, no band')`)],
  ['maker.lbig.creator.vcre', T(`document.querySelectorAll('.grid .fcl').forEach((t) => { if (!t.getClientRects().length) return; const s = t.querySelector('small'), b = t.querySelector('b'); if (R(s)[1] < R(b)[1]) out.push('fan clip count sits above the name'); if (getComputedStyle(s).zIndex !== '2' || getComputedStyle(s).fontWeight !== '400') out.push('fan clip count is under the fade or bold'); }); if (/\\d(\\.\\d)?K\\b/.test(document.body.innerText)) out.push('a capital K in a number')`)],
  ['player.creator.onair', T(`const a = V('.lvbar a'); if (!a || a.innerText.trim() !== 'Watch here') out.push('Live now bar button is not "Watch here"'); if (!/^Live on Twitch/.test(V('.lvbar b').innerText)) out.push('Live bar title is not "Live on Twitch"')`)],
  ['player.creator.onair.tstreams', T(`const s = V('.sch.lit .lv1'); if (s && getComputedStyle(s).color === 'rgb(255, 180, 168)') out.push('the live row line is the error colour'); const g = V('.sch.lit .go1 .icon'); if (g && R(g)[2] !== 22) out.push('stream row arrow is not 22px')`)],
  ['player.creator.mine', T(`const i = V('.grid .addfc .afi .icon'); if (!i || !i.outerHTML.includes('15.5 10.5')) out.push('Post a fan clip has no camera')`)],
  ['maker.lbig.creator.les', T(`for (const w of ['Follow', 'Contact', 'Report this page', 'New', 'Playtest']) if (new RegExp('(^|\\\\n)' + w + '(\\\\n|$)').test(document.body.innerText)) out.push('English left on the Spanish screen: ' + w)`)],
  ['maker.lbig.mine.vmem', T(`if (V('.seg .s8 .icon')) out.push('the Library tab carries a lock')`)],
  ['maker.lbig.mine.vmem.tload', T(`if (!V('.onlyyou')) out.push('"Only you see this." is gone while the Library loads')`)],
  ['maker.lbig.mine.vmem.tfail', T(`if (!V('.onlyyou')) out.push('"Only you see this." is gone when the Library did not load'); const b = V('.tfailb .solid'); if (!b || R(b)[3] !== 68) out.push('Try again is not the game page\\'s 68 button'); if (getComputedStyle(V('.tfailb')).borderTopLeftRadius !== '26px') out.push('didn\\'t load card corners are not 26px')`)],
  ['maker.lbig.mine.newmk', T(`const b = V('.tabnone .e-add'); if (b && !b.classList.contains('alt2')) out.push('an empty tab button is bright beside Edit page')`)],
  ['maker.lbig.mine.editp.eow.addwork.awlink.awnone', T(`if (getComputedStyle(V('#addworkp .rbot .go')).backgroundColor !== 'rgb(11, 74, 114)') out.push('Add work is bright with no link')`)],
  ['maker.lbig.mine.editp.eow.addwork.awvid.vidfail', T(`if (getComputedStyle(V('#addworkp .rbot .go')).backgroundColor !== 'rgb(11, 74, 114)') out.push('Add work is bright with a failed video')`)],
  ['maker.lbig.mine.editp.eow.addwork.awfail', T(`const e = V('.e-awfail'); if (!e || !e.closest('.awp')) out.push('the failed picture line is not under the pictures'); if (!e || e.textContent.trim() !== "That picture didn't go up. Try another one.") out.push('failed picture words are not the game page\\'s'); const t = V('#addworkp .awup .awre'); if (!t || R(t)[2] !== 44) out.push('Try again on a failed picture is not 44')`)],
  ['maker.lbig.mine.editp.eow.addwork.named.busy', T(`if (Number(getComputedStyle(V('#addworkp .rmid')).opacity) > .61) out.push('a busy Add work does not dim what cannot be pressed')`)],
  ['maker.lbig.mine.newmk.sdel', T(`if (V('#delp .mkdel')) out.push('a maker with no games is told about their games')`)],
  ['maker.lbig.mine.songpart.partfail', T(`const e = V('#partp .pfl'); if (!e || !e.closest('.rbot') || !/^That part didn't play\\. Check your Wi/.test(e.textContent)) out.push('the failed part line is not the usual sentence above Done')`)],
  ['maker.lbig.mine.pad.songpart', T(`if (/\\bSlide\\b/.test(document.body.innerText)) out.push('a gamepad row says Slide')`)],
  ['maker.lbig.mine.editp.eow.owoff', T(`if (/[Vv]isitors/.test(document.body.innerText)) out.push('"visitors" where the pages say "players"')`)],
  ['maker.lbig.creator.mine.editp.eshow', T(`const f = V('#editp .shwpick .fr'); if (getComputedStyle(f).fontWeight !== '600') out.push('Show my page as words are not 600')`)],
  ['maker.lbig.mine.editp.eow.wnone', T(`if (/Nothing here yet/.test(document.body.innerText)) out.push('"Nothing here yet." in place of "No work yet"')`)],
];
(async () => {
  const b = await chromium.launch(); const faults = [];
  for (const [w, h] of SIZES) {
    const pg = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
    const go = async (url) => { await pg.goto(`http://localhost:${port}/${url}`); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(250); };
    // The work viewer's Close, picture and arrows sit where the game page's viewer has them.
    await go('game.html#viewing.photo'); const g = { x: await pg.evaluate(box('.viewer .vtop [aria-label=Close]')), m: await pg.evaluate(box('.viewer .media')), r: await pg.evaluate(box('.viewer .nav2.r')) };
    await go('profile.html#maker.lbig.tworks.wview.w2'); const p = { x: await pg.evaluate(box('.wvw .vtop [aria-label=Close]')), m: await pg.evaluate(box('.wvw .media')), r: await pg.evaluate(box('.wvw .nav2.r')) };
    for (const k of ['x', 'm', 'r']) if (JSON.stringify(g[k]) !== JSON.stringify(p[k])) faults.push(`${w}x${h} work viewer ${k === 'x' ? 'Close' : k === 'm' ? 'picture' : 'next arrow'} ${JSON.stringify(p[k])} is not the game viewer's ${JSON.stringify(g[k])}`);
    // Stream rows are the size of link rows.
    await go('profile.html#maker.llinks'); const lr = await pg.evaluate(box('.bigl a:not(.lgame)'));
    await go('profile.html#player.creator.tstreams'); const sr = await pg.evaluate(box('.strv .sch'));
    if (!lr || !sr || lr[3] !== sr[3]) faults.push(`${w}x${h} stream row ${sr && sr[3]} tall, link row ${lr && lr[3]}`);
    for (const [hash, js] of CHECKS) { await go('profile.html#' + hash); const r = await pg.evaluate(js).catch((e) => ['error ' + e.message.split('\n')[0]]); r.forEach((f) => faults.push(`${w}x${h} #${hash}: ${f}`)); }
    await pg.context().close();
  }
  await b.close(); faults.forEach((f) => console.log(f)); console.log(`${faults.length} faults`); process.exit(faults.length ? 1 : 0);
})();
