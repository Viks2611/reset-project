// Saving and loading in this browser. "try" stops errors if storage is blocked (e.g. in a preview).
function load() {
  try { return JSON.parse(localStorage.getItem('resetProject')) || {}; } catch (e) { return {}; }
}
function save() {
  try { localStorage.setItem('resetProject', JSON.stringify(data)); } catch (e) {}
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
  get('waterBar').style.width = Math.min(data.water / 8 * 100, 100) + '%';
}
get('more').onclick = () => { data.water++; showWater(); save(); };
get('less').onclick = () => { data.water = Math.max(0, data.water - 1); showWater(); save(); };
showWater();

const boxes = [...document.querySelectorAll('input[type=checkbox]')];
function showCount() {
  get('count').textContent = boxes.filter(b => b.checked).length + ' of ' + boxes.length + ' done';
}
if (!data.habits || Array.isArray(data.habits)) data.habits = {};
boxes.forEach(box => {
  const name = box.parentElement.textContent.trim();
  box.checked = !!data.habits[name];
  box.onchange = () => { data.habits[name] = box.checked; showCount(); save(); };
});
showCount();

get('note').value = data.note || '';
get('note').oninput = e => { data.note = e.target.value; save(); };

// Other sections are not built yet
let timer;
document.querySelectorAll('nav button:not(.on)').forEach(button => {
  button.onclick = () => {
    get('toast').textContent = button.textContent + ' is coming in a later step';
    clearTimeout(timer);
    timer = setTimeout(() => get('toast').textContent = '', 2500);
  };
});
