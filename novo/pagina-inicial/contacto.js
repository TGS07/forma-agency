// Marcar conversa: uma pergunta de cada vez. Cada resposta acende uma divisão da casa; ao enviar, amanhece.
(() => {
const f = document.querySelector('#marcar'), $ = s => f.querySelector(s), passos = [...f.querySelectorAll('fieldset')], conta = $('.conta'), erro = $('.erro'), bt = $('.bt'), volta = $('.volta'), casa = document.querySelector('.noite'), en = document.documentElement.lang === 'en';
const T = en ? { p: (a, b) => `Question ${a} of ${b}`, nome: 'Please tell us your name.', ficha: 'Please pick one.', email: 'Please check your email address.', falha: 'It wasn’t sent. Your answers are still here: try again or message us on ', setor: 'Sector', hora: 'Best time' }
  : { p: (a, b) => `Pergunta ${a} de ${b}`, nome: 'Diga-nos o seu nome.', ficha: 'Escolha uma opção.', email: 'Confirme o seu email.', falha: 'Não foi enviado. As respostas continuam aqui: tente outra vez ou fale connosco pelo ', setor: 'Setor', hora: 'Melhor altura' };
const FOLHA = 'https://script.google.com/macros/s/AKfycbyok5rcXX1fAwlrfexJ6JcfqHqEXFmX_kkrmQ_7dawQ0uwc2-ItXQ0XXvWZQnir9cYQUg/exec';   // folha "FORMA - LEADS", a mesma do site atual
const teste = /^(localhost|127\.|192\.168\.|10\.)|\.local$/.test(location.hostname);                                                       // na cópia de trabalho não se enche a folha com testes

// luzes: a zona da rede está sempre acesa; as outras seguem as respostas
const pasta = casa.querySelector('img').src.replace(/villa-noite.*/, ''), nova = (n, m) => { const i = new Image(2000, 1333); i.alt = ''; i.src = pasta + n + '.webp'; if (m) i.style.cssText = m; casa.append(i); return i; };
const luz = zs => zs.map(([a, b, c, d]) => { const m = `linear-gradient(90deg,#0000 ${a}%,#000 ${a + 3}%,#000 ${b - 3}%,#0000 ${b}%),linear-gradient(#0000 ${c}%,#000 ${c + 1}%,#000 ${d - 4}%,#0000 ${d}%)`; return nova('villa-acesa', `-webkit-mask:${m};mask:${m};-webkit-mask-composite:source-in;mask-composite:intersect`); });
luz([[66.5, 94, 40, 78]])[0].classList.add('sim');
const luzes = [luz([[33, 42.5, 34, 63], [41.3, 52, 31, 62]]), luz([[48, 66.5, 45, 69]]), luz([[48, 66.5, 18, 45]]), luz([[67, 92, 11, 44]])], dia = nova('villa');
const val = n => (new FormData(f).get(n) || '').toString().trim(), bom = [() => val('nome').length > 1, () => !!val('interesse'), () => !!val('hora'), () => /^\S+@\S+\.\S{2,}$/.test(val('email'))];
const acende = () => luzes.forEach((l, i) => l.forEach(x => x.classList.toggle('sim', bom[i]())));

let n = 0;
const mostra = (i, foca) => {
  n = i; passos.forEach((p, k) => { p.hidden = k !== i; }); conta.textContent = T.p(i + 1, passos.length); erro.textContent = ''; volta.hidden = !i;
  bt.textContent = i === passos.length - 1 ? bt.dataset.ultimo : bt.dataset.anda; if (foca) (passos[i].querySelector('input:checked') || passos[i].querySelector('input')).focus({ preventScroll: true });
};
bt.dataset.anda = bt.textContent; f.classList.add('passos'); mostra(0);
const falta = () => { erro.textContent = [T.nome, T.ficha, T.ficha, T.email][n]; const c = passos[n].querySelector('[required]'); c.setAttribute('aria-invalid', 'true'); c.focus(); };
f.addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); erro.textContent = ''; acende(); });
// com o rato ou o dedo, escolher uma ficha já avança; com o teclado, avança no botão
f.addEventListener('click', e => { if (e.detail && e.target.matches('[type=radio]')) { const i = n; setTimeout(() => { if (n === i && bom[i]()) mostra(i + 1, i + 1 < 3 || matchMedia('(hover:hover)').matches); }, 420); } });
volta.addEventListener('click', () => mostra(n - 1, true));

const q = new URLSearchParams(location.search), setor = (q.get('setor') || '').replace(/[^\p{L}\p{N} -]/gu, '').slice(0, 40);
let guardado = ''; try { guardado = sessionStorage.getItem('forma-plano') || ''; } catch {} if (guardado) $('[name=mensagem]').value = guardado;
if (q.get('interesse')) { const r = [...f.querySelectorAll('[name=interesse]')].find(x => x.value === q.get('interesse')); if (r) r.checked = true; }
acende();

f.addEventListener('submit', async e => {
  e.preventDefault(); if (bt.disabled) return; if (!bom[n]()) return falta(); if (n < passos.length - 1) return mostra(n + 1, true);
  bt.disabled = true; bt.textContent = bt.dataset.envia; erro.textContent = '';
  const dados = { nome: val('nome'), email: val('email'), empresa: val('empresa'), telefone: val('telefone'), interesse: val('interesse'), mensagem: [setor && `${T.setor}: ${setor}`, `${T.hora}: ${val('hora')}`, val('mensagem')].filter(Boolean).join('\n'), data: new Date().toLocaleString('pt-PT') };
  try {
    if (teste && !window.FORMA_ENVIA) await new Promise(r => setTimeout(r, 700));
    else await fetch(FOLHA, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados), signal: AbortSignal.timeout?.(20000) });
  } catch {
    bt.disabled = false; bt.textContent = bt.dataset.ultimo; erro.textContent = T.falha; erro.append(Object.assign(document.createElement('a'), { href: 'https://wa.me/351968238330', textContent: 'WhatsApp' }), '.'); return;
  }
  try { sessionStorage.removeItem('forma-plano'); } catch {} window.gtag?.('event', 'generate_lead');
  const r = document.querySelector('#recebido'); r.querySelector('em').textContent = dados.nome.split(/\s+/)[0]; f.hidden = true; document.querySelector('#conversa').classList.add('dia'); dia.classList.add('sim'); r.hidden = false; r.focus({ preventScroll: true }); scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' });
});
})();
