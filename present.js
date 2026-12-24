/* Present: the same tools, order and rules as in guBOX Notch */
{
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const pb = $('#nb'), ink = $('.inkl', pb), kit = $('.tools', pb);
const fx = {halo: false, spot: false, zoom: false};
let tool = 'pen', color = '#FF3B30', going = false, out = false, led = false, first = true, seen = 0, wait;
let strokes = [], now = null, from, moved;

const show = () => {
 pb.classList.toggle('up', going); pb.classList.toggle('kit', out && seen > .45); $('.bar b', pb).textContent = going ? 'Slides' : 'Finder';
 pb.dataset.tool = tool; pb.classList.toggle('busy', !!tool || fx.halo || fx.spot || fx.zoom);
 pb.classList.toggle('halo-on', fx.halo); pb.classList.toggle('spot-on', fx.spot); pb.classList.toggle('zoom', going && fx.zoom);
 const mark = (b, on) => b.setAttribute('aria-pressed', on);
 $$('[data-tool]', kit).forEach(b => mark(b, b.dataset.tool === tool)); $$('[data-ink]', kit).forEach(b => mark(b, b.dataset.ink === color)); $$('[data-fx]', kit).forEach(b => mark(b, fx[b.dataset.fx]));
};
const wipe = () => { strokes.forEach(s => s.remove()); now?.remove(); strokes = []; now = null; };
const plain = () => { for (const k in fx) fx[k] = false; };
/* The panel goes back into the notch, the slide comes up, and the tools grow out of the notch */
const start = () => {
 tool = 'pen'; color = '#FF3B30'; plain(); going = true; led = false; show();
 wait = setTimeout(() => { out = true; show(); wait = setTimeout(() => { if (!led) { const r = $('.top b', pb).getBoundingClientRect(); follow({clientX: (r.left + r.right) / 2, clientY: r.bottom}); } if (first) sample(); first = false; }, 500); }, 380);
};
const done = () => { clearTimeout(wait); wipe(); plain(); going = out = false; show(); };
const em = () => parseFloat(getComputedStyle(pb).fontSize);

/* Ink is kept in the slide's own size, whatever the zoom */
const at = (x, y) => { const r = ink.getBoundingClientRect(), v = ink.viewBox.baseVal; return [(x - r.left) * v.width / r.width, (y - r.top) * v.height / r.height]; };
const line = (kind, c) => {
 if (!strokes.length) ink.setAttribute('viewBox', `0 0 ${pb.clientWidth} ${pb.clientHeight}`);
 const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
 p.setAttribute('stroke', c); p.setAttribute('stroke-width', em() * (kind === 'mark' ? 1.7 : .32) / (fx.zoom ? 2 : 1)); if (kind === 'mark') p.setAttribute('opacity', .35);
 ink.append(p); return p;
};
const n = v => v.toFixed(1);
const arrow = ([a, b], [x, y]) => { const t = Math.atan2(y - b, x - a), l = em() * 1.5 / (fx.zoom ? 2 : 1), tip = k => `M${n(x)} ${n(y)}L${n(x - l * Math.cos(t + k))} ${n(y - l * Math.sin(t + k))}`; return `M${n(a)} ${n(b)}L${n(x)} ${n(y)}` + tip(-.5) + tip(.5); };

const follow = e => {
 const r = pb.getBoundingClientRect(), x = e.clientX - r.left - pb.clientLeft + 'px', y = e.clientY - r.top - pb.clientTop + 'px', s = pb.style;
 s.setProperty('--x', x); s.setProperty('--y', y);
 if (!now) { s.setProperty('--zx', x); s.setProperty('--zy', y); } // held still while drawing
};
const aside = e => !out || e.target.closest('.nook');
pb.addEventListener('pointerdown', e => {
 if (aside(e) || e.button) return;
 led = true; follow(e);
 if (!tool) return;
 now = line(tool, color); from = at(e.clientX, e.clientY); moved = false; now.d = `M${n(from[0])} ${n(from[1])}`;
 pb.setPointerCapture(e.pointerId);
});
pb.addEventListener('pointermove', e => {
 if (!now && aside(e)) return;
 led = true; follow(e);
 if (!now) return;
 const p = at(e.clientX, e.clientY); moved = true;
 now.setAttribute('d', tool === 'arrow' ? arrow(from, p) : tool === 'box' ? `M${n(from[0])} ${n(from[1])}H${n(p[0])}V${n(p[1])}H${n(from[0])}Z` : now.d += `L${n(p[0])} ${n(p[1])}`);
});
const lift = e => { if (!now) return; if (moved) strokes.push(now); else now.remove(); now = null; follow(e); };
pb.addEventListener('pointerup', lift); pb.addEventListener('pointercancel', lift);

kit.onclick = e => {
 const b = e.target.closest('button'); if (!b) return;
 const {tool: t, ink: c, fx: f, do: d} = b.dataset;
 if (t) tool = tool === t ? '' : t; // the chosen one again: none
 if (c) color = c;
 if (f) fx[f] = !fx[f];
 if (d === 'undo') strokes.pop()?.remove();
 if (d === 'clear') wipe();
 if (d === 'done') { done(); $('.lip', pb).focus({preventScroll: true}); } else show();
};
$('#show').addEventListener('click', start);
/* Esc clears the ink, then the effects, then closes the tools */
addEventListener('keydown', e => { if (e.key !== 'Escape' || !out || seen < .45) return; if (strokes.length || now) wipe(); else if (fx.halo || fx.spot || fx.zoom) { plain(); show(); } else done(); });

/* The first time: circle the best season and point at it */
const sample = () => {
 if (strokes.length || now || !out) return;
 const box = s => { const r = $(s, pb).getBoundingClientRect(), a = at(r.left, r.top), b = at(r.right, r.bottom); return {x: a[0], y: a[1], X: b[0], Y: b[1]}; };
 const auto = d => { const p = line('pen', color); p.setAttribute('pathLength', 1); p.setAttribute('class', 'auto'); p.setAttribute('d', d()); strokes.push(p); };
 auto(() => { const r = box('.top b'), x = (r.x + r.X) / 2, y = (r.y + r.Y) / 2, w = (r.X - r.x) * .95, h = (r.Y - r.y) * .85; return `M${n(x + w * .5)} ${n(y - h * .9)}C${n(x - w * .6)} ${n(y - h * 1.3)} ${n(x - w * 1.3)} ${n(y - h * .2)} ${n(x - w * .8)} ${n(y + h * .6)}S${n(x + w * 1.1)} ${n(y + h)} ${n(x + w)} ${n(y - h * .1)}S${n(x + w * .1)} ${n(y - h * 1.1)} ${n(x - w * .2)} ${n(y - h * .9)}`; });
 auto(() => { const r = box('.top b'), l = em(), x = r.X + l * 2.6, y = (r.y + r.Y) / 2; return arrow([x + l * 9, y - l * 2.4], [x, y - l * .3]); });
};
/* Leaving the window, the tools go back into the notch, as the panel does */
new IntersectionObserver(([e]) => { seen = e.intersectionRatio; show(); }, {threshold: [0, .45, .5, 1]}).observe(pb);
}
