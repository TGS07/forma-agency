/* GERADO por pagina-inicial/fonte/gerar.py */
// "Escolha o que precisa": horas poupadas e um dia com as automações escolhidas.
// Os minutos por tarefa são os que o CRM Max usa (minutesSaved em src/lib/automations/modules).
(() => {
const $ = s => document.querySelector(s), form = $('.escolhas'), v = { leads: 20, visitas: 12, imoveis: 10 }, mais = $('.mais');
// minutos por mês e o que acontece nesse dia. Imóveis novos: um quinto da carteira. Meses de 22 dias úteis e 4 semanas.
const A = {
  resposta: [v => v.leads * 5, ['11:20', 'New Idealista lead, answered on WhatsApp in under a minute'], ['23:14', 'Late-night question, answered while you rest']],
  // procurar imóveis novos todas as manhãs (30 min por dia útil) e cruzar os da carteira
  match: [v => 22 * 30 + Math.round(v.imoveis / 5) * 5, ['08:00', 'New Idealista listings and your own, matched with the clients looking for them'], ['12:10', 'A property matches one of your clients, and the message is ready to send']],
  seguimento: [v => v.leads / 2 * 4, ['15:00', 'Another message to leads who haven’t replied in 2 days']],
  // procurar uma informação à mão: 5 perguntas por dia útil, 2 min cada
  agente: [() => 22 * 5 * 2, ['09:20', 'You ask the agent who wants a 3-bed in Cascais and get the list right away']],
  // copiar contactos, visitas e mensagens entre programas: 12 min por dia útil
  ligacoes: [() => 22 * 12, ['16:00', 'Viewing booked in the CRM, already in your Google Calendar']],
  lembrete: [v => v.visitas * 5, ['10:00', 'Reminder sent to everyone with a viewing tomorrow']],
  relatorio: [v => v.imoveis * 4 * 10, ['09:00', 'Weekly report sent to owners']],
  reativacao: [() => 20 * 5, ['16:30', 'A contact who had gone quiet for months has replied']],
  posvisita: [v => v.visitas * 5, ['18:30', 'After the viewing, the client says what they thought and it’s saved to their profile']],
  anuncio: [v => Math.round(v.imoveis / 5) * 20, ['12:40', 'Listing for the new property written, waiting for your review']],
};
const dizer = m => { const h = Math.floor(m / 60), r = Math.round(m % 60); return !h ? `${r} min` : r ? `${h} h ${String(r).padStart(2, '0')}` : `${h} h`; };
const cerca = m => m < 60 ? `${Math.round(m)} min` : `≈ ${Math.round(m / 60)} h`;
const horas = $('#horas'), linha = $('#linha'), pilha = $('#pilha'), explica = $('#explica'), PECAS = [...form.querySelectorAll('input')]; let atual = 0, quadro;
const NOMES = { resposta: 'Lead replies', match: 'Matching', seguimento: 'Follow-up', agente: 'AI agent', ligacoes: 'Your tools', lembrete: 'Reminders', relatorio: 'Reports', reativacao: 'Old contacts', posvisita: 'Feedback', anuncio: 'AI listings' };
// as cores das placas vão do preto ao creme, passando pelo cobre da marca: nunca se repetem
const CEU = [[14, 14, 12], [74, 47, 32], [140, 90, 58], [192, 138, 99], [226, 199, 164], [255, 250, 240]];
const tom = x => { const i = Math.min(CEU.length - 2, Math.floor(x * (CEU.length - 1))), f = x * (CEU.length - 1) - i; return CEU[i].map((c, k) => Math.round(c + (CEU[i + 1][k] - c) * f)); };
const camadas = PECAS.map(c => { const d = document.createElement('div'); d.textContent = NOMES[c.value]; pilha.append(d); return d; });
const contar = fim => {
  cancelAnimationFrame(quadro); const de = atual, t0 = performance.now(), parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const passo = t => { const k = parado ? 1 : Math.min(1, (t - t0) / 450), e = 1 - (1 - k) ** 3; atual = de + (fim - de) * e; horas.textContent = cerca(atual); if (k < 1) quadro = requestAnimationFrame(passo); };
  passo(t0);
};
const frase = total => total >= 960 ? `less work every month, about ${Math.round(total / 480)} days` : 'less work every month';
// a frase cresce com as horas e passa a ocupar mais linhas: o lugar fica logo guardado, para o que está por baixo não saltar
const guardar = () => {
  const p = horas.parentNode, c = p.cloneNode(true), total = PECAS.filter(x => x.defaultChecked).reduce((s, x) => s + A[x.value][0](v), 0); c.removeAttribute('aria-live'); c.ariaHidden = 'true'; c.style.cssText = `position:absolute;visibility:hidden;width:${p.offsetWidth}px`;
  const [b, s] = c.children; b.textContent = cerca(total); s.textContent = frase(total); s.style.minHeight = 0; for (const x of [b, s]) x.removeAttribute('id'); p.parentNode.append(c); $('#dias').style.minHeight = s.offsetHeight + 'px'; c.remove();
};
const calcular = () => {
  const nomes = []; let total = 0;
  const passos = [];
  for (const c of form.querySelectorAll('input')) {
    const [min, ...ps] = A[c.value], m = min(v), saida = c.closest('label').querySelector('output'); saida.textContent = m ? dizer(m) : '–';
    if (c.checked) { total += m; nomes.push(c.closest('label').querySelector('b').textContent); passos.push(...ps); }
  }
  contar(total);
  $('#dias').textContent = frase(total);
  // a pilha de peças e o dia seguem as escolhas
  const ligadas = PECAS.filter(c => c.checked), n = ligadas.length; pilha.style.setProperty('--n', n); pilha.style.setProperty('--g', Math.min(4.6, 22 / Math.max(1, n)));
  PECAS.forEach((c, i) => { const k = ligadas.indexOf(c); if (k >= 0) { const c = tom(k / (Math.max(5, n) - 1)); camadas[i].style.setProperty('--k', k + 1); camadas[i].style.background = `rgb(${c})`; camadas[i].style.color = c[1] > 120 ? '#0e0e0c' : '#fffaf2'; camadas[i].style.setProperty('--b', c[1] > 120 ? '#0e0e0c4d' : '#ffffff59'); } camadas[i].classList.toggle('on', k >= 0); });
  const chave = passos.sort((a, b) => a[0].localeCompare(b[0])).map(p => p.join()).join('|');
  if (form.dataset.mao && chave !== linha.dataset.k) { // até alguém mexer fica o dia escrito na página
    linha.dataset.k = chave;
    linha.replaceChildren(...(passos.length ? passos : [['08:00', 'With no automations, it’s all down to you. Switch one on and see your day change']]).map(([h, t]) => { const l = document.createElement('li'), q = document.createElement('time'), x = document.createElement('p'); q.textContent = h; x.textContent = t; l.append(q, x); return l; }));
    linha.dispatchEvent(new Event('mudou'));
  }
  const txt = nomes.length ? `Hi, I made my plan on your website. I’d like a CRM with: ${nomes.join(', ')}.` : 'Hi, I saw your website and would like to know more about the CRM.';
  $('#plano').href = 'https://wa.me/351968238330?text=' + encodeURIComponent(txt);
};
form.addEventListener('submit', e => e.preventDefault()); form.addEventListener('change', e => { form.dataset.mao = 1; explica.textContent = e.target.closest('label').querySelector('small').textContent; calcular(); });
// chamado pelo scroll (seccoes.js), enquanto ninguém mexeu
form.addEventListener('ligar', e => { let mudou, ultima = PECAS[0]; PECAS.forEach((c, i) => { const v = c.defaultChecked && e.detail > i; if (c.checked !== v) { c.checked = v; mudou = 1; } if (v) ultima = c; }); const frase = ultima.closest('label').querySelector('small').textContent; if (explica.textContent !== frase) explica.textContent = frase; if (mudou) calcular(); });
explica.textContent = PECAS[0].closest('label').querySelector('small').textContent; mais.addEventListener('click', () => { form.classList.add('todas'); PECAS[5].focus({ preventScroll: true }); });
calcular(); guardar(); document.fonts.ready.then(guardar); let larg = innerWidth; addEventListener('resize', () => { if (larg !== (larg = innerWidth)) guardar(); });
})();
