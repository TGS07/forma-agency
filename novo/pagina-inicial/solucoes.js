// Outros setores: abertura com uma fotografia de cada vez, carrossel, quatro formas presas ao ecrã e um plano que se escreve sozinho
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], anima = document.documentElement.classList.contains('anima'), lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// abertura: a fotografia nova sobe por cima da anterior e a frase muda com ela
const fotos = $$('.montra img'), em = $('.frase em'); let vez = 0, aVista = true;
fotos[0].classList.add('agora');
const troca = async () => {
  if (document.hidden || !aVista) return; const i = (vez + 1) % fotos.length, f = fotos[i]; f.loading = 'eager'; try { await f.decode(); } catch { return; }
  fotos.forEach(x => x.classList.remove('antes', 'agora')); fotos[vez].classList.add('antes'); f.classList.add('agora'); vez = i;
  em.classList.remove('troca'); em.textContent = f.dataset.frase; void em.offsetWidth; em.classList.add('troca');
};
if (anima) { setInterval(troca, 2600); new IntersectionObserver(es => { aVista = es.at(-1).isIntersecting; }).observe($('.montra')); }

// carrossel: desliza com o dedo, com as setas ou por uma ligação direta (#ginasios)
const via = $('.carrossel'), cs = [...via.children], [volta, segue] = $$('.setas button');
const passo = () => cs[1].offsetLeft - cs[0].offsetLeft, suave = anima ? 'smooth' : 'instant';
const mexer = () => { const r = via.getBoundingClientRect(); cs.forEach(c => { const k = c.getBoundingClientRect(); c.style.setProperty('--x', lim((k.left + k.width / 2 - r.width / 2) / r.width, -1, 1).toFixed(3)); }); volta.disabled = via.scrollLeft < 8; segue.disabled = via.scrollLeft > via.scrollWidth - via.clientWidth - 8; };
volta.addEventListener('click', () => via.scrollBy({ left: -passo(), behavior: suave })); segue.addEventListener('click', () => via.scrollBy({ left: passo(), behavior: suave }));
const ir = () => { const c = cs.find(c => '#' + c.id === location.hash); if (!c) return; via.scrollTo({ left: c.offsetLeft - cs[0].offsetLeft, behavior: 'instant' }); scrollTo({ top: via.getBoundingClientRect().top + scrollY - 110, behavior: 'instant' }); };
let pv = 0; via.addEventListener('scroll', () => { pv ||= requestAnimationFrame(() => { pv = 0; mexer(); }); }, { passive: true }); addEventListener('hashchange', ir); addEventListener('load', ir, { once: true });

// o que fazemos: o scroll escolhe qual dos quatro está aceso
const formas = $('#formas'), quatro = $('.quatro'), qs = $$('.quatro>li'), linha = $('#passos ol'); let pedido = 0, aceso = null, altos = null;
// a frase do que está aceso abre espaço empurrando os de baixo (translate), sem mudar a altura de nada: a página não volta a ser arrumada durante o scroll
const medir = () => { altos = qs.map(q => q.querySelector('p').offsetHeight); aceso = null; };
const ver = () => {
  pedido = 0; if (!anima) return; const H = innerHeight, r = formas.getBoundingClientRect(), n = r.top < H * .5 ? Math.floor(lim(-r.top / (r.height - H), 0, .999) * qs.length) : -1, l = linha.getBoundingClientRect();
  if (!altos) medir();
  if (n !== aceso) { aceso = n; quatro.style.setProperty('--ph', (altos[n] || 0) + 'px'); qs.forEach((q, k) => { q.classList.toggle('viu', k === n); q.classList.toggle('desce', n >= 0 && k > n); }); }
  if (l.top < H && l.bottom > 0) linha.style.setProperty('--l', lim((H * .82 - l.top) / (H * .5)));
};
addEventListener('scroll', () => { pedido ||= requestAnimationFrame(ver); }, { passive: true }); addEventListener('resize', () => { altos = null; mexer(); ver(); }); document.fonts.ready.then(() => { altos = null; ver(); }); mexer(); ver(); ir();

// o plano: cada queixa escolhida entra na folha; o botão leva-o para a página de marcar conversa
const lista = $('.plano ul'), vazio = $('.vazio'), bt = $('.plano .bt');
$('.queixas').addEventListener('change', e => {
  const c = e.target, li = c.checked && Object.assign(document.createElement('li'), { innerHTML: '<b></b><span></span>' });
  if (li) { li.firstChild.textContent = c.dataset.t; li.lastChild.textContent = c.dataset.d; c.li = li; lista.append(li); } else c.li?.remove();
  vazio.hidden = !!lista.children.length; bt.hidden = !lista.children.length;
});
bt.addEventListener('click', () => { try { sessionStorage.setItem('forma-plano', [bt.dataset.antes, ...$$('.queixas input:checked').map(c => '- ' + c.nextElementSibling.textContent)].join('\n')); } catch {} });
})();
