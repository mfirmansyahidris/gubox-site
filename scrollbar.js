/* The purple scroll bar, on every page */
if (matchMedia('(pointer:fine)').matches) {
 const root = document.documentElement, thumb = document.createElement('div'), dark = document.querySelector('.inst'), gap = 4;
 let long, room, tall;
 thumb.className = 'thumb'; thumb.setAttribute('aria-hidden', 'true'); document.body.append(thumb); root.classList.add('float');
 const at = () => { const y = gap + (room ? scrollY / room : 0) * (innerHeight - tall - gap * 2), mid = y + tall / 2, b = dark?.getBoundingClientRect();
  thumb.style.transform = `translateY(${y.toFixed(1)}px)`; thumb.classList.toggle('lit', !!b && b.top < mid && b.bottom > mid); };
 const fit = () => { long = root.scrollHeight; room = long - innerHeight; tall = Math.max(48, innerHeight * innerHeight / long); thumb.style.height = tall + 'px'; thumb.hidden = room < 1; at(); };
 addEventListener('scroll', at, {passive: true}); addEventListener('resize', fit); new ResizeObserver(fit).observe(document.body);
 thumb.onpointerdown = e => { if (e.button) return; e.preventDefault(); thumb.setPointerCapture(e.pointerId); thumb.classList.add('held'); const y = e.clientY, from = scrollY;
  thumb.onpointermove = m => scrollTo(0, from + (m.clientY - y) * room / (innerHeight - tall - gap * 2));
  thumb.onpointerup = thumb.onpointercancel = () => { thumb.onpointermove = thumb.onpointerup = thumb.onpointercancel = null; thumb.classList.remove('held'); }; };
}
