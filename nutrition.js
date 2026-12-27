// Food diary. Everything is stored in data.food, so backups include it automatically.
(() => {
const food = data.food = data.food || {};
food.entries = food.entries || {}; food.saved = food.saved || []; food.goals = food.goals || {};
const N = [['cal','Calories',''],['p','Protein',' g'],['c','Carbs',' g'],['f','Fat',' g'],['fib','Fibre',' g']];
const MEALS = ['Breakfast','Lunch','Dinner','Snacks'];
const key = d => d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
const esc = s => String(s).replace(/[&<>"]/g, ch => '&#' + ch.charCodeAt(0) + ';');
const num = v => Math.max(0, parseFloat(String(v).replace(',', '.')) || 0);
const round = v => Math.round(v * 10) / 10;
const total = list => Object.fromEntries(N.map(([k]) => [k, list.reduce((s, e) => s + e[k] * e.qty, 0)]));
let day = key(new Date()), editing = null; // editing = {type:'entry' or 'saved', id}

get('nutrition').innerHTML = `<h1>Food diary</h1>
<div class="row"><button id="prev" aria-label="Previous day">‹</button><input type="date" id="pick"><button id="next" aria-label="Next day">›</button></div>
<article id="summary"></article>
<article class="form"><h2 id="formTitle">Add food</h2>
<select id="meal">${[...MEALS,'Custom…'].map(m => `<option>${m}</option>`).join('')}</select>
<input id="custom" placeholder="Your meal name" hidden>
<select id="pickSaved"></select>
<input id="name" placeholder="Food name">
<input id="serving" placeholder="One serving, e.g. 100 g or 1 slice">
<div class="grid"><span>Number of servings<input id="qty" inputmode="decimal" value="1"></span>
${N.map(([k,n,u]) => `<span>${n}${u}<input id="in_${k}" inputmode="decimal"></span>`).join('')}
<span>Or kJ from label<input id="kj" inputmode="decimal"></span></div>
<p class="soft">Enter the values for one serving.</p>
<div class="row"><button id="add">Add to diary</button><button id="keep">Save to my foods</button><button id="clear">Clear</button></div></article>
<div id="diary"></div>
<details><summary>My saved foods and recipes</summary><div id="saved"></div></details>
<details open><summary>Past seven days</summary><div id="week"></div></details>`;

function fill(item) {
  get('name').value = item.name || ''; get('serving').value = item.serving || '';
  get('qty').value = item.qty || 1; get('kj').value = '';
  N.forEach(([k]) => get('in_' + k).value = item[k] ?? '');
}
function reset() {
  editing = null; fill({}); get('formTitle').textContent = 'Add food';
  get('add').textContent = 'Add to diary'; get('keep').hidden = false; get('pickSaved').value = '';
}
function read() {
  const item = { name: get('name').value.trim(), serving: get('serving').value.trim(), qty: num(get('qty').value) };
  N.forEach(([k]) => item[k] = num(get('in_' + k).value));
  if (!item.name || !item.qty) { toast('Add a food name and number of servings'); return null; }
  return item;
}
function setMeal(m) {
  const known = MEALS.includes(m);
  get('meal').value = known ? m : 'Custom…';
  get('custom').value = known ? '' : m; get('custom').hidden = known;
}
const actions = (type, id) => `<span><button data-a="edit" data-t="${type}" data-id="${id}">Edit</button><button data-a="del" data-t="${type}" data-id="${id}">Delete</button></span>`;

function render() {
  const list = food.entries[day] || [], sum = total(list);
  get('pick').value = day;
  get('summary').innerHTML = N.map(([k,n,u]) => {
    const goal = food.goals[k], left = goal - sum[k];
    return `<p class="line"><b>${n}</b><span>${round(sum[k])}${u}${goal ? ` of ${goal}${u}, ${round(Math.abs(left))}${u} ${left < 0 ? 'over' : 'remaining'}` : ', no target set'}</span></p>
    <div class="bar"><i style="width:${goal ? Math.min(100, sum[k] / goal * 100) : 0}%"></i></div>`;
  }).join('') + '<p class="soft">Targets are personal tracking goals, not medical advice. Set them in Settings.</p>';

  const meals = [...new Set([...MEALS, ...list.map(e => e.meal)])];
  get('diary').innerHTML = meals.map(m => {
    const items = list.filter(e => e.meal === m);
    return `<article><h2>${esc(m)}</h2>${items.map(e => `<div class="line"><span>${esc(e.name)}<br><small>${e.qty} × ${esc(e.serving || 'serving')}, ${round(e.cal * e.qty)} cal, ${round(e.p * e.qty)} g protein</small></span>${actions('entry', e.id)}</div>`).join('') || '<p class="soft">Nothing yet</p>'}
    ${items.length ? `<div class="row"><button data-a="recipe" data-meal="${esc(m)}">Save as meal or recipe</button></div>` : ''}</article>`;
  }).join('');

  get('pickSaved').innerHTML = '<option value="">Choose a saved food</option>' + food.saved.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('');
  get('saved').innerHTML = food.saved.map(s => `<div class="line"><span>${esc(s.name)}<br><small>${esc(s.serving || 'serving')}, ${round(s.cal)} cal</small></span>${actions('saved', s.id)}</div>`).join('') || '<p class="soft">No saved foods yet</p>';

  // Week ending on the chosen day. Today is left out of averages because it isn't finished.
  const days = [...Array(7)].map((_, i) => { const d = new Date(day + 'T12:00'); d.setDate(d.getDate() - i); return key(d); });
  const done = days.filter(d => d < key(new Date()) && (food.entries[d] || []).length).map(d => ({ d, t: total(food.entries[d]) }));
  const missed = (k, v) => { const g = food.goals[k]; if (!g) return false;
    if (k === 'cal') return Math.abs(v - g) > g * .1;
    if (k === 'p' || k === 'fib') return v < g;
    return v > g * 1.1; };
  const avg = k => round(done.reduce((s, x) => s + x.t[k], 0) / done.length);
  get('week').innerHTML = !done.length ? '<p class="soft">Finished days with food logged will appear here.</p>' :
    `<p>Average: ${avg('cal')} calories, ${avg('p')} g protein (${done.length} logged days)</p>` +
    done.map(x => `<p class="line"><b>${x.d}</b><span>${round(x.t.cal)} cal, ${round(x.t.p)} g protein<br><small>${N.filter(([k]) => missed(k, x.t[k])).map(n => n[1]).join(', ') || 'No targets missed'}</small></span></p>`).join('') +
    N.map(([k,n]) => { const count = done.filter(x => missed(k, x.t[k])).length; return count >= 3 ? `<p>${n}: target missed on ${count} of ${done.length} days</p>` : ''; }).join('');

  // Dashboard card
  const now = total(food.entries[key(new Date())] || []), g = food.goals.cal;
  get('dashCal').textContent = Math.round(now.cal);
  get('dashGoal').textContent = g ? `of ${g} calories` : 'calories, no target set';
  get('dashBar').style.width = (g ? Math.min(100, now.cal / g * 100) : 0) + '%';
}
function commit() { save(); render(); }

get('meal').onchange = () => get('custom').hidden = get('meal').value !== 'Custom…';
get('pickSaved').onchange = () => { const s = food.saved.find(x => x.id == get('pickSaved').value); if (s) fill({ ...s, qty: 1 }); };
get('kj').oninput = () => get('in_cal').value = round(num(get('kj').value) / 4.184);
get('clear').onclick = reset;
get('add').onclick = () => {
  const item = read(); if (!item) return;
  if (editing?.type === 'saved') {
    delete item.qty;
    Object.assign(food.saved.find(x => x.id === editing.id), item);
  } else {
    item.meal = get('meal').value === 'Custom…' ? get('custom').value.trim() || 'Other' : get('meal').value;
    const list = food.entries[day] = food.entries[day] || [];
    if (editing) Object.assign(list.find(x => x.id === editing.id), item);
    else list.push({ id: Date.now(), ...item });
  }
  reset(); commit(); toast('Saved');
};
get('keep').onclick = () => {
  const item = read(); if (!item) return;
  delete item.qty; food.saved.push({ id: Date.now(), ...item }); commit(); toast('Added to saved foods');
};
get('nutrition').addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]'); if (!b) return;
  const { a, t, id, meal } = b.dataset;
  if (a === 'recipe') {
    const name = prompt('Name for this meal or recipe'); if (!name) return;
    const servings = num(prompt('How many servings does it make?', '1')) || 1;
    const sum = total(food.entries[day].filter(e => e.meal === meal));
    N.forEach(([k]) => sum[k] = round(sum[k] / servings));
    food.saved.push({ id: Date.now(), name, serving: '1 serving', ...sum }); toast('Recipe saved'); return commit();
  }
  const list = t === 'saved' ? food.saved : food.entries[day];
  const item = list.find(x => x.id == id);
  if (a === 'del') {
    if (!confirm('Delete ' + item.name + '?')) return;
    list.splice(list.indexOf(item), 1); reset(); return commit();
  }
  reset(); fill(item); editing = { type: t, id: item.id };
  if (t === 'entry') setMeal(item.meal);
  get('keep').hidden = true;
  get('formTitle').textContent = t === 'saved' ? 'Edit saved food' : 'Edit entry';
  get('add').textContent = 'Save changes';
  get('formTitle').scrollIntoView();
});
const go = d => { day = d; reset(); render(); };
const step = n => { const d = new Date(day + 'T12:00'); d.setDate(d.getDate() + n); go(key(d)); };
get('prev').onclick = () => step(-1); get('next').onclick = () => step(1);
get('pick').onchange = () => get('pick').value && go(get('pick').value);

// Targets on the Settings screen
get('goals').innerHTML = N.map(([k,n,u]) => `<span>${n}${u}<input id="goal_${k}" inputmode="decimal" placeholder="Not set" value="${food.goals[k] || ''}"></span>`).join('');
N.forEach(([k]) => get('goal_' + k).oninput = e => { food.goals[k] = num(e.target.value); commit(); });
render();
})();
