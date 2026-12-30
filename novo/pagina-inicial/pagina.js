(() => {
document.documentElement.classList.remove('vai');   // a partir daqui manda a classe .anima, posta pelo macbook.js
// Mesma chave de consentimento do site atual: quem já respondeu não volta a ver o aviso.
const caixa = document.querySelector('#cookies'), CHAVE = 'cookie-consent';
const ler = () => { try { return localStorage.getItem(CHAVE); } catch { return null; } };
const contar = () => {
  if (!/(^|\.)formaagency\.pt$/.test(location.hostname) || document.getElementById('ga-script')) return;   // nada de contagens em testes
  window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date()); gtag('config', 'G-WZ9JW5F533');
  document.head.append(Object.assign(document.createElement('script'), { id: 'ga-script', async: true, src: 'https://www.googletagmanager.com/gtag/js?id=G-WZ9JW5F533' }));
};
if (ler() === 'accepted') contar();
else if (!ler()) addEventListener('scroll', () => { caixa.hidden = false; }, { once: true, passive: true });   // o topo abre limpo
caixa.addEventListener('click', e => {
  const c = e.target.dataset.c; if (!c) return;
  if (c === 'rejected' && ler() === 'accepted') { window['ga-disable-G-WZ9JW5F533'] = true; for (const k of document.cookie.split('; ').map(x => x.split('=')[0]).filter(k => k.startsWith('_ga'))) document.cookie = `${k}=; max-age=0; path=/; domain=.formaagency.pt`; }
  try { localStorage.setItem(CHAVE, c); } catch {}
  caixa.hidden = true; if (c === 'accepted') contar();
});
document.querySelector('[data-cookies]')?.addEventListener('click', () => { caixa.hidden = false; caixa.querySelector('button').focus(); });   // mudar de ideias, no rodapé

// Botões: ao passar o rato, as letras sobem uma a uma. O texto inteiro fica para os leitores de ecrã
document.querySelectorAll('a.bt,.falar').forEach(b => { const t = b.textContent.trim(), r = document.createElement('span'), l = document.createElement('span'); l.className = 'lido'; l.textContent = t; r.className = 'rola'; r.ariaHidden = 'true'; r.append(...[...t].map((c, i) => { const e = document.createElement('i'); e.textContent = c; e.style.setProperty('--i', i); return e; })); b.replaceChildren(l, r); });
// Integrações: a fita repete-se para nunca acabar; com o movimento desligado fica parada
const fita = document.querySelector('.fita ul'); if (fita && matchMedia('(prefers-reduced-motion:no-preference)').matches) { for (let i = 0; i < 3; i++) { const c = fita.cloneNode(true); c.ariaHidden = 'true'; fita.parentNode.append(c); } fita.parentNode.classList.add('corre'); new IntersectionObserver(es => fita.parentNode.classList.toggle('para', !es.at(-1).isIntersecting), { rootMargin: '20% 0px' }).observe(fita.parentNode); }

// Barra do topo: clara quando o que está por baixo é claro
const barra = document.querySelector('#barra'), raiz = document.documentElement, abre = document.querySelector('#abreMenu'), menu = document.querySelector('#menu'), final = document.querySelector('#final'), seccoes = [...document.querySelectorAll('main>section,#rodape')];
const ligacoes = [...document.querySelectorAll('.direita nav a')], zonas = ligacoes.map(a => a.getAttribute('href')[0] === '#' ? document.querySelector(a.hash) : null);
// as posições ficam guardadas e só se medem outra vez quando a página muda de tamanho
let pedido = 0, lugar = null; const onde = s => { let r = lugar.get(s); if (!r) { const q = s.getBoundingClientRect(); lugar.set(s, r = { top: q.top + scrollY, bottom: q.bottom + scrollY }); } return r; };
const ver = () => {
  lugar ||= new Map(); const y = window.DEDO ? DEDO.y() : scrollY, topo = s => onde(s).top - y;
  pedido = 0; const anima = raiz.classList.contains('anima') && !!final, sob = seccoes.findLast(s => topo(s) < 40) || seccoes[0], claro = sob.hasAttribute('data-claro');
  barra.classList.toggle('clara', claro); barra.classList.toggle('andou', anima ? sob.id === 'topo' && topo(final) < innerHeight || topo(seccoes.at(-1)) < innerHeight - 60 : y > 60);
  const i = zonas.findLastIndex((z, k) => k && z && topo(z) < innerHeight * .4);
  ligacoes.forEach((a, k) => k === i && onde(zonas[i]).bottom - y > 80 ? a.setAttribute('aria-current', 'true') : a.getAttribute('aria-current') !== 'page' && a.removeAttribute('aria-current'));
};
addEventListener('scroll', () => { pedido ||= requestAnimationFrame(ver); }, { passive: true }); addEventListener('resize', () => { pedido ||= requestAnimationFrame(ver); }); document.addEventListener('cenas', () => { cancelAnimationFrame(pedido); ver(); }); ver();
const mudou = new ResizeObserver(() => { lugar = null; pedido ||= requestAnimationFrame(ver); }); mudou.observe(document.body); seccoes.forEach(s => mudou.observe(s));
const menuAberto = sim => { raiz.classList.toggle('menu', sim); menu.inert = !sim; abre.setAttribute('aria-expanded', sim); abre.setAttribute('aria-label', raiz.lang === 'en' ? sim ? 'Close menu' : 'Open menu' : sim ? 'Fechar menu' : 'Abrir menu'); };
abre.addEventListener('click', () => menuAberto(!raiz.classList.contains('menu')));
document.querySelector('#fundoMenu').addEventListener('click', () => menuAberto(false));
menu.addEventListener('click', e => { if (e.target.closest('a')) menuAberto(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && raiz.classList.contains('menu')) { menuAberto(false); abre.focus(); } });

// Entradas das secções de baixo: uma vez por elemento, só com movimento ligado e só no que ainda não se viu
// Perguntas: abrem e fecham com calma, uma de cada vez
const ds = [...document.querySelectorAll('.respostas details')], mexe = (d, abre) => {
  const p = d.lastElementChild, parado = !raiz.classList.contains('anima'); d.dataset.vai = abre ? 'abre' : 'fecha'; if (abre) d.open = true;
  const alto = p.scrollHeight, de = d.anim ? p.getBoundingClientRect().height : abre ? 0 : alto; d.anim?.cancel();
  const a = d.anim = p.animate([{ height: de + 'px', opacity: abre ? 0 : 1 }, { height: (abre ? alto : 0) + 'px', opacity: abre ? 1 : 0 }], { duration: parado ? 1 : 380, easing: 'cubic-bezier(.22,1,.36,1)' });
  a.onfinish = () => { d.anim = null; if (!abre) d.open = false; };
};
ds.forEach(d => d.firstElementChild.addEventListener('click', e => { e.preventDefault(); const abre = !d.open || d.dataset.vai === 'fecha'; ds.forEach(o => { if (o !== d && o.open && o.dataset.vai !== 'fecha') mexe(o, false); }); mexe(d, abre); }));

if (raiz.classList.contains('anima') && 'IntersectionObserver' in window) {
  const alvos = document.querySelectorAll('.abre1,#perguntas .liga,#perguntas details,[data-entra]');
  // títulos: as palavras sobem de dentro da linha, uma a seguir à outra
  const nomes = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { nomes.unobserve(e.target); e.target.classList.add('subiu'); } }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('#automacoes h2,#servicos h2,#setores h2,#perguntas h2,[data-sobe]').forEach(h => {
    if (h.getBoundingClientRect().top < innerHeight) return; let i = 0;
    const parte = no => [...no.childNodes].forEach(f => { if (f.nodeType === 1) return f.matches('.ponto') ? 0 : parte(f); if (f.nodeType !== 3) return; f.replaceWith(...f.textContent.split(/(\s+)/).filter(Boolean).map(w => { if (!w.trim()) return ' '; const a = document.createElement('span'), b = document.createElement('span'); a.className = 'pal'; b.textContent = w; b.style.setProperty('--i', i++); a.append(b); return a; })); });
    parte(h); h.classList.add('palavras'); nomes.observe(h);
  });
  const olho = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => { olho.unobserve(e.target); e.target.style.transitionDelay = Math.min(i * 55, 330) + 'ms'; e.target.classList.add('visto'); setTimeout(() => { e.target.classList.remove('entra', 'visto'); e.target.style.transitionDelay = ''; }, 1300); }), { rootMargin: '0px 0px -8% 0px' });
  alvos.forEach(a => { if (a.getBoundingClientRect().top > innerHeight) { a.classList.add('entra'); olho.observe(a); } });
}
})();
