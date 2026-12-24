/* Noche Buena: shared snowmen and scores.
   Uses the Draw Together Firebase project and its existing rules, unchanged. Those rules let anyone
   signed in anonymously ADD an entry to events/<id>/sharks and never edit one, so everything here is
   an append-only list: a point, a new player or "hide this snowman" is each one more entry.
   (The rules require every entry to carry a small jpeg `img`; score entries send an empty one.) */
window.NB = (() => {
  const SNOW = 'nochebuena2026snow', SCORE = 'nochebuena2026score', ORN = 'nochebuena2026orn', GAP = 20000, BLANK = 'data:image/jpeg,';
  const cfg = {
    apiKey: 'AIzaSyDidjOEalJT4vZtzJ63pCli-MujuPMo6cs', authDomain: 'draw-584b0.firebaseapp.com',
    databaseURL: 'https://draw-584b0-default-rtdb.firebaseio.com', projectId: 'draw-584b0',
    appId: '1:248653502836:web:3fb29adc90b21941947421'
  };
  if (!window.firebase || !firebase.database) return { live: false };
  firebase.initializeApp(cfg);
  const db = firebase.database(), TS = firebase.database.ServerValue.TIMESTAMP;
  const uid = new Promise((ok, no) => {
    firebase.auth().onAuthStateChanged(u => u && ok(u.uid));
    firebase.auth().signInAnonymously().catch(no);
  });
  uid.catch(() => {});
  const ready = {};
  // the first device to arrive opens the list; everyone after that just joins it
  const open = id => ready[id] || (ready[id] = uid.then(async me => {
    const s = await db.ref(`events/${id}/open`).once('value');
    if (s.val() === null) await db.ref(`events/${id}`).set({ owner: me, open: true, created: TS }).catch(() => {});
    return me;
  }).catch(e => { delete ready[id]; throw e; }));
  const late = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no({ code: 'slow' }), ms))]);
  let last = 0; try { last = +localStorage.getItem('nb-last') || 0; } catch (e) {}
  return {
    live: true, SNOW, SCORE, ORN,
    status: fn => db.ref('.info/connected').on('value', s => fn(s.val() === true)),
    watch(id, add, drop) {
      const r = db.ref(`events/${id}/sharks`);
      r.on('child_added', s => add(s.key, s.val() || {}));
      if (drop) r.on('child_removed', s => drop(s.key));
      r.once('value', () => {}, () => {});
      open(id).catch(() => {});
      return new Promise(ok => r.once('value', () => ok(), () => ok()));
    },
    log: (id, entry) => late(open(id).then(me => db.ref(`events/${id}/sharks`).push().set({ img: BLANK, by: me, t: TS, ...entry })), 12000),
    async snowman(rec, id = SNOW) {  // also sends ornaments, to their own list
      const wait = GAP - (Date.now() - last);
      if (wait > 0) throw { code: 'wait', s: Math.ceil(wait / 1000) };
      const me = await late(open(id), 12000), key = db.ref().push().key;
      await late(db.ref().update({
        [`events/${id}/sharks/${key}`]: { img: rec.src, by: me, t: TS, name: rec.name, hat: rec.hat, face: rec.face },
        [`events/${id}/last/${me}`]: TS
      }), 20000);
      last = Date.now(); try { localStorage.setItem('nb-last', last); } catch (e) {}
      return key;
    }
  };
})();
