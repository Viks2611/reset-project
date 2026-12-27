// Training: your programmes, sessions and history, all saved in data.train.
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
const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const uid = () => 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2,6);
const key = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => '&#'+c.charCodeAt(0)+';');
const val = v => parseFloat(String(v ?? '').replace(',','.')) || 0;
const CARDIO = ['Treadmill walk','Swimming','Mobility and stretching'];
const planned = x => ({ ex: x[0], sets: x[1], reps: x[2], kg: '', rest: '', note: '', cardio: CARDIO.includes(x[0]) });
const fromDays = (id, name, days) => ({ id, name, desc: '', workouts: [1,2,3,4,5,6,0].map(i => ({ id: id+'-'+i, name: days[i].title, day: DAYS[i], desc: '', ex: days[i].items.map(planned) })) });
T.names = T.names || {}; T.notes = T.notes || {}; T.pilates = T.pilates || {};
// One-time conversion of the earlier format. The old records are left in place as a safety copy.
if (!T.programmes) {
  T.programmes = (T.phases || []).map(p => fromDays('p'+p.id, p.name === 'Phase 1' ? 'My Current Programme' : p.name, p.days));
  const activeId = 'p' + T.active; T.active = T.programmes.length ? activeId : '';
  T.sessions = Object.entries(T.logs || {}).map(([date, l]) => ({ id: 's'+date, date, wid: activeId+'-'+l.day, done: !!l.done, note: '',
    name: T.programmes.find(p => p.id === activeId)?.workouts.find(w => w.id === activeId+'-'+l.day)?.name || 'Workout',
    items: Object.entries(l.items).map(([ex, e]) => ({ ...planned([ex, '', '']), done: e.done, log: e.note, rows: Array.from(e.sets, s => ({ kg: s?.[0] || '', reps: s?.[1] || '', done: !!e.done })) })) }));
}
T.sessions = T.sessions || [];
const title = id => T.names[id] || id;
let view = 'home', wid = '', sid = '', query = '', month = key(new Date()), chosen = '', open = new Set();
const prog = () => T.programmes.find(p => p.id === T.active && !p.archived);
const workout = () => prog().workouts.find(w => w.id === wid);
const session = () => T.sessions.find(s => s.id === sid);
const filled = i => (i.rows || []).filter(r => val(r.reps));
const history = ex => [...T.sessions].sort((a,b) => a.date.localeCompare(b.date)).flatMap(s => s.items.filter(i => i.ex === ex && filled(i).length).map(i => ({ s, rows: filled(i) })));
const show = rows => rows.map(r => (val(r.kg) ? r.kg+' kg × ' : '') + r.reps + (r.speed ? ' at '+r.speed+' km/h' : '') + (r.incline ? ', '+r.incline+'%' : '') + (r.dist ? ', '+r.dist+' km' : '')).join('; ');
const btn = (a, label, id='') => `<button data-w="${a}" data-id="${esc(id)}">${label}</button>`;
const inp = (f, label, v, extra='') => `<span>${label}<input data-f="${f}" value="${esc(v)}" ${extra}></span>`;
const num = 'inputmode="decimal"';

function home() {
  const p = prog(), live = T.programmes.filter(x => !x.archived);
  const monday = new Date(); monday.setDate(monday.getDate() - (monday.getDay()+6)%7);
  const since = n => { const d = new Date(monday); d.setDate(d.getDate()-n); return key(d); };
  const m = new Date(month+'T12:00'), y = m.getFullYear(), mo = m.getMonth();
  const names = [...new Set(T.sessions.flatMap(s => s.items.filter(i => filled(i).length).map(i => i.ex)))];
  const h = names.includes(chosen) ? history(chosen) : [];
  const chart = (label, f) => { const v = h.map(x => f(x.rows)), max = Math.max(...v, 1);
    return h.length ? `<p>${label}: latest ${v.at(-1)}, best ${Math.max(...v)}</p><svg viewBox="0 0 300 70" width="100%"><polyline fill="none" stroke="#BD9C65" stroke-width="2" points="${v.map((n,i) => (5+i*290/Math.max(1,v.length-1))+','+(65-n/max*60)).join(' ')}"/></svg>` : ''; };
  return `<article class="form"><h2>${p ? esc(p.name) : 'Choose a programme'}</h2><p class="soft">${p ? esc(p.desc) : 'Create your own, or start from a template.'}</p>
  ${live.length ? `<select data-f="active"><option value="">Switch programme</option>${live.map(x => `<option value="${x.id}" ${x.id === T.active ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>` : ''}
  <details><summary>Add or manage programmes</summary><input id="npName" placeholder="New programme name"><input id="npDesc" placeholder="Description or goal (optional)"><input id="npDays" ${num} placeholder="Number of training days">
  <div class="row">${btn('create','Create programme')}${btn('template','Use My Current Programme template')}</div>
  ${p ? `<div class="row">${btn('rename','Rename')}${btn('copy','Duplicate')}${btn('archive','Archive')}${btn('delete','Delete')}</div>` : ''}
  ${T.programmes.filter(x => x.archived).map(x => `<div class="row">${btn('restore','Restore '+esc(x.name), x.id)}</div>`).join('')}</details></article>
  ${p ? p.workouts.map(w => `<article><h3>${esc(w.day)}</h3><h2>${esc(w.name)}</h2><p class="soft">${w.ex.length ? w.ex.length+' exercises' : 'Rest or open day'}</p><div class="row">${btn('start','Start', w.id)}${btn('edit','Edit', w.id)}${btn('wup','↑', w.id)}${btn('wdel','Remove', w.id)}</div></article>`).join('') + `<div class="row">${btn('addw','Add workout')}</div>` : ''}
  <details><summary>History</summary><p>Completed sessions: ${T.sessions.filter(s => s.done && s.date >= since(0)).length} this week, ${T.sessions.filter(s => s.done && s.date >= since(21)).length} in the last four weeks</p>
  <p>${m.toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</p><div class="row">${btn('prevm','‹')}${btn('nextm','›')}</div><div class="cal">${'<span></span>'.repeat((new Date(y,mo,1).getDay()+6)%7)}${[...Array(new Date(y,mo+1,0).getDate())].map((_,i) => `<span class="${T.sessions.some(s => s.done && s.date === key(new Date(y,mo,i+1))) ? 'done' : ''}">${i+1}</span>`).join('')}</div>
  ${[...T.sessions].sort((a,b) => b.date.localeCompare(a.date)).map(s => `<div class="line"><span>${s.date}<br><small>${esc(s.name)}${s.done ? ', completed' : ''}</small></span><span>${btn('open','Open', s.id)}${btn('sdel','Delete', s.id)}</span></div>`).join('')}</details>
  <details><summary>Exercise progress</summary><div class="form"><select data-f="chosen"><option value="">Choose an exercise</option>${names.map(n => `<option value="${esc(n)}" ${n === chosen ? 'selected' : ''}>${esc(title(n))}</option>`).join('')}</select></div>
  ${chart('Heaviest weight (kg)', r => Math.max(...r.map(x => val(x.kg))))}${chart('Total reps or minutes', r => r.reduce((a,x) => a+val(x.reps), 0))}${chart('Sets completed', r => r.length)}${[...h].reverse().map(x => `<p>${x.s.date}: ${esc(show(x.rows))}</p>`).join('')}</details>
  <article class="form"><h2>Pilates arms, 7–10 minutes</h2><input type="date" data-f="pdate" value="${month}"><select data-f="pil"><option value="">Not done on this date</option>${[...Array(14)].map((_,i) => `<option value="${i+1}" ${T.pilates[month] === i+1 ? 'selected' : ''}>Completed day ${i+1} of 14</option>`).join('')}</select></article>`;
}
function editor() {
  const w = workout();
  return `<div class="row">${btn('home','‹ Done')}</div><article class="form">${inp('w.name','Workout name',w.name)}${inp('w.day','Day or label',w.day)}${inp('w.desc','Description',w.desc)}</article>
  ${w.ex.map((e,i) => `<article class="form" data-i="${i}"><input data-f="title" value="${esc(title(e.ex))}"><div class="grid">${inp('sets','Sets',e.sets,num)}${inp('reps','Reps or duration',e.reps)}${inp('kg','Weight (kg)',e.kg,num)}${inp('rest','Rest time',e.rest)}</div>${inp('note','Notes',e.note)}<select data-f="cardio"><option value="">Log weight and reps</option><option value="1" ${e.cardio ? 'selected' : ''}>Log time, speed, incline, distance</option></select><div class="row">${btn('up','↑',i)}${btn('remove','Remove',i)}</div></article>`).join('')}
  <article class="form"><h2>Add exercise</h2><input data-f="query" placeholder="Search or type a new name" value="${esc(query)}"><div id="found">${found()}</div></article>`;
}
function found() {
  const all = [...new Set([...Object.keys(LIB), ...T.programmes.flatMap(p => p.workouts.flatMap(w => w.ex.map(e => e.ex)))])];
  const q = query.trim().toLowerCase();
  return '<div class="row">' + all.filter(x => title(x).toLowerCase().includes(q)).slice(0,6).map(x => btn('pick', esc(title(x)), x)).join('') + (q ? btn('custom','Create "'+esc(query.trim())+'"') : '') + '</div>';
}
function logger() {
  const s = session();
  return `<div class="row">${btn('home','‹ Back')}</div><article class="form"><h2>${esc(s.name)}</h2>${inp('s.date','Date',s.date,'type="date"')}</article>
  ${s.items.map((e,i) => { const info = LIB[e.ex], past = history(e.ex).filter(x => x.s !== s), prev = past.filter(x => x.s.date <= s.date).at(-1), all = past.flatMap(x => x.rows);
    const cols = e.cardio ? [['reps','Minutes'],['speed','km/h'],['incline','Incline %'],['dist','km']] : [['kg','Weight (kg)'],['reps','Reps']];
    return `<details class="ex" data-i="${i}" ${open.has(i) ? 'open' : ''}><summary>${e.done ? '✓ ' : ''}${esc(title(e.ex))}</summary>
    <p class="soft">${prev ? `Last time (${prev.s.date}): ${esc(show(prev.rows))}` : 'No earlier record'}${all.length ? `<br>Best: ${e.cardio ? Math.max(...all.map(r => val(r.reps)))+' minutes' : Math.max(...all.map(r => val(r.kg)))+' kg, '+Math.max(...all.map(r => val(r.reps)))+' reps'}` : ''}${e.note ? '<br>'+esc(e.note) : ''}${e.rest ? '<br>Rest: '+esc(e.rest) : ''}</p>
    <div class="grid">${inp('sets','Planned sets today',e.sets,num)}${inp('reps','Planned reps today',e.reps)}</div>
    ${e.rows.map((r,n) => `<div class="set" data-n="${n}"><input type="checkbox" data-f="tick" aria-label="Set ${n+1} done" ${r.done ? 'checked' : ''}>${cols.map(c => `<input data-f="r.${c[0]}" placeholder="${c[1]}" aria-label="${c[1]}" value="${esc(r[c[0]])}" ${num}>`).join('')}</div>`).join('')}
    ${inp('log','Form, difficulty, energy',e.log)}<div class="row">${btn('addset','Add set',i)}${btn('lessset','Remove last set',i)}${btn('exdone', e.done ? 'Undo complete' : 'Exercise complete',i)}</div>
    <details><summary class="small">How to do it</summary><p>${info ? `${info[0]}. ${info[1]}.<br>${info[2]}<br><b>Avoid:</b> ${info[3]}<br><b>Alternative:</b> ${info[4]}` : 'No built-in instructions.'}</p>${inp('mine','My notes',T.notes[e.ex])}</details></details>`; }).join('')}
  <article class="form">${inp('s.note','Session notes',s.note)}<div class="row">${btn('finish', s.done ? '✓ Completed (undo)' : 'Complete workout')}</div></article>`;
}
function dash() {
  const t = prog()?.workouts.find(w => w.day.toLowerCase() === DAYS[new Date().getDay()].toLowerCase());
  const done = T.sessions.filter(s => s.date === key(new Date()) && s.done).at(-1);
  get('dashTrain').textContent = done?.name || t?.name || prog()?.name || 'No programme yet';
  get('dashTrainInfo').textContent = done ? 'Completed today' : t ? t.ex.length+' exercises' : 'Choose a workout in Workouts';
}
function render() { get('workouts').innerHTML = '<h1>Training</h1>' + (view === 'edit' ? editor() : view === 'log' ? logger() : home()); dash(); }
const commit = () => { save(); render(); };
const move = (a, i) => i > 0 && a.splice(i-1, 0, a.splice(i,1)[0]);
const copy = o => JSON.parse(JSON.stringify(o));
function addProg(p) { T.programmes.push(p); T.active = p.id; }

get('workouts').addEventListener('click', ev => {
  const b = ev.target.closest('[data-w]'); if (!b) return;
  const { w: a, id } = b.dataset, p = prog();
  open = new Set([...get('workouts').querySelectorAll('.ex[open]')].map(x => +x.dataset.i));
  if (a === 'create') { const name = get('npName').value.trim(); if (!name) return toast('Name your programme');
    const n = Math.min(14, val(get('npDays').value)); addProg({ id: uid(), name, desc: get('npDesc').value, workouts: Array.from({ length: n }, (_,i) => ({ id: uid(), name: 'Workout '+(i+1), day: 'Day '+(i+1), desc: '', ex: [] })) }); }
  if (a === 'template') addProg(fromDays(uid(), 'My Current Programme', start));
  if (a === 'rename') { const n = prompt('Programme name', p.name)?.trim(); if (n) p.name = n; }
  if (a === 'copy') { const c = copy(p); c.id = uid(); c.name += ' (copy)'; c.workouts.forEach(w => w.id = uid()); addProg(c); }
  if (a === 'archive') { p.archived = true; T.active = ''; }
  if (a === 'restore') { T.programmes.find(x => x.id === id).archived = false; T.active = id; }
  if (a === 'delete') { if (!confirm('Delete '+p.name+'? Your workout history is kept.')) return; T.programmes.splice(T.programmes.indexOf(p),1); T.active = ''; }
  if (a === 'addw') { wid = uid(); p.workouts.push({ id: wid, name: 'New workout', day: 'Any day', desc: '', ex: [] }); view = 'edit'; }
  if (a === 'edit') { wid = id; view = 'edit'; query = ''; }
  if (a === 'wup') move(p.workouts, p.workouts.findIndex(w => w.id === id));
  if (a === 'wdel') { if (!confirm('Remove this workout?')) return; p.workouts = p.workouts.filter(w => w.id !== id); }
  if (a === 'start') { wid = id; const w = workout(), today = key(new Date()); let s = T.sessions.find(x => x.wid === id && x.date === today);
    if (!s) { s = { id: uid(), date: today, wid: id, name: w.name, done: false, note: '', items: w.ex.map(e => ({ ...e, log: '', done: false, rows: Array.from({ length: Math.min(20, val(e.sets) || 1) }, () => ({ kg: e.kg, reps: '', done: false })) })) }; T.sessions.push(s); }
    sid = s.id; view = 'log'; open = new Set(); }
  if (a === 'open') { sid = id; view = 'log'; open = new Set(); }
  if (a === 'sdel') { if (!confirm('Delete this session?')) return; T.sessions = T.sessions.filter(s => s.id !== id); }
  if (a === 'home') view = 'home';
  if (a === 'prevm' || a === 'nextm') { const d = new Date(month+'T12:00'); d.setDate(1); d.setMonth(d.getMonth() + (a === 'prevm' ? -1 : 1)); month = key(d); }
  if (a === 'up') move(workout().ex, +id);
  if (a === 'remove') workout().ex.splice(+id, 1);
  if (a === 'pick' || a === 'custom') { let ex = id; if (a === 'custom') { ex = uid(); T.names[ex] = query.trim(); } workout().ex.push(planned([ex, '3', ''])); query = ''; }
  if (a === 'addset') session().items[id].rows.push({ kg: '', reps: '', done: false });
  if (a === 'lessset') session().items[id].rows.pop();
  if (a === 'exdone') session().items[id].done = !session().items[id].done;
  if (a === 'finish') session().done = !session().done;
  commit();
});
// Typing saves straight away without redrawing, so the keyboard stays open
get('workouts').addEventListener('input', ev => {
  const el = ev.target, f = el.dataset.f, v = el.value, box = el.closest('[data-i]'); if (!f) return;
  if (f === 'query') { query = v; get('found').innerHTML = found(); return; }
  if (f === 'active') { if (v) T.active = v; return commit(); }
  if (f === 'chosen') { chosen = v; render(); get('workouts').querySelectorAll('details')[2].open = true; return; }
  if (f === 'pdate') { if (v) month = v; return render(); }
  if (f === 'pil') { if (v) T.pilates[month] = +v; else delete T.pilates[month]; }
  else if (f.startsWith('w.')) workout()[f.slice(2)] = v;
  else if (f.startsWith('s.')) { if (v || f === 's.note') session()[f.slice(2)] = v; }
  else if (box) {
    const e = (view === 'edit' ? workout().ex : session().items)[box.dataset.i], row = el.closest('.set');
    if (f === 'title') { if (v.trim()) T.names[e.ex] = v.trim(); }
    else if (f === 'mine') T.notes[e.ex] = v;
    else if (f === 'tick') e.rows[row.dataset.n].done = el.checked;
    else if (f.startsWith('r.')) e.rows[row.dataset.n][f.slice(2)] = v;
    else e[f] = v;
  }
  save(); dash();
});
render();
})();
