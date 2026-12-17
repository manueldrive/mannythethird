// ===================== ship music: "Candy Rocket" — bouncy marimba, glockenspiel and plucked bass =====================
const shipMusic = (() => {
  let ctx = null, out = null, bus = null, nextBar = 0, barIdx = 0, muted = false, on = false, hum = null;
  try { muted = localStorage.getItem('linaMusic') === 'off' } catch (e) { }
  const PI = Math.PI, m2f = m => 440 * Math.pow(2, (m - 69) / 12), cache = {};
  function pulse(d) { const k = 'p' + d; if (cache[k]) return cache[k]; const N = 64, re = new Float32Array(N), im = new Float32Array(N);
    for (let n = 1; n < N; n++) { re[n] = 2 / (n * PI) * Math.sin(n * PI * d) * Math.cos(n * PI * d); im[n] = 2 / (n * PI) * Math.sin(n * PI * d) * Math.sin(n * PI * d) } return cache[k] = ctx.createPeriodicWave(re, im) }
  function triW() { if (cache.t) return cache.t; const N = 32, s = []; for (let i = 0; i < N; i++) { const t = i / N; s.push(Math.round((t < .5 ? t * 2 : 2 - t * 2) * 15) / 15 * 2 - 1) }
    const re = new Float32Array(N), im = new Float32Array(N); for (let k = 1; k < N; k++) { let a = 0, b = 0; for (let i = 0; i < N; i++) { a += s[i] * Math.cos(2 * PI * k * i / N); b += s[i] * Math.sin(2 * PI * k * i / N) } re[k] = a / N; im[k] = b / N } return cache.t = ctx.createPeriodicWave(re, im) }
  function nbuf() { if (cache.n) return cache.n; const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return cache.n = b }
  function note(m, t, d, v, wave, opt = {}) { if (!bus) return; const o = ctx.createOscillator(), g = ctx.createGain(), f = m2f(m); o.setPeriodicWave(wave); o.frequency.setValueAtTime(f, t);
    if (opt.slide) o.frequency.exponentialRampToValueAtTime(m2f(m + opt.slide), t + d * (opt.slideT || 1));
    if (opt.scoop) { o.frequency.setValueAtTime(m2f(m - 1), t); o.frequency.exponentialRampToValueAtTime(f, t + .05) }   // horn-style scoop into the note
    if (opt.vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .012, t + .3); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + d + .1) }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.setValueAtTime(v * (opt.sus ?? .8), t + d * .7); g.gain.linearRampToValueAtTime(0, t + d);
    o.connect(g); g.connect(opt.to || bus); o.start(t); o.stop(t + d + .05) }
  function hit(t, d, v, rate, lp, type = 'lowpass') { if (!bus) return; const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(); s.buffer = nbuf(); s.playbackRate.value = rate; f.type = type; f.frequency.value = lp;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * .5); s.stop(t + d + .02) }
  const clap = (t, v) => { for (let k = 0; k < 3; k++) hit(t + k * .011, .09, v * (k === 2 ? 1 : .6), 1, 1600, 'bandpass') };
  const kick = (t, v) => { if (!bus) return; const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(45, t + .12);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .18); o.connect(g); g.connect(bus); o.start(t); o.stop(t + .2) };
  const bloop = (m, t, v = .1) => note(m, t, .16, v, triW(), { slide: 12, slideT: .9, sus: .5 });   // a juice bubble popping up

  // ---- "Candy Rocket": an original bouncy tune (opens with Lina's E–G–C) for marimba, glockenspiel and plucked bass ----
  const C = [60, 64, 67], Am = [57, 60, 64], F = [53, 57, 60], G = [55, 59, 62], Dm = [62, 65, 69], Em = [52, 55, 59];
  const bar = (mel, root, ch) => ({ mel, root, ch });
  const A = [bar([[0, .5, 76], [.5, .5, 79], [1, 1, 84], [2, .5, 83], [2.5, .5, 84], [3, 1, 79]], 48, C),
             bar([[0, .5, 76], [.5, .5, 77], [1, .5, 76], [1.5, .5, 74], [2, 2, 72]], 45, Am),
             bar([[0, .5, 77], [.5, .5, 81], [1, 1, 84], [2, .5, 86], [2.5, .5, 84], [3, 1, 81]], 41, F),
             bar([[0, .5, 79], [.5, .5, 77], [1, .5, 76], [1.5, .5, 74], [2, 2, 79]], 43, G),
             bar([[0, .5, 76], [.5, .5, 79], [1, 1, 84], [2, .5, 83], [2.5, .5, 84], [3, 1, 79]], 48, C),
             bar([[0, .5, 84], [.5, .5, 83], [1, .5, 81], [1.5, .5, 79], [2, 2, 76]], 45, Am),
             bar([[0, .5, 77], [.5, .5, 76], [1, .5, 74], [1.5, .5, 77], [2, .5, 79], [2.5, .5, 83], [3, 1, 86]], 43, G),
             bar([[0, 1, 84], [1, .5, 79], [1.5, .5, 76], [2, 2, 72]], 48, C)];
  const Bs = [bar([[0, 1.5, 81], [1.5, .5, 79], [2, 1, 77], [3, 1, 81]], 41, F), bar([[0, 1.5, 83], [1.5, .5, 81], [2, 1, 79], [3, 1, 74]], 43, G),
              bar([[0, .5, 79], [.5, .5, 83], [1, 1, 86], [2, 1, 83], [3, 1, 79]], 40, Em), bar([[0, 3, 81]], 45, Am),
              bar([[0, 1.5, 81], [1.5, .5, 79], [2, 1, 77], [3, 1, 81]], 41, F), bar([[0, .5, 83], [.5, .5, 86], [1, 1, 89], [2, 1, 86], [3, 1, 83]], 43, G),
              bar([[0, 1, 84], [1, 1, 88], [2, 1, 91], [3, .5, 89], [3.5, .5, 88]], 48, C), bar([[0, 2, 86], [2, .5, 83], [2.5, .5, 79], [3, 1, 74]], 43, G)];
  const SONG = [...A.map(b => ({ ...b, tag: 'A' })), ...A.map(b => ({ ...b, tag: 'A2' })), ...Bs.map(b => ({ ...b, tag: 'B' })), ...A.map(b => ({ ...b, tag: 'A3' }))];   // 32 bars
  let tr = 0, fly = 0;
  const waveOf = (k, h) => { if (cache[k]) return cache[k]; const re = new Float32Array(h.length + 1), im = new Float32Array(h.length + 1); h.forEach((v, i) => im[i + 1] = v); return cache[k] = ctx.createPeriodicWave(re, im) };
  function pluck(m, t, d, v, wave, to) { if (!bus) return; const o = ctx.createOscillator(), g = ctx.createGain(); o.setPeriodicWave(wave); o.frequency.value = m2f(m);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(to || bus); o.start(t); o.stop(t + d + .03) }
  const marimba = (m, t, v = .3) => pluck(m, t, .42, v, waveOf('mar', [1, 0, 0, .28, 0, 0, 0, 0, .06]));
  const glock = (m, t, v = .1) => pluck(m, t, 1.1, v, waveOf('glo', [1, 0, .35, 0, .12, 0, .05]));
  const pizz = (m, t, v = .32) => pluck(m, t, .22, v, waveOf('piz', [1, .5, .25, .12, .06]));
  const snap = (t, v = .12) => hit(t, .05, v, 1.2, 3200, 'bandpass');
  const shake = (t, v = .03) => hit(t, .03, v, 1, 9000, 'highpass');
  const box = (m, t, d, v) => glock(m, t, v);
  function shipBar(i, t) {
    const b = 60 / 128, BR = SONG[i % SONG.length], k = i % SONG.length;
    // tune on marimba (with a quick repeat on long notes, like mallets do)
    for (const [s, d, m] of BR.mel) { marimba(m, t + s * b, .28); if (d >= 1.5) for (let r = .5; r < d; r += .5) marimba(m, t + (s + r) * b, .12) }
    // glockenspiel sparkle: on the long notes, and doubling the whole tune in the last A or when flying
    for (const [s, d, m] of BR.mel) if (fly || BR.tag === 'A3' || d >= 2) glock(m + 12, t + s * b, fly || BR.tag === 'A3' ? .09 : .07);
    // plucked bass: root on 1, fifth on 3, little octave pick-ups
    pizz(BR.root, t); pizz(BR.root + 7, t + 2 * b); pizz(BR.root + 12, t + 3.5 * b, .22); if (BR.tag !== 'A') pizz(BR.root + 12, t + 1.5 * b, .18);
    // marimba chords on the off-beats (the bounce)
    for (const q of [1, 3]) for (const m of BR.ch) marimba(m + 12, t + q * b, .07);
    if (BR.tag !== 'A') for (const q of [.5, 1.5, 2.5, 3.5]) marimba(BR.ch[(q * 2) % 3 | 0] + 12, t + q * b, .045);
    // flying: a running sparkle of the chord in 16ths
    if (fly) for (let q = 0; q < 16; q++) pluck(BR.ch[q % 3] + 24 + (q % 6 > 2 ? 12 : 0), t + q * b / 4, .12, .035, waveOf('glo', [1, 0, .35, 0, .12, 0, .05]));
    // light percussion: snaps on 2 and 4, a shaker on the 8ths, a soft thump on 1
    snap(t + b); snap(t + 3 * b); for (let q = 0; q < 8; q++) shake(t + q * b / 2, q % 2 ? .035 : .02);
    hit(t, .09, .12, .4, 900);
    // a candy "pop" at the end of each 4-bar phrase
    if (k % 4 === 3) bloop(BR.ch[2] + 24, t + 3.5 * b, .07);
    return 4 * b }
  // short cues in the same sounds
  const CUE = {
    light: t => [76, 79, 84, 88, 91].forEach((m, i) => glock(m, t + i * .07, .12)),
    dress: t => { [76, 79, 84].forEach((m, i) => marimba(m, t + i * .09, .3)); glock(96, t + .27, .12) },
    feed: t => { marimba(79, t, .25); marimba(79, t + .14, .25); bloop(91, t + .28, .08) },
    refill: t => { for (let i = 0; i < 5; i++) bloop(64 + i * 3, t + i * .09, .08); glock(88, t + .5, .1) },
    door: t => { [72, 76, 79, 84].forEach((m, i) => marimba(m, t + i * .1, .28)); glock(96, t + .4, .12); pizz(48, t + .4) },
    fly: t => { for (let i = 0; i < 10; i++) glock(72 + [0, 4, 7][i % 3] + Math.floor(i / 3) * 12, t + i * .05, .08); note(60, t, 1.2, .08, triW(), { slide: 12, sus: .8 }) } };
  function startHum() { if (hum || !bus) return; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = nbuf(); s.loop = true; f.type = 'lowpass'; f.frequency.value = 160; g.gain.value = .06;
    s.connect(f); f.connect(g); g.connect(out); s.start(); g.gain.value = 0; hum = { s, f, g } }
  function start() { if (ctx || muted) return; try { ctx = new (window.AudioContext || window.webkitAudioContext)() } catch (e) { return }
    out = ctx.createGain(); out.gain.value = .2; out.connect(ctx.destination); bus = ctx.createGain(); bus.connect(out); nextBar = ctx.currentTime + .1; barIdx = 0; startHum() }
  let paused = false;
  function pause(v) { paused = v; if (!ctx) return; if (v) ctx.suspend(); else { ctx.resume(); nextBar = Math.max(nextBar, ctx.currentTime + .05) } }
  function update(st) { if (!ctx || muted || paused) return; if (ctx.state === 'suspended') ctx.resume(); fly = st.flying ? 1 : 0;
    if (hum) { hum.f.frequency.setTargetAtTime(fly ? 260 : 140, ctx.currentTime, .3); hum.g.gain.setTargetAtTime(0, ctx.currentTime, .3) }
    while (nextBar < ctx.currentTime + .5) nextBar += shipBar(barIdx++, nextBar) }
  function cue(n) { if (ctx && !muted && CUE[n]) CUE[n](ctx.currentTime + .03) }
  function setMuted(m) { muted = m; try { localStorage.setItem('linaMusic', m ? 'off' : 'on') } catch (e) { }
    if (m && ctx) { ctx.close(); ctx = null; bus = null; hum = null; for (const k in cache) delete cache[k] } if (!m) start() }
  for (const ev of ['pointerdown', 'keydown', 'touchstart']) addEventListener(ev, start, { passive: true });
  // test helper: render the song offline (walking first, then flying) so it can be checked as a file
  async function render(sec = 44, flyAt = 22) { const sr = 44100, oc = new OfflineAudioContext(2, sr * sec, sr), keep = { ctx, out, bus };
    for (const k in cache) delete cache[k]; ctx = oc; out = oc.createGain(); out.gain.value = .2; out.connect(oc.destination); bus = oc.createGain(); bus.connect(out);
    let t = .1, i = 0; while (t < sec - 2) { fly = t >= flyAt ? 1 : 0; if (t >= flyAt && t < flyAt + 2.5) CUE.fly(flyAt); t += shipBar(i++, t) }
    const buf = await oc.startRendering(); for (const k in cache) delete cache[k]; ({ ctx, out, bus } = keep); return buf }
  return { update, cue, setMuted, render, pause, start, get muted() { return muted } } })();
window.shipMusic = shipMusic;
