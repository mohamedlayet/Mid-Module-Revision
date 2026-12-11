/* ---------- v4 · calm: colour themes + reveal on scroll ---------- */
const ACCENTS = [['crimson', '#C41E3A', 'قرمزي'], ['rose', '#C2547A', 'وردي'], ['plum', '#7B3F9E', 'بنفسجي'], ['navy', '#2C4F9E', 'كحلي'], ['teal', '#1F7A6C', 'أخضر']];
let RIO = null;
function reveal() {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (RIO) RIO.disconnect();
  RIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); RIO.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
  const vh = innerHeight;
  $$('#app .card, #app .rsec-h, #app .box, #app .tw, #app .quote, #app .cards > *').forEach(el => {
    if (el.closest('.rv') || el.getBoundingClientRect().top < vh) return;
    el.classList.add('rv'); RIO.observe(el);
  });
}
