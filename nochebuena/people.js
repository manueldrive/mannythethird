/* Noche Buena: the one list of names. The scoreboard, scavenger hunt and Pictionary all read it from here. */
window.PEOPLE = {
  adults: ['Ama', 'Apa', 'Wela', 'Mr. T', 'Mrs. T', 'Derek', 'Jasmine', 'Ernst', 'Judy', 'Ben', 'Benchly', 'Manny', 'Devin', 'Ray', 'Sarah', 'Sandra', 'Mike', 'Jali', 'Jennifer', 'Delaney'],
  kids: ['Sanaa', 'Naima', 'Gisselle', 'Chloe', 'Elian', 'Carolina', 'Miles', 'Adrian']
};
/* What a point entry is worth. Everything not listed here is worth 1 */
window.WORTH = { trivia: 2, kidtrivia: 3 };
/* The games are over: points earned after this moment don't count, except ones the host adds. Set to 0 to open scoring again */
window.FINAL = 1798172370000;
/* Scores are a list of entries, replayed in order. Returns everyone playing: [{ id, name, n }] */
window.tallyScores = log => {
  const p = new Map(), same = new Map(), found = new Set(), who = id => p.get(same.get(id) || id);
  [...PEOPLE.adults, ...PEOPLE.kids].forEach(name => { const id = 'seed-' + name.toLowerCase(); p.set(id, { id, name, n: 0 }); });
  [...log.keys()].sort().forEach(k => { const e = log.get(k);
    // points tapped by hand, new players, removals and new rounds only count from the host's phone. Game points carry a game (g)
    if (!e.host && (e.k === 'player' || e.k === 'drop' || e.k === 'zero' || (e.k === 'pt' && !e.g))) return;
    if (FINAL && !e.host && e.t > FINAL) return;
    if (e.k === 'player') {
      const name = String(e.name || 'Player').slice(0, 16), old = [...p.values()].find(q => q.name.toLowerCase() === name.toLowerCase());
      if (old) same.set(k, old.id); else p.set(k, { id: k, name, n: 0 });  // same name twice is one person
    }
    else if (e.k === 'pt' && who(e.id)) { const q = who(e.id);
      if (e.g === 'hunt') { const f = q.id + '|' + e.item; if (found.has(f)) return; found.add(f); }  // each hunt item counts once, retakes don't
      q.n = Math.max(0, q.n + (e.d === -1 ? -1 : WORTH[e.g] || 1)); }
    else if (e.k === 'drop') p.delete(same.get(e.id) || e.id);
    else if (e.k === 'zero') p.forEach(q => q.n = 0);
  });
  return [...p.values()];
};
