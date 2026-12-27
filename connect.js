// Joins the sections together: self-ticking habits, daily water, dashboard note and section colours.
(() => {
const key = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const now = key(new Date()), J = data.journal;
data.waterLog = data.waterLog || {}; data.auto = data.auto || {};

// The dashboard note is now today's journal entry. An earlier note is moved across once.
if (!data.noteMoved) {
  if (data.note) J.push({ id: 'note-old', date: now, text: data.note, tags: 'earlier note' });
  data.noteMoved = true;
}
const noteId = 'note-' + now, note = get('note');
note.value = J.find(e => e.id === noteId)?.text || '';
note.oninput = () => {
  let e = J.find(x => x.id === noteId);
  if (!e) J.push(e = { id: noteId, date: now });
  e.text = note.value;
  if (!e.text && !e.mood && !e.training && !e.food && !e.tags && !e.energy && !e.motivation) J.splice(J.indexOf(e), 1);
  save();
};

const sum = (d, k) => (data.food.entries[d] || []).reduce((s, e) => s + e[k] * e.qty, 0);
const met = (value, goal) => !!goal && value >= goal;
// These only work while the habit keeps this exact name
const RULES = {
  'Reach my step target': d => met(data.activity.days[d], data.activity.target),
  'Complete planned workout or recovery': d => data.train.sessions.some(s => s.done && s.date === d),
  'Meet my protein target': d => met(sum(d, 'p'), data.food.goals.p),
  'Meet my fibre target': d => met(sum(d, 'fib'), data.food.goals.fib),
  'Drink enough water': d => met(data.waterLog[d], data.waterTarget),
  'Complete my daily arm workout': d => !!data.train.pilates[d],
  'Journal or reflect': d => J.some(e => e.date === d && e.id !== 'note-old')
};
function sync() {
  if (data.date === new Date().toDateString()) data.waterLog[now] = data.water;
  const dates = new Set([now, ...Object.keys(data.auto), ...Object.keys(data.activity.days), ...Object.keys(data.food.entries),
    ...Object.keys(data.waterLog), ...Object.keys(data.train.pilates), ...data.train.sessions.map(s => s.date), ...J.map(e => e.date)]);
  let changed = false;
  dates.forEach(d => data.habitList.forEach(n => {
    if (!RULES[n]) return;
    const yes = RULES[n](d), was = data.auto[d]?.[n];
    if (yes === !!was) return; // nothing new, so a tick you changed by hand stays as you left it
    (data.habitLog[d] = data.habitLog[d] || {})[n] = yes;
    (data.auto[d] = data.auto[d] || {})[n] = yes;
    changed = true;
  }));
  return changed;
}
const before = save;
save = () => { const changed = sync(); before(); if (changed) window.refreshTracking(); };

document.querySelector('nav').addEventListener('click', () => {
  const on = document.querySelector('nav button.on').textContent.toLowerCase();
  document.body.dataset.screen = on;
  window.refreshTracking(); window.refreshJournal();
});
save(); window.refreshTracking(); window.refreshJournal();
})();
