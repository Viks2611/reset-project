// Activity, body progress and habits. All saved inside data, so backups include them.
(() => {
const key = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const back = (k, n) => { const d = new Date(k+'T12:00'); d.setDate(d.getDate()-n); return key(d); };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => '&#'+c.charCodeAt(0)+';');
const val = id => parseFloat(get(id).value.replace(',','.')) || '';
const field = (id, label) => `<span>${label}<input id="${id}" inputmode="decimal"></span>`;
const btns = (a, id) => `<span><button data-a="${a}edit" data-id="${id}">Edit</button><button data-a="${a}del" data-id="${id}">Delete</button></span>`;
const now = key(new Date());
const A = data.activity = data.activity || { days: {}, sessions: [], target: '' };
const B = data.body = data.body || [];
const H = data.habitList = data.habitList || ['Skincare','Ten minutes outdoors','Read before bed','Reach my step target','Complete planned workout or recovery','Meet my protein target','Meet my fibre target','Drink enough water','Complete my daily arm workout','Journal or reflect'];
const L = data.habitLog = data.habitLog || { [now]: { ...data.habits } };
let aDate = now, hDate = now, editS = null, editB = null;
const M = [['weight','Weight (kg)'],['waist','Waist (cm)'],['hip','Hips (cm)'],['chest','Chest (cm)'],['arm','Upper arm (cm)'],['thigh','Thigh (cm)']];

get('activity').innerHTML = `<h1>Activity</h1><article class="form"><input type="date" id="aDate"><div class="grid">${field('steps','Steps')}${field('target','Daily step target')}</div></article>
<article class="form"><h2>Add a session</h2><select id="sType"><option>Treadmill</option><option>Swimming</option><option>Other movement or cardio</option></select><input id="sName" placeholder="Description (optional)"><div class="grid">${field('min','Minutes')}${field('speed','Speed (km/h)')}${field('incline','Incline (%)')}${field('dist','Distance (km)')}</div><div class="row"><button id="sSave">Save session</button></div></article>
<article id="aWeek"></article>`;
get('progress').innerHTML = `<h1>Body progress</h1><article class="form"><h2 id="bTitle">New entry</h2><input type="date" id="bDate"><div class="grid">${M.map(([k,l]) => field('b_'+k,l)).join('')}</div><input id="other" placeholder="Other measurements, e.g. calf 35 cm"><textarea id="bNote" placeholder="Notes"></textarea><input id="photo" placeholder="Progress photo date and notes"><p class="soft">Keep the photos themselves in your phone’s Photos app. They are not stored here.</p><div class="row"><button id="bSave">Save entry</button></div></article>
<article class="form"><h2>Over time</h2><select id="metric">${M.map(([k,l]) => `<option value="${k}">${l}</option>`).join('')}</select><div id="chart"></div></article><article id="bList"></article>`;
get('habits').innerHTML = `<h1>Habits</h1><article class="form"><input type="date" id="hDate"><p id="hPct"></p><div id="hRows"></div><input id="hNew" placeholder="New habit"><div class="row"><button id="hAdd">Add habit</button></div></article><article id="hCal"></article>`;

const ticks = d => H.filter(n => L[d]?.[n]).length;
const pct = d => H.length ? Math.round(ticks(d) / H.length * 100) : 0;
function streak(n) { let d = L[now]?.[n] ? now : back(now,1), c = 0; while (L[d]?.[n]) { c++; d = back(d,1); } return c; }
const boxes = d => H.map((n,i) => `<label><input type="checkbox" data-i="${i}" ${L[d]?.[n] ? 'checked' : ''}>${esc(n)}</label>`).join('');

function render() {
  get('aDate').value = aDate; get('steps').value = A.days[aDate] ?? ''; get('target').value = A.target;
  get('aWeek').innerHTML = '<h2>Seven days</h2>' + [...Array(7)].map((_,i) => { const d = back(aDate,i);
    return `<p class="line"><b>${d}</b><span>${A.days[d] || 0} steps</span></p>` + data.train.sessions.filter(s => s.date === d).flatMap(s => s.items.filter(i => i.cardio).flatMap(i => i.rows.filter(r => r.reps || r.dist).map(r => `<p><small>From Workouts: ${esc(data.train.names[i.ex] || i.ex)}${[r.reps && ', '+r.reps+' min', r.speed && ', '+r.speed+' km/h', r.incline && ', '+r.incline+'% incline', r.dist && ', '+r.dist+' km'].map(x => esc(x || '')).join('')}</small></p>`))).join('') + A.sessions.filter(s => s.date === d).map(s => `<div class="line"><span>${esc(s.type)} ${esc(s.name)}<br><small>${[s.min && s.min+' min', s.speed && s.speed+' km/h', s.incline && s.incline+'% incline', s.dist && s.dist+' km'].filter(Boolean).join(', ')}</small></span>${btns('s', s.id)}</div>`).join(''); }).join('');

  B.sort((a,b) => a.date.localeCompare(b.date));
  const k = get('metric').value || 'weight', pts = B.filter(e => e[k]);
  const v = pts.map(e => e[k]), lo = Math.min(...v), span = Math.max(...v) - lo || 1;
  const xy = pts.map((e,i) => [10 + i * 280 / Math.max(1, pts.length-1), 90 - (e[k]-lo) / span * 80]);
  get('chart').innerHTML = pts.length ? `<svg viewBox="0 0 300 100" width="100%"><polyline fill="none" stroke="#BD9C65" stroke-width="2" points="${xy.join(' ')}"/>${xy.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#F7EEE5"/>`).join('')}</svg><p>Latest ${v.at(-1)}, change since first entry ${+(v.at(-1)-v[0]).toFixed(1)}</p><p class="soft">${pts[0].date} to ${pts.at(-1).date}</p>` : '<p class="soft">No entries for this measurement yet</p>';
  get('bList').innerHTML = '<h2>Entries</h2>' + [...B].reverse().map(e => `<div class="line"><span><b>${e.date}</b><br><small>${esc([...M.filter(m => e[m[0]]).map(m => m[1]+': '+e[m[0]]), e.other, e.note, e.photo].filter(Boolean).join(', '))}</small></span>${btns('b', e.id)}</div>`).join('');

  get('hDate').value = hDate;
  get('hPct').textContent = pct(hDate) + '% complete';
  get('hRows').innerHTML = H.map((n,i) => `<label><input type="checkbox" data-i="${i}" ${L[hDate]?.[n] ? 'checked' : ''}><span>${esc(n)}<br><small class="soft">${streak(n)} day streak</small></span></label><div class="row"><button data-a="hedit" data-id="${i}">Rename</button><button data-a="hdel" data-id="${i}">Remove</button></div>`).join('');
  const m = new Date(hDate+'T12:00'), y = m.getFullYear(), mo = m.getMonth();
  const week = Math.round([...Array(7)].reduce((s,_,i) => s + pct(back(hDate,i)), 0) / 7);
  get('hCal').innerHTML = `<h2>${m.toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</h2><p>Seven-day consistency: ${week}%</p><p class="soft">Gold means every habit done. Tap a date to view it.</p><div class="cal">${'<span></span>'.repeat((new Date(y,mo,1).getDay()+6)%7)}${[...Array(new Date(y,mo+1,0).getDate())].map((_,i) => { const d = key(new Date(y,mo,i+1)); return `<button data-a="day" data-id="${d}" class="${pct(d) === 100 ? 'done' : ''}">${i+1}<br><small>${pct(d) || '·'}</small></button>`; }).join('')}</div>`;

  // Dashboard
  const steps = A.days[now] || 0;
  get('dashSteps').textContent = steps.toLocaleString('en-GB');
  get('dashStepGoal').textContent = A.target ? 'of ' + A.target.toLocaleString('en-GB') : 'no target set';
  get('dashStepBar').style.width = (A.target ? Math.min(100, steps / A.target * 100) : 0) + '%';
  get('dashHabits').innerHTML = boxes(now);
  get('count').textContent = ticks(now) + ' of ' + H.length + ' done';
  const last = B.at(-1);
  get('dashBody').textContent = last ? [last.date, last.weight && last.weight+' kg', last.waist && 'waist '+last.waist+' cm'].filter(Boolean).join(', ') : 'No entries yet';
}
const commit = () => { save(); render(); };
const tick = (d, el) => { (L[d] = L[d] || {})[H[el.dataset.i]] = el.checked; commit(); };
get('dashHabits').onchange = e => tick(now, e.target);
get('hRows').onchange = e => tick(hDate, e.target);
get('aDate').onchange = () => { aDate = get('aDate').value || now; render(); };
get('hDate').onchange = () => { hDate = get('hDate').value || now; render(); };
get('steps').onchange = () => { A.days[aDate] = Math.round(val('steps') || 0); commit(); };
get('target').onchange = () => { A.target = val('target'); commit(); };
get('sSave').onclick = () => {
  const s = { id: editS || Date.now(), date: aDate, type: get('sType').value, name: get('sName').value.trim() };
  ['min','speed','incline','dist'].forEach(k => s[k] = val(k));
  if (!s.min) return toast('Enter the minutes');
  A.sessions = A.sessions.filter(x => x.id !== s.id).concat(s); data.activity.sessions = A.sessions;
  editS = null; ['sName','min','speed','incline','dist'].forEach(k => get(k).value = ''); commit(); toast('Saved');
};
get('bDate').value = now;
get('metric').onchange = render;
get('bSave').onclick = () => {
  const e = { id: editB || Date.now(), date: get('bDate').value || now, other: get('other').value.trim(), note: get('bNote').value.trim(), photo: get('photo').value.trim() };
  M.forEach(([k]) => e[k] = val('b_'+k));
  if (!M.some(([k]) => e[k]) && !e.other && !e.note && !e.photo) return toast('Enter something first');
  const i = B.findIndex(x => x.id === e.id); if (i < 0) B.push(e); else B[i] = e;
  editB = null; get('bTitle').textContent = 'New entry';
  [...M.map(m => 'b_'+m[0]),'other','bNote','photo'].forEach(k => get(k).value = ''); commit(); toast('Saved');
};
get('hAdd').onclick = () => { const n = get('hNew').value.trim(); if (!n || H.includes(n)) return toast('Enter a new habit name'); H.push(n); get('hNew').value = ''; commit(); };
document.querySelector('main').addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]'); if (!b) return;
  const { a, id } = b.dataset;
  if (a === 'day') { hDate = id; return render(); }
  if (a === 'sedit') { const s = A.sessions.find(x => x.id == id); editS = s.id; get('sType').value = s.type; ['min','speed','incline','dist'].forEach(k => get(k).value = s[k]); get('sName').value = s.name; return get('sType').scrollIntoView(); }
  if (a === 'bedit') { const e = B.find(x => x.id == id); editB = e.id; M.forEach(([k]) => get('b_'+k).value = e[k]); get('bDate').value = e.date; get('other').value = e.other; get('bNote').value = e.note; get('photo').value = e.photo; get('bTitle').textContent = 'Edit entry'; return get('bTitle').scrollIntoView(); }
  if (a === 'sdel' && confirm('Delete this session?')) { A.sessions = A.sessions.filter(x => x.id != id); commit(); }
  if (a === 'bdel' && confirm('Delete this entry?')) { B.splice(B.findIndex(x => x.id == id), 1); commit(); }
  if (a === 'hdel' && confirm('Remove ' + H[id] + '?')) { H.splice(id, 1); commit(); }
  if (a === 'hedit') { const old = H[id], n = prompt('Rename habit', old)?.trim(); if (!n || H.includes(n)) return;
    H[id] = n; Object.values(L).forEach(d => { if (old in d) { d[n] = d[old]; delete d[old]; } }); commit(); }
});
window.refreshTracking = render;
render();
})();
