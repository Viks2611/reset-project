// Training. Everything is stored in data.train, so backups include it automatically.
(() => {
// name: [muscles, equipment, how to, common mistakes, swap]
const LIB = {
'Barbell hip thrust':['Glutes, hamstrings','Barbell, sturdy bench or sofa','Upper back on the bench, bar padded over hips, feet flat. Drive through heels until hips are level, squeeze, lower slowly.','Arching the lower back; feet too far or too close.','Dumbbell glute bridge'],
'Dumbbell Romanian deadlift':['Hamstrings, glutes','Dumbbells','Knees soft, push hips back with weights close to legs and back flat. Stop at a hamstring stretch, then drive hips forward.','Rounding the back; turning it into a squat.','Barbell Romanian deadlift'],
'Band kickbacks':['Glutes','Resistance band','Anchor band at ankle, hold support, move one leg back without tipping.','Arching back; swinging.','Bodyweight kickback'],
'Band abductions':['Outer glutes','Resistance band','Band above knees. Press knees or legs outward, pause, return slowly.','Rocking; letting the band snap back.','Side-lying leg raise'],
'Single-arm dumbbell row':['Back, biceps','Dumbbell, bench','One hand supported, back flat. Pull elbow toward hip, lower slowly.','Twisting; shrugging.','Band row'],
'Resistance band lat pulldown':['Lats','Band, secure high anchor','Kneel facing anchor, pull elbows down to ribs, return with control.','Leaning far back; loose anchor.','Dumbbell pullover'],
'Reverse fly':['Rear shoulders, upper back','Light dumbbells or band','Hinge forward, open arms wide with soft elbows, lower slowly.','Using momentum; weights too heavy.','Band pull-apart'],
'Bicep curls':['Biceps','Dumbbells','Elbows by sides, curl up, lower slowly.','Swinging body; elbows drifting.','Band curl'],
'Dead bugs':['Core','Mat','On your back, arms up, knees bent over hips. Lower opposite arm and leg, keeping lower back down.','Back lifting; rushing.','Heel taps'],
'Goblet squat':['Quads, glutes','Dumbbell','Hold weight at chest, sit down between heels, stand through whole foot.','Heels lifting; knees caving in.','Band squat'],
'Bulgarian split squat':['Quads, glutes','Bench, optional dumbbells','Rear foot on bench, lower straight down, push up through front foot.','Front foot too close; wobbling (hold support).','Static split squat'],
'Calf raises':['Calves','Optional dumbbells','Rise onto toes, pause, lower fully.','Bouncing; short range.','Seated calf raise'],
'Dumbbell shoulder press':['Shoulders, triceps','Dumbbells','Brace, press from shoulder height to overhead, lower with control.','Arching lower back; flaring elbows.','Band press'],
'Dumbbell floor chest press':['Chest, triceps','Dumbbells, mat','On your back, press up, lower until upper arms touch the floor.','Bouncing elbows; bent wrists.','Push-ups'],
'Lateral raises':['Side shoulders','Light dumbbells','Raise arms to shoulder height, soft elbows, lower slowly.','Swinging; shrugging.','Band lateral raise'],
'Overhead triceps extensions':['Triceps','Dumbbell or band','Hold overhead, bend elbows to lower behind head, straighten.','Elbows flaring; arching back.','Band pushdown'],
'Floor chest fly':['Chest (optional)','Dumbbells, mat','On your back, open arms in a wide arc to the floor, bring together.','Straight locked elbows; going heavy.','Band fly'],
'Treadmill walk':['Heart, legs','Treadmill','Walk at a comfortable conversational pace.','Gripping the rails.','Outdoor walk'],
'Mobility and stretching':['Whole body','Mat','Move gently and breathe.','Forcing or bouncing.','Gentle yoga'],
'Swimming':['Whole body (optional)','Pool','Swim at an easy pace and rest as needed.','Holding your breath.','Walk']};
const P = (title, str='') => ({ title, items: str ? str.split(';').map(x => x.split('|')) : [] });
const start = { 1:P('Glutes and hamstrings','Barbell hip thrust|2|8–12;Dumbbell Romanian deadlift|2|8–12;Band kickbacks|2|12–15 per leg;Band abductions|2|15–20'),
2:P('Back, biceps and core','Single-arm dumbbell row|2|10–12 per arm;Resistance band lat pulldown|2|10–15;Reverse fly|2|12–15;Bicep curls|2|10–12;Dead bugs|2|8–10 per side'),
3:P('Active recovery','Treadmill walk|1|20–30 minutes;Mobility and stretching|1|as you like;Swimming|1|optional'),
4:P('Quads and glutes','Goblet squat|2|10–12;Bulgarian split squat|2|8–10 per leg;Band abductions|2|15–20;Calf raises|2|12–15'),
5:P('Shoulders, chest and triceps','Dumbbell shoulder press|2|8–10;Dumbbell floor chest press|2|10–12;Lateral raises|2|12–15;Overhead triceps extensions|2|10–12;Floor chest fly|2|10–12 (optional);Dead bugs|2|8–10 per side'),
6:P('Lifestyle movement: steps and anything you enjoy'), 0:P('Rest and weekly review') };
const T = data.train = data.train || {};
T.phases = T.phases || [{ id: 1, name: 'Phase 1', days: start }]; T.active = T.active || 1;
T.logs = T.logs || {}; T.notes = T.notes || {}; T.pilates = T.pilates || {};
const key = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const at = k => new Date(k+'T12:00');
const esc = s => String(s).replace(/[&<>"]/g, c => '&#'+c.charCodeAt(0)+';');
const val = v => parseFloat(String(v).replace(',','.')) || 0;
const todayKey = key(new Date()); let date = todayKey, open = new Set();
const phase = () => T.phases.find(p => p.id === T.active) || T.phases[0];
const weekday = () => T.logs[date]?.day ?? at(date).getDay();
const log = () => T.logs[date] = T.logs[date] || { day: weekday(), items: {} };
const entry = n => log().items[n] = log().items[n] || { sets: [], note: '' };
const list = () => { const planned = phase().days[weekday()].items;
  return planned.concat(Object.keys(T.logs[date]?.items || {}).filter(n => !planned.some(p => p[0] === n)).map(n => [n, '', ''])); };
const sets = e => (e?.sets || []).filter(s => s && val(s[1]));
const past = n => Object.keys(T.logs).sort().filter(d => sets(T.logs[d].items[n]).length);
const show = s => s.map(x => (val(x[0]) ? x[0]+' kg × ' : '') + x[1]).join(', ');
const top = s => s.reduce((b, x) => val(x[0]) > val(b[0]) || (val(x[0]) === val(b[0]) && val(x[1]) > val(b[1])) ? x : b, [0, 0]);
const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

get('workouts').innerHTML = `<h1>Training</h1><div class="form"><input type="date" id="tDate"><select id="tDay">${DAYS.map((d,i) => `<option value="${i}">${d} workout</option>`).join('')}</select></div>
<div id="session"></div>
<article class="form"><h2>Pilates arms, 7–10 minutes</h2><select id="pil"><option value="">Not done on this date</option>${[...Array(14)].map((_,i) => `<option value="${i+1}">Completed day ${i+1} of 14</option>`).join('')}</select><p class="soft" id="pilLast"></p></article>
<details><summary>History</summary><div id="hist"></div><div class="form"><select id="exPick"></select></div><div id="exHist"></div></details>
<details><summary>Edit programme and phases</summary><div class="form"><select id="phase"></select><div class="row"><button id="newPhase">Copy into a new phase</button></div>
<p class="soft">Editing the workout day chosen above. One exercise per line: name | sets | reps</p><input id="pTitle"><textarea id="pItems" rows="8"></textarea><div class="row"><button id="pSave">Save this day</button></div></div></details>`;

function render() {
  const day = phase().days[weekday()], L = T.logs[date];
  get('tDate').value = date; get('tDay').value = weekday();
  get('session').innerHTML = `<h2>${esc(day.title)}</h2><p class="soft">${esc(phase().name)}. Stop if something hurts.</p>` + list().map(([n, count, reps], i) => {
    const e = L?.items[n], info = LIB[n], all = past(n), prev = all.filter(d => d < date).pop();
    const before = prev ? sets(T.logs[prev].items[n]) : [], now = sets(e);
    const a = top(before), b = top(now);
    const up = prev && now.length && (val(b[0]) > val(a[0]) || (val(b[0]) === val(a[0]) && val(b[1]) > val(a[1])));
    const best = top(all.flatMap(d => sets(T.logs[d].items[n])));
    const rows = Math.max(+count || 1, e?.sets.length || 0);
    return `<details class="ex" data-i="${i}" ${open.has(i) ? 'open' : ''}><summary>${e?.done ? '✓ ' : ''}${esc(n)}</summary>
    <p>${count ? `${esc(count)} sets × ${esc(reps)}` : 'Logged earlier'}</p>
    <p class="soft">${prev ? `Last time (${prev}): ${esc(show(before))}` : 'No earlier record'}${all.length ? `<br>Best: ${esc(show([best]))}` : ''}${up ? '<br>Up on last time' : ''}</p>
    ${[...Array(rows)].map((_, s) => `<div class="grid"><span>Set ${s+1} weight (kg)<input inputmode="decimal" data-s="${s}" data-c="0" value="${esc(e?.sets[s]?.[0] ?? '')}"></span><span>Reps or minutes<input inputmode="decimal" data-s="${s}" data-c="1" value="${esc(e?.sets[s]?.[1] ?? '')}"></span></div>`).join('')}
    <input data-note placeholder="Form, difficulty, energy" value="${esc(e?.note || '')}">
    <div class="row"><button data-a="set">Add a set</button><button data-a="done">${e?.done ? 'Undo complete' : 'Mark complete'}</button></div>
    <details><summary class="small">How to do it</summary>${info ? `<p><b>Muscles:</b> ${info[0]}<br><b>Equipment:</b> ${info[1]}<br>${info[2]}<br><b>Avoid:</b> ${info[3]}<br><b>Alternative:</b> ${info[4]}</p>` : '<p>No instructions for this one yet. Add your own below.</p>'}<textarea data-mine placeholder="My notes about this exercise">${esc(T.notes[n] || '')}</textarea></details></details>`;
  }).join('') + `<div class="row"><button data-a="session">${L?.done ? '✓ Session complete (undo)' : 'Mark session complete'}</button></div>`;

  get('pil').value = T.pilates[date] || '';
  const last = Object.keys(T.pilates).sort().pop();
  get('pilLast').textContent = last ? `Latest: day ${T.pilates[last]} on ${last}` : '';

  const m = at(date), y = m.getFullYear(), mo = m.getMonth();
  const monday = at(date); monday.setDate(monday.getDate() - (monday.getDay()+6) % 7);
  const week = [...Array(7)].filter((_, i) => { const d = new Date(monday); d.setDate(d.getDate()+i); return T.logs[key(d)]?.done; }).length;
  const planned = Object.values(phase().days).filter(d => d.items.length).length;
  get('hist').innerHTML = `<p>Week of ${key(monday)}: ${week} sessions complete, ${planned} planned</p><p class="soft">${m.toLocaleDateString('en-GB',{month:'long',year:'numeric'})}. Tap a date to view or edit it.</p><div class="cal">${'MTWTFSS'.split('').map(x => `<span>${x}</span>`).join('')}${'<span></span>'.repeat((new Date(y,mo,1).getDay()+6)%7)}${[...Array(new Date(y,mo+1,0).getDate())].map((_, i) => { const k = key(new Date(y,mo,i+1)); return `<button data-d="${k}" class="${T.logs[k]?.done ? 'done' : ''}">${i+1}</button>`; }).join('')}</div>`;

  const names = [...new Set(Object.values(T.logs).flatMap(l => Object.keys(l.items)))].filter(n => past(n).length);
  const picked = get('exPick').value;
  get('exPick').innerHTML = '<option value="">Exercise history</option>' + names.map(n => `<option>${esc(n)}</option>`).join('');
  get('exPick').value = names.includes(picked) ? picked : ''; exHistory();

  get('phase').innerHTML = T.phases.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join(''); get('phase').value = T.active;
  get('pTitle').value = day.title; get('pItems').value = day.items.map(x => x.join(' | ')).join('\n');

  const t = phase().days[new Date().getDay()];
  get('dashTrain').textContent = t.title;
  get('dashTrainInfo').textContent = T.logs[todayKey]?.done ? 'Completed today' : t.items.length ? t.items.length + ' exercises' : 'No set exercises today';
}
function exHistory() { const n = get('exPick').value;
  get('exHist').innerHTML = n ? past(n).reverse().map(d => `<p>${d}: ${esc(show(sets(T.logs[d].items[n])))}</p>`).join('') : ''; }
function commit() { save(); render(); }
const go = d => { date = d; open.clear(); render(); };
get('tDate').onchange = () => get('tDate').value && go(get('tDate').value);
get('tDay').onchange = () => { log().day = +get('tDay').value; open.clear(); commit(); };
get('pil').onchange = () => { const v = get('pil').value; if (v) T.pilates[date] = +v; else delete T.pilates[date]; commit(); };
get('exPick').onchange = exHistory;
get('hist').onclick = e => e.target.dataset.d && go(e.target.dataset.d);
// Typing saves straight away without redrawing, so the keyboard stays open
get('session').addEventListener('input', ev => {
  const el = ev.target, box = el.closest('.ex'); if (!box) return;
  const n = list()[box.dataset.i][0];
  if ('mine' in el.dataset) T.notes[n] = el.value;
  else if ('note' in el.dataset) entry(n).note = el.value;
  else { const e = entry(n); (e.sets[el.dataset.s] = e.sets[el.dataset.s] || ['', ''])[el.dataset.c] = el.value; }
  save();
});
get('session').addEventListener('click', ev => {
  const a = ev.target.dataset.a; if (!a) return;
  open = new Set([...get('session').querySelectorAll('.ex[open]')].map(x => +x.dataset.i));
  if (a === 'session') log().done = !log().done;
  else {
    const i = +ev.target.closest('.ex').dataset.i, [n, count] = list()[i], e = entry(n);
    if (a === 'done') e.done = !e.done;
    else { const length = Math.max(+count || 1, e.sets.length); e.sets[length] = ['', '']; }
  }
  commit();
});
get('phase').onchange = () => { T.active = +get('phase').value; open.clear(); commit(); };
get('newPhase').onclick = () => { const name = prompt('Name of the new phase', 'Phase ' + (T.phases.length+1)); if (!name) return;
  const id = Date.now(); T.phases.push({ id, name, days: JSON.parse(JSON.stringify(phase().days)) }); T.active = id; commit(); toast('New phase created'); };
get('pSave').onclick = () => { phase().days[weekday()] = { title: get('pTitle').value.trim() || 'Workout',
  items: get('pItems').value.split('\n').map(l => l.split('|').map(x => x.trim())).filter(x => x[0]).map(x => [x[0], x[1] || '2', x[2] || '']) }; open.clear(); commit(); toast('Programme saved'); };
render();
})();
