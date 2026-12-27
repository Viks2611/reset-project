// Saving and loading in this browser. "try" stops errors if storage is blocked (e.g. in a preview).
function load() {
  try { return JSON.parse(localStorage.getItem('resetProject')) || {}; } catch (e) { return {}; }
}
function save() {
  try { localStorage.setItem('resetProject', JSON.stringify(data)); } catch (e) { toast('Could not save on this device'); }
}
const data = load();
const get = id => document.getElementById(id);

// Date and greeting
const now = new Date();
const today = now.toDateString();
get('day').textContent = now.getDate();
get('date').textContent = now.toLocaleDateString('en-GB', { weekday: 'long', month: 'long', year: 'numeric' });
const h = now.getHours();
get('greet').textContent = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';

// Water and habits start fresh each day. The note stays.
if (data.date !== today) { data.date = today; data.water = 0; data.habits = {}; }

function showWater() {
  get('water').textContent = data.water;
  const goal = data.waterTarget;
  get('waterGoal').textContent = goal ? 'of ' + goal + ' glasses' : 'glasses, no target set';
  get('waterBar').style.width = (goal ? Math.min(data.water / goal * 100, 100) : 0) + '%';
}
get('more').onclick = () => { data.water++; showWater(); save(); };
get('less').onclick = () => { data.water = Math.max(0, data.water - 1); showWater(); save(); };
showWater();
window.refreshWater = showWater;

get('note').value = data.note || '';
get('note').oninput = e => { data.note = e.target.value; save(); };

// Switch between screens. Other sections are not built yet.
let timer;
function toast(message) {
  get('toast').textContent = message;
  clearTimeout(timer);
  timer = setTimeout(() => get('toast').textContent = '', 3500);
}
const navButtons = [...document.querySelectorAll('nav button')];
navButtons.forEach(button => {
  button.onclick = () => {
    const name = button.textContent;
    const screens = ['Dashboard', 'Nutrition', 'Workouts', 'Activity', 'Progress', 'Habits', 'Journal', 'Review', 'Settings'];
    if (!screens.includes(name)) return toast(name + ' is coming in a later step');
    screens.forEach(s => get(s.toLowerCase()).hidden = s !== name);
    navButtons.forEach(b => b.classList.toggle('on', b === button));
    window.scrollTo(0, 0);
  };
});

// Backups
const niceDate = text => new Date(text).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
function showLast() {
  get('last').textContent = data.lastBackup ? 'Last backup: ' + niceDate(data.lastBackup) : 'No backup yet';
}
showLast();

get('export').onclick = async () => {
  const exported = new Date().toISOString();
  const backup = { app: 'resetProject', version: 2, exported, data: { ...data, lastBackup: exported } };
  const fileName = 'reset-backup-' + exported.slice(0, 10) + '.json';
  const file = new File([JSON.stringify(backup)], fileName, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    // iPhone: opens the share sheet
    try { await navigator.share({ files: [file] }); }
    catch (e) { return toast('Backup was not saved'); }
  } else {
    // Laptop: downloads the file
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    toast('Check your Downloads folder');
  }
  data.lastBackup = exported;
  save();
  showLast();
};

let incoming = null;
const summary = d => Object.keys(d.food?.entries || {}).length + ' food days, ' + (d.train?.sessions?.length ?? Object.keys(d.train?.logs || {}).length) + ' workout sessions, ' + (d.journal?.length || 0) + ' journal entries';
get('choose').onclick = () => get('file').click();
get('file').onchange = async () => {
  const file = get('file').files[0];
  get('file').value = '';
  if (!file) return;
  incoming = null;
  get('confirm').hidden = true;
  try {
    const backup = JSON.parse(await file.text());
    if (backup.app !== 'resetProject' || !backup.data || typeof backup.data !== 'object' || backup.version > 2) throw new Error();
    incoming = backup.data;
    get('question').textContent = 'Replace what is on this device with the backup from ' + niceDate(backup.exported) + '? Here now: ' + summary(data) + '. In the backup: ' + summary(incoming) + '.';
    get('confirm').hidden = false;
  } catch (e) {
    toast('That is not a Reset Project backup file');
  }
};
get('cancel').onclick = () => { incoming = null; get('confirm').hidden = true; };
get('replace').onclick = () => {
  try {
    localStorage.setItem('resetProjectUndo', JSON.stringify(data));
    localStorage.setItem('resetProject', JSON.stringify(incoming));
    location.reload();
  } catch (e) {
    toast('This browser would not save the backup');
  }
};

// If the app was left open overnight, refresh it for the new day
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && new Date().toDateString() !== today) location.reload();
});

get('undo').onclick = () => {
  const old = localStorage.getItem('resetProjectUndo');
  if (!old) return toast('There is no import to undo');
  if (!confirm('Go back to how things were before the last import? Later changes will be lost.')) return;
  localStorage.setItem('resetProject', old);
  location.reload();
};
