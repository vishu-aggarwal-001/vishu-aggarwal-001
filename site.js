{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* phone menu: a native dialog, so focus stays inside and Escape closes it */
const menu = $('.menu'), burger = $('.burger');
if (menu) {
  burger.addEventListener('click', () => { menu.showModal(); burger.setAttribute('aria-expanded', 'true'); });
  menu.addEventListener('click', e => { if (e.target === menu || e.target.closest('a,.shut')) menu.close(); });
  menu.addEventListener('close', () => burger.setAttribute('aria-expanded', 'false'));
  matchMedia('(min-width:1041px)').addEventListener('change', e => { if (e.matches && menu.open) menu.close(); });
}

/* sections rise in once; anything already on screen, or missed, is shown straight away */
const rise = $$('.rise');
if (!still && 'IntersectionObserver' in window && rise.length) {
  document.documentElement.classList.add('js');
  const seen = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('in'); seen.unobserve(e.target); } }, { rootMargin: '0px 0px -8% 0px' });
  rise.forEach(el => seen.observe(el));
  addEventListener('beforeprint', () => rise.forEach(el => el.classList.add('in')));
}

/* hero: the covers shift slightly toward the pointer */
const stack = $('.stack');
if (stack && !still && matchMedia('(hover:hover)').matches) $('.hero').addEventListener('pointermove', e => {
  stack.style.setProperty('--mx', (e.clientX / innerWidth - .5).toFixed(3)); stack.style.setProperty('--my', (e.clientY / innerHeight - .5).toFixed(3));
});

/* filter: items glide to their new places */
const items = $$('.item'), tabs = $$('.filter button');
const choose = kind => {
  if (!tabs.some(t => t.dataset.kind === kind)) return;
  const was = new Map(items.filter(i => !i.hidden).map(i => [i, i.getBoundingClientRect()]));
  tabs.forEach(t => t.setAttribute('aria-pressed', t.dataset.kind === kind));
  items.forEach(i => { i.hidden = kind !== 'all' && i.dataset.kind !== kind; if (!i.hidden) i.classList.add('in'); });
  $('.grid').dataset.show = kind;
  $('#count').textContent = items.filter(i => !i.hidden).length + ' shown';
  if (still) return;
  for (const i of items) if (!i.hidden && i.animate) {
    const a = was.get(i), b = i.getBoundingClientRect();
    i.animate(a ? [{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }] : [{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' });
  }
};
tabs.forEach(t => t.addEventListener('click', () => choose(t.dataset.kind)));
$$('a[data-kind]').forEach(a => a.addEventListener('click', () => choose(a.dataset.kind)));

/* music: bars are each recording's real loudness */
const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const audios = $$('.track').map(el => {
  const a = $('audio', el), b = $('.play', el), w = $('.wave', el), r = $('input', el), o = $('output', el), name = $('h3', el).textContent;
  const bars = el.dataset.peaks.split(',').filter((v, i) => i % 2 === 0).map((v, i) => `<rect x="${i * 2}" y="${50 - v / 2}" width="1.2" height="${v}" rx=".6"/>`).join('');
  const svg = `<svg viewBox="0 0 120 100" preserveAspectRatio="none" aria-hidden="true">${bars}</svg>`; w.insertAdjacentHTML('afterbegin', svg + svg);
  const show = t => { w.style.setProperty('--p', t / (a.duration || r.max) * 100 + '%'); o.textContent = clock(t); r.value = t; r.setAttribute('aria-valuetext', clock(t)); };
  const face = () => { b.classList.toggle('on', !a.paused); b.setAttribute('aria-label', (a.paused ? 'Play ' : 'Pause ') + name); };
  let want = null;
  b.addEventListener('click', () => { if (!a.paused) return a.pause(); audios.forEach(x => x.pause()); a.play().catch(() => { o.textContent = "Couldn't play. Try the download."; }); });
  r.addEventListener('input', () => { const t = +r.value; if (a.readyState) a.currentTime = t; else { want = t; a.preload = 'metadata'; a.load(); } show(t); });
  a.addEventListener('loadedmetadata', () => { if (want != null) { a.currentTime = want; want = null; } });
  a.addEventListener('timeupdate', () => { if (want == null) show(a.currentTime); });
  a.addEventListener('play', face); a.addEventListener('pause', face); a.addEventListener('ended', () => { a.currentTime = 0; show(0); face(); });
  return a;
});

/* sample chapters: reading progress */
const prog = $('#prog');
if (prog) { const h = document.documentElement, f = () => { prog.style.transform = `scaleX(${h.scrollTop / (h.scrollHeight - h.clientHeight) || 0})`; }; addEventListener('scroll', f, { passive: true }); f(); }
}
