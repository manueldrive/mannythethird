/* Noche Buena: on every page, a score ticker along the bottom. On game pages, who you're playing for along the top.
   <script src="/nochebuena/bar.js" data-player="ask|show">: ask = you must pick a name to play, show = optional, leave out = ticker only */
window.Me = (() => {
  const mode = document.currentScript.dataset.player || '', LIVE = !!(window.NB && NB.live), SK = 'nochebuena2026', MK = 'nb-me';
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const log = new Map(), subs = []; let id = get(MK) || get('nb-artist'), loaded = !LIVE, was = null, shown = '', last;
  if (!id) try { const h = JSON.parse(get('hunt2026')); if (h && h.name) id = 'seed-' + h.name.toLowerCase(); } catch (e) {}  // picked in the hunt earlier tonight
  if (!LIVE) try { (JSON.parse(get(SK)) || []).forEach(([k, v]) => log.set(k, v)); } catch (e) {}
  const mk = (t, cls, p, text) => { const e = document.createElement(t); if (cls) e.className = cls; if (text) e.textContent = text; if (p) p.append(e); return e; };

  mk('style', '', document.head, `
  body{padding-bottom:calc(46px + env(safe-area-inset-bottom))!important}
  #msg{bottom:calc(58px + env(safe-area-inset-bottom))!important;z-index:41!important}
  .tk{position:fixed;inset:auto 0 0;z-index:15;display:flex;height:calc(46px + env(safe-area-inset-bottom));padding-bottom:env(safe-area-inset-bottom);background:#120c08;color:#fff;font:800 17px/46px Nunito,ui-rounded,system-ui,sans-serif;border-top:3px solid #cf2130;overflow:hidden;user-select:none;-webkit-user-select:none}
  .tk>b{flex:none;background:#cf2130;padding:0 14px;font-weight:900;letter-spacing:.02em;z-index:1;white-space:nowrap;line-height:43px}
  .tk>b.hit{background:#ffc845;color:#23160f}
  .tk>div{flex:1;min-width:0;overflow:hidden;line-height:43px}
  .tk p{margin:0;display:inline-flex;white-space:nowrap;will-change:transform;animation:tk linear infinite}
  .tk p span{display:inline-block;padding:0 20px;border-right:2px solid #4a3a30}
  .tk p i{font-style:normal;display:inline-grid;place-items:center;min-width:26px;height:26px;padding:0 4px;border-radius:99px;background:#fff;color:#120c08;font-size:15px;font-weight:900;line-height:1;margin-right:9px;vertical-align:middle;position:relative;top:-1px}.tk p strong{font-weight:900;margin-left:9px;color:#ffc845;font-size:20px}
  .tk p .santa{background:#cf2130;color:#fff;font-weight:900}
  .tk p.still{animation:none}
  @keyframes tk{to{transform:translateX(-50%)}}
  @media(prefers-reduced-motion:reduce){.tk p{animation:none}.tk>div{overflow-x:auto}}
  .pf{position:sticky;top:0;z-index:12;display:flex;align-items:center;justify-content:center;gap:12px;min-height:50px;padding:calc(4px + env(safe-area-inset-top)) 12px 4px;background:#ffc845;color:#23160f;font:800 17px/1.2 Nunito,ui-rounded,system-ui,sans-serif}
  .pf b{font-weight:900;font-size:21px}.pf span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .pf button{min-height:42px;padding:4px 16px;border:0;border-radius:99px;background:#23160f;color:#fff;font:inherit;font-weight:900;cursor:pointer;flex:none}
  .pk{position:fixed;inset:0;z-index:40;overflow:auto;background:#0c3d2e;color:#fff3da;padding:calc(18px + env(safe-area-inset-top)) 14px calc(24px + env(safe-area-inset-bottom));font:800 18px/1.3 Nunito,ui-rounded,system-ui,sans-serif}
  .pk h2{font:400 34px/1.1 "Berkshire Swash",Georgia,serif;margin:0 auto 16px;text-align:center;color:inherit}
  .pk div{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;max-width:900px;margin:auto}
  .pk button{min-height:54px;border:0;border-radius:99px;background:#fff3da;color:#23160f;font:inherit;cursor:pointer}
  .pk button[aria-pressed=true]{background:#ffc845}
  .pk a{display:block;text-align:center;color:inherit;margin-top:18px;padding:10px}
  .tk[hidden],.pf[hidden],.pk[hidden]{display:none!important}`);

  const REST = window.FINAL ? 'FINAL' : 'SCORES', tk = mk('aside', 'tk'); tk.setAttribute('aria-label', 'Scores'); const tag = mk('b', '', tk, REST), lane = mk('div', '', tk), run = mk('p', '', lane);
  const pf = mk('div', 'pf'), pt = mk('span', '', pf), sw = mk('button', '', pf);
  const pk = mk('section', 'pk'); pk.hidden = true; mk('h2', '', pk, "Who's playing?"); const names = mk('div', '', pk), home = mk('a', '', pk, '← Noche Buena'); home.href = '/nochebuena/';
  document.body.append(tk, pk); if (mode) document.body.prepend(pf);
  const all = () => tallyScores(log), me = () => all().find(p => p.id === id) || null;
  const pick = () => { names.textContent = ''; all().forEach(p => { const b = mk('button', '', names, p.name); b.setAttribute('aria-pressed', p.id === id); b.onclick = () => { id = p.id; put(MK, id); pk.hidden = true; draw(); }; }); pk.hidden = false; pk.scrollTop = 0; };
  sw.onclick = pick;

  let hitT;
  function ticker(ps) {
    const on = ps.filter(p => p.n > 0).sort((a, b) => b.n - a.n);
    if (last && loaded) { const up = ps.find(p => p.n > (last.get(p.id) || 0)); if (up) { tag.textContent = '+' + (up.n - (last.get(up.id) || 0)) + ' ' + up.name.toUpperCase(); tag.classList.add('hit'); clearTimeout(hitT); hitT = setTimeout(() => { tag.textContent = REST; tag.classList.remove('hit'); }, 3500); } }
    last = loaded ? new Map(ps.map(p => [p.id, p.n])) : null;
    const now = on.map(p => p.name + p.n).join('|') + innerWidth; if (now === shown) return; shown = now;
    run.textContent = ''; run.className = '';
    if (!on.length) { mk('span', '', run, 'No points yet. Play a game to get on the board!'); run.className = 'still'; return; }
    let rank = 0, prev = null; const set = document.createDocumentFragment();
    on.forEach((p, i) => { if (p.n !== prev) { rank = i + 1; prev = p.n; } const s = mk('span'); mk('i', '', s, rank); s.append(p.name); mk('strong', '', s, p.n); set.append(s); });
    set.append(mk('span', 'santa', null, '🎅 Santa doesn’t like cheating!'));
    run.append(set.cloneNode(true)); const w = run.offsetWidth || 1, times = Math.max(1, Math.ceil(lane.offsetWidth / w)); // fill the lane, then double it so the loop has no seam
    for (let i = 1; i < times * 2; i++) { const c = set.cloneNode(true); [...c.children].forEach(x => x.setAttribute('aria-hidden', 'true')); run.append(c); }
    run.style.animationDuration = w * times / 55 + 's';
  }
  function draw() {
    const ps = all(), m = me(); ticker(ps);
    if (mode) { pt.textContent = ''; if (m) { pt.append('Playing for '); mk('b', '', pt, m.name); pt.append(' · ' + m.n + (m.n === 1 ? ' point' : ' points')); } else pt.append("Who's playing?"); sw.textContent = m ? 'Switch' : 'Pick your name'; }
    if (mode === 'ask' && !m && loaded && pk.hidden && !pf.hidden) pick();
    const k = m ? m.id : ''; if (k !== was) { was = k; subs.forEach(f => f(m, true)); } else subs.forEach(f => f(m, false));
  }
  function add(e) { // resolves once the entry is saved
    if (LIVE) return NB.log(NB.SCORE, e);
    log.set(String(Date.now()).padStart(15, '0') + Math.random(), e); put(SK, JSON.stringify([...log])); draw(); return Promise.resolve();
  }
  let q = false; const soon = () => { if (!q) { q = true; setTimeout(() => { q = false; draw(); }, 30); } };
  addEventListener('resize', soon); document.fonts && document.fonts.ready.then(() => { shown = ''; soon(); });
  if (LIVE) NB.watch(NB.SCORE, (k, v) => { log.set(k, v); soon(); }, k => { log.delete(k); soon(); }).then(() => { loaded = true; soon(); });
  setTimeout(draw, 0);
  return { get: me, log, loaded: () => loaded, on: f => { subs.push(f); }, add, point: extra => add({ k: 'pt', id, d: 1, ...extra }), bar: v => { pf.hidden = !v; if (!v) pk.hidden = true; soon(); } };
})();
