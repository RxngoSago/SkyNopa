'use strict';
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const FILMS = [['The Notebook','notebook'],['Rye Lane','ryelane'],['Sylvie’s Love','sylvie'],['Your Name','your'],['Entergalactic','entergalactic'],['Guava Island','guavaisland']];
const CORN = [['Salted','tub','salted'],['Buttered','tub','buttered'],['Caramel','tub','caramel']];
const DRINK = [['Blue raspberry slushie','slush','blue'],['Strawberry slushie','slush','berry'],['White wine','wine','white']];
const FOOD = [['Order in','Someone else cooks, we stay on the sofa'],['Cook together','Three easy ones, with a list for each'],['Shop run','A list built from your picks'],['Surprise me','Sky chooses and says nothing']];
const WHO = ['Sky','Masivanda','Both of us'];
const DISHES = {
  'Loaded nachos': ['Tortilla chips','Grated cheddar','Black beans','Salsa','Soured cream','Jalapeños'],
  'Flatbread pizzas': ['Flatbreads or naan','Tomato purée','Mozzarella','Peppers','Pepperoni or mushrooms'],
  'Sticky wings': ['Chicken wings','Honey','Soy sauce','Garlic','Oven chips']
};
const APPS = [['Deliveroo','https://deliveroo.co.uk/'],['Uber Eats','https://www.ubereats.com/gb'],['Just Eat','https://www.just-eat.co.uk/']];
const PRIZES = ['Full control of the blanket','One long shoulder rub','You pick the next three films','No washing up tonight','Breakfast in bed tomorrow'];
const DODGES = ['Nice try, my love!','Hey there Peter, think again…','You’re funny! But no handidi.','The Yes button is lonely…','Plot twist: No isn’t working!','Error 404: “No” not found.'];
const STEPS = ['film','snacks','food','ticket'];

const pick = { film:null, corn:null, drink:null, food:null, who:0, prize:0 };
let scene = 'invite', shared = false, dish = 'Loaded nachos', ticks = new Set();

// Everything is written as text, never as HTML.
function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k in n ? n[k] = v : n.setAttribute(k, v);
  n.append(...kids); return n;
}
function icon(name, cls) {
  const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS,'svg'), u = document.createElementNS(NS,'use');
  s.setAttribute('viewBox', name === 'kernel' ? '0 0 40 38' : '0 0 60 64'); s.setAttribute('aria-hidden','true'); s.setAttribute('class', cls);
  u.setAttribute('href','#' + name); s.append(u); return s;
}

/* Options */
function option(group, i, ...inner) {
  const input = el('input', { type:'radio', name:group, value:String(i) });
  input.addEventListener('change', () => { pick[group] = i; if (group === 'food' || group === 'who') starter(); bar(); });
  return el('label', {}, input, el('span', { className:'opt' }, ...inner));
}
FILMS.forEach(([n, f], i) => $('films').append(option('film', i, el('img', { src:`img/${f}.webp`, alt:'', width:480, height:720 }), el('span', { className:'name' }, n))));
CORN.forEach(([n, s, c], i) => $('corn').append(option('corn', i, icon(s, 'pic ' + c), el('span', { className:'name' }, n))));
DRINK.forEach(([n, s, c], i) => $('drink').append(option('drink', i, icon(s, 'pic ' + c), el('span', { className:'name' }, n))));
FOOD.forEach(([n, d], i) => $('food').append(option('food', i, el('span', { className:'name' }, n), el('span', { className:'sub' }, d))));
WHO.forEach((n, i) => $('who').append(option('who', i, el('span', { className:'name' }, n))));
function sync() {
  for (const g of ['film','corn','drink','food','who'])
    document.querySelectorAll(`input[name=${g}]`).forEach(r => { r.checked = pick[g] === Number(r.value); });
}

/* Food starter */
function shopList() {
  const l = [];
  if (pick.corn !== null) l.push(CORN[pick.corn][0] + ' popcorn');
  if (pick.drink !== null) l.push(DRINK[pick.drink][0]);
  return l.concat('Something chocolatey', 'Ice', 'Crisps and a dip', 'Pizza for later');
}
function checklist(items) {
  const ul = el('ul', { className:'checks' });
  items.forEach(t => {
    const c = el('input', { type:'checkbox', checked:ticks.has(t) });
    c.addEventListener('change', () => { c.checked ? ticks.add(t) : ticks.delete(t); });
    ul.append(el('li', {}, el('label', {}, c, el('span', {}, t))));
  });
  const say = el('p', { className:'reply', role:'status' });
  const b = el('button', { className:'btn quiet', type:'button' }, 'Send the list');
  b.addEventListener('click', () => share('Food for movie night:\n' + items.map(t => (ticks.has(t) ? '✓ ' : '• ') + t).join('\n'), say));
  return [ul, b, say];
}
function starter() {
  const box = $('starter'), who = WHO[pick.who]; box.replaceChildren();
  if (pick.food === null) { box.append(el('p', {}, 'Choose how you’re eating and the first step shows up here.')); return; }
  const lead = pick.who === 2 ? 'You’re both on it.' : `${who} is on it.`;
  if (pick.food === 0) {
    box.append(el('h3', {}, 'Open an app and order'), el('p', {}, `${lead} Order before the film starts so nobody has to pause it.`));
    const d = el('div', { className:'apps' });
    APPS.forEach(([n, u]) => d.append(el('a', { className:'btn quiet', href:u, target:'_blank', rel:'noopener noreferrer' }, n)));
    box.append(d);
  } else if (pick.food === 1) {
    box.append(el('h3', {}, 'Choose a dish'), el('p', {}, `${lead} Tick off what’s already in the kitchen.`));
    const f = el('fieldset', { className:'seg' }, el('legend', { className:'vh' }, 'Dish'));
    Object.keys(DISHES).forEach(n => {
      const r = el('input', { type:'radio', name:'dish', checked:n === dish });
      r.addEventListener('change', () => { dish = n; starter(); document.querySelector('input[name=dish]:checked').focus(); });
      f.append(el('label', {}, r, el('span', { className:'opt' }, el('span', { className:'name' }, n))));
    });
    box.append(f, ...checklist(DISHES[dish]));
  } else if (pick.food === 2) {
    box.append(el('h3', {}, 'Your shopping list'), el('p', {}, `${lead} Tick things off as they go in the basket.`), ...checklist(shopList()));
  } else {
    box.append(el('h3', {}, 'Nothing to do'), el('p', {}, 'Sky sorts the food. You find out when it lands on the coffee table.'));
  }
}

/* Moving between scenes */
const ready = () => scene === 'film' ? pick.film !== null : scene === 'snacks' ? pick.corn !== null && pick.drink !== null : pick.food !== null;
function bar() {
  const i = STEPS.indexOf(scene); $('bar').hidden = i < 0 || scene === 'ticket';
  [...$('steps').children].forEach((li, n) => { n === i ? li.setAttribute('aria-current','step') : li.removeAttribute('aria-current'); li.classList.toggle('done', n < i); });
  $('next').disabled = !ready(); $('next').textContent = scene === 'food' ? 'Get ticket' : 'Next';
}
function go(to, focus = true) {
  const swap = () => {
    document.querySelectorAll('.scene').forEach(s => { s.hidden = s.id !== 's-' + to; });
    scene = to; if (to === 'food') starter(); bar(); scrollTo(0, 0);
    if (to === 'ticket') ticket();
    if (focus) $('s-' + to).querySelector('h1,h2').focus({ preventScroll:true });
  };
  const root = document.documentElement;
  if (calm.matches || root.dataset.look !== 'velvet' || to === scene || !focus) { swap(); return; }
  root.classList.add('closed'); setTimeout(() => { swap(); root.classList.remove('closed'); }, 420);
}
$('next').addEventListener('click', () => { if (ready()) go(STEPS[STEPS.indexOf(scene) + 1]); });
$('back').addEventListener('click', () => { const i = STEPS.indexOf(scene); go(i ? STEPS[i - 1] : 'invite'); });

/* Countdown */
let endLeader = null;
function countdown(then) {
  if (calm.matches) { then(); return; }
  const L = $('leader'); let n = 3, t; L.hidden = false; L.focus();
  endLeader = () => { clearTimeout(t); endLeader = null; then(); L.hidden = true; popcorn(innerWidth / 2, innerHeight * .4, 30); };
  (function beat() {
    if (!n) { endLeader(); return; }
    $('count').textContent = n--;
    $('sweep').animate([{ strokeDashoffset:427 }, { strokeDashoffset:0 }], { duration:600 });
    t = setTimeout(beat, 600);
  })();
}
$('leader').addEventListener('click', () => endLeader && endLeader());
$('yes').addEventListener('click', () => countdown(() => go('film')));
const any = n => Math.floor(Math.random() * n);
$('quick').addEventListener('click', () => {
  Object.assign(pick, { film:any(6), corn:any(3), drink:any(3), food:any(4), who:any(3), prize:any(5) }); sync();
  countdown(() => go('ticket'));
});

/* The No button runs away six times, then becomes a real answer. */
let dodges = 0;
function dodge() {
  const b = $('no'), s = $('s-invite').getBoundingClientRect(), y = $('yes').getBoundingClientRect(), was = b.getBoundingClientRect();
  const m = new DOMMatrix(getComputedStyle(b).transform), home = { x:was.left - m.e, y:was.top - m.f };
  const top = Math.max(s.top, 64), bottom = Math.min(s.bottom, innerHeight) - was.height - 8;
  let x = home.x, yy = home.y;
  for (let i = 0; i < 40; i++) {
    x = 12 + Math.random() * (document.documentElement.clientWidth - was.width - 24); yy = top + Math.random() * Math.max(0, bottom - top);
    const hits = x < y.right + 12 && x + was.width > y.left - 12 && yy < y.bottom + 12 && yy + was.height > y.top - 12;
    if (!hits && Math.hypot(x - was.left, yy - was.top) > 110) break;
  }
  $('reply').textContent = DODGES[dodges++];
  if (dodges < DODGES.length) b.style.transform = `translate(${x - home.x}px, ${yy - home.y}px)`;
  else { b.style.transform = ''; b.textContent = 'Rain check'; }
}
let hold = 0;
$('no').addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && dodges < DODGES.length - 1 && Date.now() > hold) { hold = Date.now() + 300; dodge(); } });
$('no').addEventListener('click', () => { if (dodges >= DODGES.length) go('rain'); else if (Date.now() > hold) { hold = Date.now() + 300; dodge(); } });
$('changed').addEventListener('click', () => countdown(() => go('film')));
$('tell').addEventListener('click', () => share('Rain check on movie night. Another evening soon?', $('told')));

/* Popcorn */
function popcorn(x, y, n = 22) {
  if (calm.matches) return;
  for (let i = 0; i < n; i++) {
    const k = icon('kernel', 'fly'); k.style.left = x + 'px'; k.style.top = y + 'px'; $('shower').append(k);
    const dx = (Math.random() - .5) * innerWidth * .9, up = 120 + Math.random() * 260, r = Math.random() * 720 - 360;
    k.animate([{ transform:'translate(-50%,-50%) scale(.4)', easing:'cubic-bezier(.2,.7,.4,1)' }, { transform:`translate(${dx * .6}px,${-up}px) rotate(${r / 2}deg)`, offset:.4, easing:'cubic-bezier(.5,0,.9,.6)' }, { transform:`translate(${dx}px,${innerHeight}px) rotate(${r}deg)` }], { duration:1300 + Math.random() * 700 }).onfinish = () => k.remove();
  }
}
let throws = 0;
$('bucket').addEventListener('click', () => {
  const r = $('bucket').getBoundingClientRect(); popcorn(r.left + r.width / 2, r.top + r.height * .25, ++throws % 5 ? 14 : 70);
  $('reply').textContent = throws % 5 ? '' : 'Save some for the film!';
});
$('moon').addEventListener('click', () => {
  $('reply').textContent = 'Make a wish.';
  if (calm.matches) return;
  const s = el('i', { className:'star' }); $('shower').append(s);
  s.animate([{ transform:'translate(0,0) rotate(155deg)', opacity:1 }, { transform:'translate(-90vw,42vw) rotate(155deg)', opacity:0 }], { duration:900, easing:'ease-in' }).onfinish = () => s.remove();
});

/* Ticket and scratch strip */
const foodLine = () => pick.food === 3 ? 'A surprise from Sky' : `${FOOD[pick.food][0]}, ${pick.who === 2 ? 'started together' : WHO[pick.who] + ' starts it'}`;
function ticket() {
  const [n, f] = FILMS[pick.film];
  $('t-img').src = `img/${f}.webp`; $('t-film').textContent = n; $('t-corn').textContent = CORN[pick.corn][0]; $('t-drink').textContent = DRINK[pick.drink][0]; $('t-food').textContent = foodLine();
  $('prize').textContent = PRIZES[pick.prize]; $('ticket-h').textContent = shared ? 'Masivanda said yes' : 'It’s a date';
  $('send').hidden = shared; $('sent').textContent = ''; coat();
}
let left = 0, won = false;
function uncover() { won = true; $('scratch').hidden = true; $('prize').removeAttribute('aria-hidden'); $('reveal').hidden = true; $('after-text').textContent = shared ? `Masivanda’s prize: ${PRIZES[pick.prize].toLowerCase()}.` : 'That one’s yours to claim tonight.'; }
function coat() {
  const c = $('scratch'); if (shared || won) { uncover(); return; }
  c.hidden = false; $('reveal').hidden = false; $('prize').setAttribute('aria-hidden','true');
  $('after-text').textContent = 'There’s something under the silver strip. Scratch it with your finger.';
  const d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight, g = c.getContext('2d');
  c.width = w * d; c.height = h * d; g.scale(d, d); g.fillStyle = '#b9c2c6'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#a3aeb3'; for (let y = 0; y < h; y += 12) for (let x = (y / 12 % 2) * 12; x < w; x += 24) g.fillRect(x, y, 12, 12);
  left = 26;
}
let last = null;
function scratch(e) {
  const c = $('scratch'), r = c.getBoundingClientRect(), p = { x:e.clientX - r.left, y:e.clientY - r.top }, g = c.getContext('2d');
  g.globalCompositeOperation = 'destination-out'; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.moveTo((last || p).x, (last || p).y); g.lineTo(p.x + .1, p.y); g.stroke();
  left -= last ? Math.hypot(p.x - last.x, p.y - last.y) / 22 : 1; last = p;
  if (left <= 0) { uncover(); popcorn(e.clientX, e.clientY, 24); }
}
$('scratch').addEventListener('pointerdown', e => { e.target.setPointerCapture(e.pointerId); last = null; scratch(e); });
$('scratch').addEventListener('pointermove', e => { if (last) scratch(e); });
for (const t of ['pointerup','pointercancel']) $('scratch').addEventListener(t, () => { last = null; });
$('reveal').addEventListener('click', uncover);

/* Sharing. The plan is six small numbers after the #, which browsers never send to a server. */
async function share(text, say) {
  try {
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ text }); say.textContent = 'Sent to your share menu.'; return; }
    await navigator.clipboard.writeText(text); say.textContent = 'Copied. Paste it into a message.';
  } catch (e) { say.textContent = e.name === 'AbortError' ? '' : 'Your browser blocked that. A screenshot works too.'; }
}
$('send').addEventListener('click', () => {
  const url = `${location.origin}${location.pathname}#plan=${[pick.film, pick.corn, pick.drink, pick.food, pick.who, pick.prize].join('-')}`;
  share(`Yes to movie night! ${FILMS[pick.film][0]}, ${CORN[pick.corn][0].toLowerCase()} popcorn, ${DRINK[pick.drink][0].toLowerCase()}. Food: ${foodLine()}.\n${url}`, $('sent'));
});
$('start-food').addEventListener('click', () => go('food'));
$('again').addEventListener('click', () => {
  stopClock();
  shared = won = false; history.replaceState(null, '', location.pathname);
  Object.assign(pick, { film:null, corn:null, drink:null, food:null, who:0, prize:any(5) }); ticks = new Set(); dodges = 0;
  $('no').textContent = 'No'; $('no').style.transform = ''; $('reply').textContent = ''; sync(); go('invite');
});

/* Film countdown: a real timer for the food */
let mins = 30, endsAt = 0, tick = 0, awake = null;
[10, 20, 30, 45, 60].forEach(n => {
  const r = el('input', { type:'radio', name:'mins', checked:n === mins }); r.addEventListener('change', () => { mins = n; });
  $('mins').append(el('label', {}, r, el('span', { className:'opt' }, el('span', { className:'name' }, n + ' min'))));
});
function stopClock() {
  clearInterval(tick); tick = 0; endsAt = 0; if (awake) { awake.release().catch(() => {}); awake = null; }
  $('clock').hidden = true; $('mins').hidden = false; $('roll').textContent = 'Start countdown'; $('wait-h').textContent = 'When does the film start?';
  $('wait-text').textContent = 'Keep this open on the coffee table. When it hits zero, the film leader rolls.';
}
function paint() {
  const s = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
  $('clock').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  if (s) return;
  const n = FILMS[pick.film][0]; stopClock();
  countdown(() => { go('wait'); $('wait-h').textContent = 'Lights down'; $('wait-text').textContent = `Phones away, ${n} is starting.`; $('mins').hidden = true; $('roll').textContent = 'Set another'; });
}
$('start-wait').addEventListener('click', () => go('wait'));
$('to-ticket').addEventListener('click', () => go('ticket'));
$('roll').addEventListener('click', async () => {
  if (endsAt || $('mins').hidden) { stopClock(); return; }
  endsAt = Date.now() + mins * 60000; $('mins').hidden = true; $('clock').hidden = false; $('roll').textContent = 'Stop';
  $('wait-h').textContent = FILMS[pick.film][0] + ' starts in'; $('wait-text').textContent = pick.food === 3 ? 'Sky has the food. Find the blanket.' : `Food: ${foodLine()}.`;
  paint(); tick = setInterval(paint, 500);
  try { awake = await navigator.wakeLock.request('screen'); } catch {}
});

/* Looks */
const LOOKS = { velvet:'#1d0a12', rooftop:'#0e1b33', retro:'#f4ebd3', minimal:'#f2f5f5' };
function look(v) {
  document.documentElement.dataset.look = v; document.querySelector('meta[name=theme-color]').content = LOOKS[v];
  document.querySelector(`input[name=look][value=${v}]`).checked = true;
  if (dodges < DODGES.length) $('no').style.transform = '';
  if (scene === 'ticket' && !$('scratch').hidden) coat();
}
document.querySelectorAll('input[name=look]').forEach(r => r.addEventListener('change', () => { look(r.value); try { localStorage.setItem('look', r.value); } catch {} }));
let saved = null; try { saved = localStorage.getItem('look'); } catch {}
if (Object.hasOwn(LOOKS, saved || '')) look(saved);

/* Only a link in exactly this shape is accepted. */
const m = /^#plan=([0-5])-([0-2])-([0-2])-([0-3])-([0-2])-([0-4])$/.exec(location.hash);
if (m) { [pick.film, pick.corn, pick.drink, pick.food, pick.who, pick.prize] = m.slice(1).map(Number); shared = true; } else pick.prize = any(5);
sync(); if (m) go('ticket', false);
