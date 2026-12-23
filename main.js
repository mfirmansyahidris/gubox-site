{
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const press = (e, on) => e.setAttribute('aria-pressed', on);

/* ---- A pretend Mac: every reading on the page comes from here ---- */
const calm = {cpu: [8, 42], mem: [60, 70], tmp: [44, 55], ssd: [38, 42], up: [4, 60], dn: [20, 420], disk: [2, 30], fan: [1300, 1700]};
const busy = {cpu: [86, 99], mem: [78, 88], tmp: [82, 94], ssd: [48, 56], up: [40, 160], dn: [300, 900], disk: [50, 95], fan: [4600, 5400]};
const goal = {}, now = {}, past = {};
let heavy = false;
for (const k in calm) { goal[k] = now[k] = (calm[k][0] + calm[k][1]) / 2; let v = .5; past[k] = Array.from({length: 30}, () => { v = Math.min(1, Math.max(0, v + (Math.random() - .5) * .7)); return calm[k][0] + (calm[k][1] - calm[k][0]) * v; }); }
const apps = [['Xcode', 14, 71], ['Safari', 9, 6], ['Music', 4, 3], ['Finder', 2, 2]].map(([name, a, b]) => ({name, a, b, v: a}));
const heat = t => t > 80 ? '#F0997B' : t > 64 ? '#FAC775' : '#97C459';
const full = {up: 160, dn: 900, disk: 100, tmp: 100, cpu: 100, mem: 100};

/* Overview: three cards that change their look, and three that don't */
const looks = ['ring', 'graph', 'bars'];
const metric = (k, name, c, look) => `<button class="cell" data-k="${k}" data-look="${look}" style="--c:${c}" aria-label="${name}: change its look"><b>${name}<em></em></b>
 <span class="see dial"><i class="ring" data-v="${k}" ${k === 'tmp' ? 'data-heat' : `style="--c:${c}"`}></i><b></b></span>
 <span class="see gr"><svg viewBox="0 0 100 50" preserveAspectRatio="none"><path class="f"/><path class="l"/></svg></span>
 <span class="see bars">${'<i></i>'.repeat(10)}</span></button>`;
$('.cells').innerHTML = metric('cpu', 'CPU', '#85B7EB', 'ring') + metric('mem', 'Memory', '#A78BFA', 'ring') + metric('dn', 'Network', '#5DCAA5', 'graph') +
 `<div class="cell"><b>Top CPU apps</b><div class="apps"></div></div>` + metric('tmp', 'Chip', '#F0997B', 'bars') +
 `<div class="cell"><b>Fan<em><span data-n="fan"></span> rpm</em></b><svg class="fan" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18.8" fill="none" stroke="#3a3f49" stroke-width="2"/><g fill="currentColor" transform="translate(20 20) scale(.84) translate(-20 -20)">${[0, 51.4, 102.9, 154.3, 205.7, 257.1, 308.6].map(a => `<path d="M20 20C15 15 12 8 15 1c6 0 9 4 8 9 0 4-2 6-3 10Z" transform="rotate(${a} 20 20)"/>`).join('')}</g><circle cx="20" cy="20" r="3.5" fill="#171A1F"/></svg></div>`;
const cards = $$('button.cell');
cards.forEach(c => c.onclick = () => { c.dataset.look = looks[(looks.indexOf(c.dataset.look) + 1) % 3]; draw(); });
const spin = still ? null : $('.fan').animate([{transform: 'rotate(0)'}, {transform: 'rotate(360deg)'}], {duration: 1500, iterations: Infinity});

/* Menu bar: the same four tiles as the real panel */
$('.four').innerHTML = [['cpu', 'CPU', '#85B7EB', '%'], ['mem', 'Memory', '#A78BFA', '%'], ['dn', 'Network', '#5DCAA5', ' KB/s'], ['disk', 'Disk', '#FAC775', ' MB/s']].map(([k, n, c, u]) =>
 `<div style="--c:${c}"><span>${n}<b><b data-n="${k}"></b>${u}</b></span><span class="gr"><svg viewBox="0 0 100 50" preserveAspectRatio="none" data-g="${k}"><path class="f"/><path class="l"/></svg></span></div>`).join('');

const curve = (svg, k) => { const p = past[k], d = p.map((v, i) => (i / (p.length - 1) * 100).toFixed(1) + ' ' + (48 - Math.min(1, v / full[k]) * 44).toFixed(1)).join('L'); $('.l', svg).setAttribute('d', 'M' + d); $('.f', svg).setAttribute('d', 'M0 50L' + d + 'L100 50Z'); };
const nums = $$('[data-n]'), rings = $$('[data-v]'), graphs = $$('[data-g]');
const text = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const unit = {cpu: '%', mem: '%', tmp: '°', dn: ' KB/s'};
function paint() {
 for (const e of nums) text(e, String(Math.round(now[e.dataset.n])));
 for (const e of rings) { const k = e.dataset.v; e.style.setProperty('--v', (now[k] / (full[k] || 100) * 100).toFixed(1)); if ('heat' in e.dataset) e.style.setProperty('--c', heat(now.tmp)); }
 for (const c of cards) { const k = c.dataset.k, s = Math.round(now[k]) + unit[k]; text($('.dial b', c), k === 'dn' ? String(Math.round(now[k])) : s); text($('em', c), c.dataset.look === 'ring' && k !== 'dn' ? '' : s); }
 if (spin) spin.playbackRate = now.fan / 1500;
}
function draw() {
 for (const c of cards) { const k = c.dataset.k; if (c.dataset.look === 'graph') curve($('.gr svg', c), k); if (c.dataset.look === 'bars') $$('.bars i', c).forEach((b, i) => b.style.setProperty('--v', Math.max(4, past[k][past[k].length - 10 + i] / full[k] * 100))); }
 for (const g of graphs) curve(g, g.dataset.g);
 $('.apps').innerHTML = [...apps].sort((a, b) => b.v - a.v).slice(0, 3).map(a => `<div><span>${a.name}<em>${a.v.toFixed(1)}%</em></span><u><i style="--v:${Math.min(100, a.v * 1.3)}"></i></u></div>`).join('');
 text($('#thermal'), now.tmp > 78 ? 'Fair' : 'Normal');
}
function tick() {
 const r = heavy ? busy : calm;
 for (const k in r) { const [a, b] = r[k], from = Math.min(b, Math.max(a, goal[k])); goal[k] = Math.min(b, Math.max(a, from + (Math.random() - .5) * (b - a) * .8)); past[k].push(now[k]); past[k].shift(); }
 for (const a of apps) a.v = Math.max(.3, (heavy ? a.b : a.a) * (.7 + Math.random() * .6));
 draw();
}
const ease = () => { for (const k in goal) now[k] += (goal[k] - now[k]) * (k === 'tmp' || k === 'fan' ? .035 : .1); paint(); };
draw(); paint();
if (still) setInterval(() => { tick(); Object.assign(now, goal); paint(); }, 4000);
else { setInterval(() => document.hidden || tick(), 900); setInterval(() => document.hidden || ease(), 50); }
$('#heavy').onclick = e => { heavy = !heavy; press(e.currentTarget, heavy); e.currentTarget.textContent = heavy ? 'Stop the task' : 'Run a heavy task'; tick(); };

/* Menu bar: mini dashboard and collapse */
const ind = $('.ind'), mini = $('#mini'), arrow = $('.arrow');
let touched = false;
const drop = on => { mini.classList.toggle('on', on); ind.setAttribute('aria-expanded', on); ind.classList.toggle('hint', !on && !touched); };
const fold = on => { $('.others').classList.toggle('hid', on); arrow.setAttribute('aria-expanded', !on); };
drop(false);
ind.onclick = e => { e.stopPropagation(); touched = true; drop(!mini.classList.contains('on')); };
arrow.onclick = e => { e.stopPropagation(); fold(!$('.others').classList.contains('hid')); };
$('#mb').onclick = e => { if (!mini.contains(e.target)) { touched = true; drop(false); } };

/* Scroll: a direction per device */
const dir = [0, 1];
let turn, held = false;
$('.dev').innerHTML = [['Mouse', '<rect x="22" y="2" width="56" height="96" rx="28" fill="#fff"/><path d="M50 2v40" stroke="#CDBEFF" stroke-width="2"/><rect class="fing" x="44" y="20" width="12" height="22" rx="6" fill="#7C3AED"/>'], ['Trackpad', '<rect x="2" y="14" width="96" height="74" rx="9" fill="#fff"/><g class="fing" fill="#7C3AED"><circle cx="40" cy="53" r="7"/><circle cx="60" cy="50" r="7"/></g>']].map(([n, art]) =>
 `<section><svg viewBox="0 0 100 100" aria-hidden="true">${art}</svg><div><b>${n}</b><span class="seg" role="group" aria-label="${n} direction"><button>Standard</button><button>Natural</button></span></div></section>`).join('');
$('.doc div').innerHTML = Array.from({length: 11}, (_, i) => `<b class="r">Page ${i + 1}</b>` + [92, 78, 86, 60].map(w => `<i style="--v:${w}%"></i>`).join('')).join('');
const devs = $$('.dev section'), sheet = $('.doc div');
const mark = () => devs.forEach((s, d) => $$('.seg button', s).forEach((b, v) => press(b, dir[d] === v)));
const slide = (d, y) => { $('.fing', devs[d]).style.transform = `translateY(${y}px)`; sheet.style.transform = `translateY(${(dir[d] ? 1 : -1) * y * .8}em)`; };
const rest = d => { $('.fing', devs[d]).style.transform = ''; sheet.style.transform = ''; };
const swipe = d => { clearTimeout(turn); devs.forEach((s, k) => s.classList.toggle('go1', k === d)); if (still) return; slide(d, 0); turn = setTimeout(() => { if (held) return; slide(d, -16); turn = setTimeout(() => { rest(d); turn = setTimeout(() => live.scroll && swipe(1 - d), 1500); }, 1500); }, 500); };
mark();
devs.forEach((s, d) => {
 $$('.seg button', s).forEach((b, v) => b.onclick = () => { dir[d] = v; mark(); swipe(d); });
 const pad = $('svg', s);
 pad.onpointerdown = e => { held = true; clearTimeout(turn); pad.setPointerCapture(e.pointerId); devs.forEach((x, k) => x.classList.toggle('go1', k === d)); s.classList.add('held'); $('.doc').classList.add('held'); const y0 = e.clientY, u = 100 / pad.clientHeight;
  pad.onpointermove = m => slide(d, Math.max(-22, Math.min(22, (m.clientY - y0) * u)));
  pad.onpointerup = pad.onpointercancel = () => { held = false; pad.onpointermove = pad.onpointerup = pad.onpointercancel = null; s.classList.remove('held'); $('.doc').classList.remove('held'); rest(d); turn = setTimeout(() => live.scroll && swipe(1 - d), 1800); }; };
});

/* Notch */
const nook = $('.nook'), lip = $('.lip'), panes = $$('.pane');
const tabs = [['Terminal', 'M3 5l5 5-5 5M10 16h7'], ['Note', 'M5 3h10v14H5zM8 7h4M8 10h4'], ['File shelf', 'M3 11l3-7h8l3 7v5H3zM3 11h4l1 2h4l1-2h4'], ['Features', 'M10 5v5l3 2M10 17a7 7 0 1 1 0-14 7 7 0 0 1 0 14']];
const tab = ([n, d], i) => `<button data-i="${i}" aria-label="${n}" title="${n}"><svg viewBox="0 0 20 20"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
$('.nt').innerHTML = `<div>${tab(tabs[0], 0) + tab(tabs[1], 1)}</div><div>${tab(tabs[2], 2) + tab(tabs[3], 3)}</div>`;
const pick = i => { panes.forEach((p, k) => p.classList.toggle('on', k === i)); $$('.nt button').forEach(b => press(b, +b.dataset.i === i)); };
let used = false;
let away = false; // closed because it was leaving the window, so it opens again when it's back
const open = on => { away = false; nook.classList.toggle('on', on); lip.setAttribute('aria-expanded', on); };
const shown = () => { const r = $('.panel').getBoundingClientRect(); return (Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / r.height; };
const show = () => { if (shown() < .6) away = true; else open(true); };
let before = 0;
addEventListener('scroll', () => { const part = shown(); if (part < .45 && before >= .45 && nook.classList.contains('on')) { open(false); away = true; } else if (part > .6 && away) open(true); before = part; }, {passive: true});
pick(1);
lip.onclick = () => { used = true; open(!nook.classList.contains('on')); };
$('.nt').onclick = e => { const b = e.target.closest('button'); if (b) { used = true; pick(+b.dataset.i); } };
$('#nb').addEventListener('click', e => { if (!nook.contains(e.target) && !e.target.closest('.file')) { used = true; open(false); } });
addEventListener('keydown', e => { if (e.key === 'Escape') { open(false); drop(false); } });

const log = $('.term'), sh = $('#sh');
const print = s => { const d = document.createElement('div'); d.textContent = s; log.append(d); while (log.children.length > 9) log.firstChild.remove(); };
print('~ % swift build'); print('Build complete! (4.67s)');
const cmds = {help: () => 'Try: uptime, top, date, echo hello, clear', uptime: () => `up 8 days, load ${(now.cpu / 12).toFixed(2)}`, top: () => [...apps].sort((a, b) => b.v - a.v).map(a => a.name.padEnd(8) + a.v.toFixed(1) + '%').join('\n'), date: () => new Date().toString().slice(0, 24), ls: () => 'Desktop  Documents  Downloads', clear: () => { log.textContent = ''; }};
$('.cmd').onsubmit = e => { e.preventDefault(); const s = sh.value.trim(); sh.value = ''; if (!s) return; print('~ % ' + s); const [c, ...rest] = s.split(/\s+/), out = c === 'echo' ? rest.join(' ') : Object.hasOwn(cmds, c) ? cmds[c]() : `${c}: not part of this demo`; if (out) print(out); };
$$('.pane').forEach((p, i) => { if (!i) p.onclick = () => sh.focus({preventScroll: true}); });

/* Files on the desktop, to drop on the notch */
const art = c => `<svg viewBox="0 0 50 60" aria-hidden="true"><path d="M4 6a4 4 0 0 1 4-4h24l14 14v38a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z" fill="#fff"/><path d="M32 2l14 14H32Z" fill="#CFC5EE"/><rect x="12" y="26" width="26" height="22" rx="3" fill="${c}"/></svg>`;
const files = [{n: 'poster.png', c: '#F0997B'}, {n: 'brief.pdf', c: '#85B7EB'}];
const place = () => {
 $('.files').innerHTML = files.map((f, i) => f.in ? '' : `<button class="file" data-i="${i}" aria-label="Put ${f.n} on the shelf">${art(f.c)}<span>${f.n}</span></button>`).join('');
 $('.shelf').innerHTML = files.some(f => f.in) ? files.map((f, i) => f.in ? `<button class="file" data-i="${i}" aria-label="Take ${f.n} off the shelf">${art(f.c)}<span>${f.n}</span></button>` : '').join('') : '<p>Drag a file from the desktop onto the notch.</p>';
};
place();
const keep = i => { files[i].in = true; used = true; place(); pick(2); open(true); };
$('.shelf').onclick = e => { const b = e.target.closest('.file'); if (b) { files[+b.dataset.i].in = false; place(); } };
$('.files').onclick = e => { const b = e.target.closest('.file'); if (b && !e.detail) keep(+b.dataset.i); };
$('.files').onpointerdown = e => {
 const b = e.target.closest('.file'); if (!b) return;
 b.setPointerCapture(e.pointerId); b.classList.add('held');
 const x0 = e.clientX, y0 = e.clientY, on = m => { const r = nook.getBoundingClientRect(); return m.clientX > r.left - 20 && m.clientX < r.right + 20 && m.clientY < r.bottom + 24; };
 let far = false;
 b.onpointermove = m => { far ||= Math.hypot(m.clientX - x0, m.clientY - y0) > 6; b.style.transform = `translate(${m.clientX - x0}px,${m.clientY - y0}px)`; nook.classList.toggle('over', on(m)); };
 b.onpointerup = b.onpointercancel = m => { b.onpointermove = b.onpointerup = b.onpointercancel = null; b.classList.remove('held'); nook.classList.remove('over'); b.style.transform = ''; if (m.type === 'pointerup' && (!far || on(m))) keep(+b.dataset.i); };
};

/* Timer, stopwatch and keep awake */
const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
let left = 300, run = 0, going = '';
const clocks = () => { text($('#timer b'), mmss(left)); text($('#watch b'), mmss(run)); press($('#timer'), going === 'timer'); press($('#watch'), going === 'watch'); nook.classList.toggle('busy', !!going); text($('.live'), going === 'timer' ? mmss(left) : going === 'watch' ? mmss(run) : ''); };
$('#timer').onclick = () => { if (!left) left = 300; going = going === 'timer' ? '' : 'timer'; clocks(); };
$('#watch').onclick = () => { if (going === 'watch') going = ''; else { run = 0; going = 'watch'; } clocks(); };
$('#awake').onclick = e => press(e.currentTarget, e.currentTarget.getAttribute('aria-pressed') !== 'true');
setInterval(() => { if (going === 'timer' && --left <= 0) { left = 0; going = ''; pick(3); show(); } if (going === 'watch') run++; if (going || !left) clocks(); }, 1000);

/* Each demo starts by itself the first time it comes into view */
const live = {};
const see = new IntersectionObserver(list => list.forEach(({target: t, isIntersecting: on}) => {
 const was = live[t.id]; live[t.id] = on; $$('.nav .mid').forEach(a => a.classList.toggle('at', live[a.hash.slice(1)] === true));
 if (!on || was) return;
 if (t.id === 'menubar' && !touched) setTimeout(() => touched || drop(true), 1100);
 if (t.id === 'scroll') swipe(0);
 if (t.id === 'notch' && !used) setTimeout(() => used || show(), 900);
}), {rootMargin: '-35% 0px -35% 0px'});
$$('.feat').forEach(f => see.observe(f));

/* Scroll position moves the layers, eased a little so a mouse wheel feels smooth */
const parts = $$('.open,.feat,.inst').map(e => ({e, now: 0, to: 0}));
const aim = () => { for (const p of parts) { const b = p.e.getBoundingClientRect(); p.to = Math.min(1, Math.max(0, p.e.matches('.open') ? -b.top / (b.height - innerHeight) : p.e.matches('.inst') ? (innerHeight - b.top) / (document.documentElement.scrollHeight - scrollY - b.top) : (innerHeight - b.top) / (innerHeight + b.height))); } };
const put = all => { let move = false; for (const p of parts) { p.now = all || Math.abs(p.to - p.now) < .0005 ? p.to : p.now + (p.to - p.now) * .16; if (p.now !== p.to) move = true; const v = (still && p.e.matches('.open') ? .35 : p.now).toFixed(4); if (v !== p.v) p.e.style.setProperty('--p', p.v = v); } return move; };
let moving = false;
const loop = () => { moving = put(false); if (moving) requestAnimationFrame(loop); };
const go = () => { aim(); if (still || document.hidden) return void put(true); if (!moving) { moving = true; requestAnimationFrame(loop); } };
addEventListener('scroll', go, {passive: true}); addEventListener('resize', go); aim(); put(true);
if (!still && matchMedia('(pointer:fine)').matches) $('.scene').addEventListener('pointermove', e => { const s = e.currentTarget.style; s.setProperty('--mx', (e.clientX / innerWidth * 2 - 1).toFixed(3)); s.setProperty('--my', (e.clientY / innerHeight * 2 - 1).toFixed(3)); }, {passive: true});

/* The purple scroll bar */
if (matchMedia('(pointer:fine)').matches) {
 const root = document.documentElement, thumb = document.createElement('div'), gap = 4;
 let long, room, tall;
 thumb.className = 'thumb'; thumb.setAttribute('aria-hidden', 'true'); document.body.append(thumb); root.classList.add('float');
 const at = () => { const y = gap + (room ? scrollY / room : 0) * (innerHeight - tall - gap * 2), mid = y + tall / 2, b = $('.inst').getBoundingClientRect();
  thumb.style.transform = `translateY(${y.toFixed(1)}px)`; thumb.classList.toggle('lit', b.top < mid && b.bottom > mid); };
 const fit = () => { long = root.scrollHeight; room = long - innerHeight; tall = Math.max(48, innerHeight * innerHeight / long); thumb.style.height = tall + 'px'; thumb.hidden = room < 1; at(); };
 addEventListener('scroll', at, {passive: true}); addEventListener('resize', fit); new ResizeObserver(fit).observe(document.body);
 thumb.onpointerdown = e => { if (e.button) return; e.preventDefault(); thumb.setPointerCapture(e.pointerId); thumb.classList.add('held'); const y = e.clientY, from = scrollY;
  thumb.onpointermove = m => scrollTo(0, from + (m.clientY - y) * room / (innerHeight - tall - gap * 2));
  thumb.onpointerup = thumb.onpointercancel = () => { thumb.onpointermove = thumb.onpointerup = thumb.onpointercancel = null; thumb.classList.remove('held'); }; };
}

$('#copy').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText($('#cmd').textContent); b.textContent = 'Copied'; } catch { getSelection().selectAllChildren($('#cmd')); b.textContent = 'Press ⌘C to copy'; } setTimeout(() => { b.textContent = 'Copy command'; }, 2200); };
}
