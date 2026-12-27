// Journal, weekly review, extra settings and the dashboard weekly summary.
(() => {
const key = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const add = (k,n) => { const d = new Date(k+'T12:00'); d.setDate(d.getDate()+n); return key(d); };
const monday = k => add(k, -((new Date(k+'T12:00').getDay()+6)%7));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => '&#'+c.charCodeAt(0)+';');
const J = data.journal = data.journal || [], R = data.reviews = data.reviews || {}, P = data.profile = data.profile || {};
const now = key(new Date()); let edit = null;
const F = [['mood','How I feel'],['text','General life'],['training','Workouts'],['food','Nutrition'],['tags','Tags, separated by commas']];
const RF = [['well','What went well'],['struggle','What I struggled with'],['improve','What I want to improve next week']];
const score = (id,l) => `<select id="${id}"><option value="">${l}: not recorded</option>${[1,2,3,4,5].map(n => `<option value="${n}">${l}: ${n} of 5</option>`).join('')}</select>`;

get('journal').innerHTML = `<h1>Journal</h1><article class="form"><h2 id="jTitle">New entry</h2><input type="date" id="jDate" value="${now}">${score('energy','Energy')}${score('motivation','Motivation')}${F.map(([k,l]) => `<textarea id="j_${k}" placeholder="${l}" rows="${k === 'mood' || k === 'tags' ? 1 : 3}"></textarea>`).join('')}<div class="row"><button id="jSave">Save entry</button><button id="jNote">Copy dashboard note here</button></div></article>
<article class="form"><input id="search" placeholder="Search entries and tags"><div id="jList"></div></article>`;
get('review').innerHTML = `<h1>Weekly review</h1><article class="form"><input type="date" id="wDate" value="${now}"><div id="wStats"></div>${RF.map(([k,l]) => `<textarea id="r_${k}" placeholder="${l}" rows="3"></textarea>`).join('')}</article><article id="wPast"></article>`;

function stats(start) {
  const days = [...Array(7)].map((_,i) => add(start,i)), mean = a => a.length ? Math.round(a.reduce((s,x) => s+x, 0) / a.length) : null;
  const steps = days.map(d => data.activity.days[d]).filter(Boolean);
  const meals = days.map(d => data.food.entries[d]).filter(l => l && l.length);
  const sum = (l,k) => l.reduce((s,e) => s + e[k]*e.qty, 0), goal = data.food.goals.p;
  const habits = days.filter(d => d <= now).map(d => data.habitList.length ? data.habitList.filter(n => data.habitLog[d]?.[n]).length / data.habitList.length * 100 : 0);
  const body = data.body.filter(e => e.weight && e.date <= days[6]).sort((a,b) => a.date.localeCompare(b.date));
  const last = body.at(-1), prev = body.at(-2);
  return [['Average daily steps', mean(steps) ?? 'none recorded'],
    ['Workouts completed', data.train.sessions.filter(s => s.done && days.includes(s.date)).length],
    ['Food logged', meals.length + ' of 7 days' + (meals.length ? `, average ${mean(meals.map(l => sum(l,'cal')))} calories` : '')],
    ['Protein target met', goal ? meals.filter(l => sum(l,'p') >= goal).length + ' of ' + meals.length + ' logged days' : 'no target set'],
    ['Habits completed', (mean(habits) ?? 0) + '%'],
    ['Weight', last && last.date >= start ? last.weight + ' kg' + (prev ? `, ${+(last.weight-prev.weight).toFixed(1)} kg since ${prev.date}` : '') : 'not recorded this week']]
    .map(([a,b]) => `<p class="line"><b>${a}</b><span>${b}</span></p>`).join('');
}
function list() {
  const q = get('search').value.toLowerCase();
  get('jList').innerHTML = [...J].sort((a,b) => b.date.localeCompare(a.date)).filter(e => Object.values(e).join(' ').toLowerCase().includes(q)).map(e =>
    `<div class="entry"><p><b>${e.date}</b></p><p class="soft">${[e.energy && 'Energy '+e.energy, e.motivation && 'Motivation '+e.motivation].filter(Boolean).join(', ')}</p>${F.filter(f => e[f[0]]).map(([k,l]) => `<p><small>${k === 'tags' ? 'Tags' : l}</small><br>${esc(e[k])}</p>`).join('')}<div class="row"><button data-j="edit" data-id="${e.id}">Edit</button><button data-j="del" data-id="${e.id}">Delete</button></div></div>`).join('') || '<p class="soft">No entries found</p>';
}
function week() {
  const w = monday(get('wDate').value || now);
  get('wStats').innerHTML = `<p class="soft">Week starting ${w}. Figures fill in from your records.</p>` + stats(w);
  RF.forEach(([k]) => get('r_'+k).value = R[w]?.[k] || '');
  past();
}
function past() {
  get('wPast').innerHTML = '<h2>Previous reviews</h2>' + (Object.keys(R).sort().reverse().map(w => `<details><summary>Week of ${w}</summary>${stats(w)}${RF.filter(f => R[w][f[0]]).map(([k,l]) => `<p><b>${l}</b><br>${esc(R[w][k])}</p>`).join('')}</details>`).join('') || '<p class="soft">None yet</p>');
}
function dash() {
  get('dashWeek').innerHTML = stats(monday(now));
  const p = Math.round((data.food.entries[now] || []).reduce((s,e) => s + e.p*e.qty, 0)), g = data.food.goals.p, c = data.food.goals.cal;
  get('dashProtein').textContent = `Protein ${p} g` + (g ? ` of ${g} g` : '');
  const used = Math.round((data.food.entries[now] || []).reduce((s,e) => s + e.cal*e.qty, 0));
  if (c) get('dashGoal').textContent = `of ${c} calories, ${Math.abs(c-used)} ${used > c ? 'over' : 'remaining'}`;
}
// Refresh the dashboard summary whenever anything is saved
const saveOnly = save; save = () => { saveOnly(); dash(); };

get('jSave').onclick = () => {
  const e = { id: edit || Date.now(), date: get('jDate').value || now, energy: get('energy').value, motivation: get('motivation').value };
  F.forEach(([k]) => e[k] = get('j_'+k).value.trim());
  if (!e.energy && !e.motivation && !F.some(f => e[f[0]])) return toast('Write something first');
  const i = J.findIndex(x => x.id === e.id); if (i < 0) J.push(e); else J[i] = e;
  edit = null; get('jTitle').textContent = 'New entry'; get('jDate').value = now;
  ['energy','motivation',...F.map(f => 'j_'+f[0])].forEach(k => get(k).value = '');
  save(); list(); toast('Saved');
};
get('jNote').onclick = () => get('j_text').value = [get('j_text').value, data.note].filter(Boolean).join('\n');
get('search').oninput = list;
get('jList').onclick = ev => {
  const { j, id } = ev.target.dataset; if (!j) return;
  const i = J.findIndex(x => x.id == id), e = J[i];
  if (j === 'del') { if (confirm('Delete this entry?')) { J.splice(i,1); save(); list(); } return; }
  edit = e.id; ['date','energy','motivation'].forEach(k => get(k === 'date' ? 'jDate' : k).value = e[k]);
  F.forEach(([k]) => get('j_'+k).value = e[k]); get('jTitle').textContent = 'Edit entry'; get('jTitle').scrollIntoView();
};
get('wDate').onchange = week;
RF.forEach(([k]) => get('r_'+k).oninput = ev => { const w = monday(get('wDate').value || now); (R[w] = R[w] || {})[k] = ev.target.value; save(); past(); });

// Settings
const set = [['height','Height (cm)',P,'height'],['start','Starting weight (kg)',P,'start'],['stepT','Daily step target',data.activity,'target'],['waterT','Water target (glasses)',data,'waterTarget']];
get('me').innerHTML = set.map(([id,l]) => `<span>${l}<input id="${id}" inputmode="decimal" placeholder="Not set"></span>`).join('');
set.forEach(([id,,obj,k]) => { get(id).value = obj[k] || '';
  get(id).onchange = () => { obj[k] = parseFloat(get(id).value.replace(',','.')) || ''; save(); window.refreshTracking(); window.refreshWater(); }; });
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => [...document.querySelectorAll('nav button')].find(n => n.textContent === b.dataset.go).click());
document.querySelector('nav').addEventListener('click', () => { week(); dash(); });
list(); week(); dash();
})();
