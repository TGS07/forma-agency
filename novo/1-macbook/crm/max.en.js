/* GERADO por pagina-inicial/fonte/gerar.py */
/* CRM de demonstração da proposta 1. O aspeto é o do Crm-MAX (menu, tipos de letra, cores, cartões); os dados são todos inventados.
   const crm = MaxCRM(elemento, { modo: 'computador' | 'telemovel' })   crm.ver('imovel' | 'pipeline' | …)   crm.repor()
   Cada gesto lança "crm:acao" no elemento: detail = { tipo: 'mover' | 'avisar' | 'perguntar' | 'responder', texto, fase? } */
(() => {
const FOTOS = new URL('fotos/', document.currentScript.src).href, f = n => n === 'casa' && window.ABERTURA?.ficha || `${FOTOS}${n}.webp`, ORIGENS = new URL('origens/', document.currentScript.src).href;
const FASES = ['New lead', 'Contacted', 'Viewings', 'Offer'];
// nome, procura, fase, milhares, ícone, prazo, próximo passo, urgência, nota, temperatura
const CLIENTES = [
  ['Helena Duarte', '4-bed house in Cascais', 0, 1950, 'wa', 'Today', 'Reply to enquiry', 'hoje', 'Selling in Lisbon, wants to move by summer.', 3],
  ['Rui Matos', '2-bed in Oeiras', 0, 425, 'phone', 'Today', 'Call', 'hoje', 'First home. Mortgage already approved.', 2],
  ['Inês Costa', '3-bed in Estoril', 1, 640, 'wa', '2 days ago', 'Send 3 homes', 'atraso', 'A lift is a must. Has a big dog.', 3],
  ['Pedro Silva', '1-bed in Lisbon', 1, 290, 'phone', 'Mon 10am', 'Call back', '', 'Buying to let.', 1],
  ['Marta Ribeiro', '3-bed in Cascais', 2, 560, 'eye', 'Sat 11am', 'Second viewing', '', 'Loved the balcony. Bringing her husband.', 3],
  ['João Faria', 'House in Sintra', 3, 780, 'file', 'Tomorrow', 'Counter-offer', 'hoje', 'Can go up to 800K.', 3],
  ['Teresa Pinto', '3-bed in Carcavelos', 0, 520, 'phone', 'Tomorrow', 'First call', '', 'Came via the website. Prefers evenings.', 2],
  ['Rita Leal', '4-bed in Parede', 1, 870, 'eye', 'Sun 3pm', 'Viewing booked', '', 'Wants a garden and a school nearby.', 2],
  ['Nuno Reis', '2-bed in Cascais', 2, 410, 'eye', 'Today 7pm', 'Viewing', 'hoje', 'Coming with parents, who are helping to buy.', 3],
  ['Sara Lopes', '3-bed in Lisbon', 3, 615, 'file', 'Mon', 'Sign contract', '', 'Mortgage approved. Property papers pending.', 3],
  // só entram no quadro quando se responde à lead ou se cria o negócio
  ['Teresa Alves', '2-bed in Oeiras', -1, 400, 'phone', 'Tomorrow', 'Call', '', 'Wants a balcony. Asked via Idealista.', 2],
  ['Miguel Neves', 'Selling house in Sintra', -1, 590, 'phone', 'Tomorrow', 'Book valuation', '', 'Selling the family home with his brother.', 3],
  ['Sofia Cruz', '3-bed in Estoril', -1, 640, 'phone', 'Tomorrow', 'Call', '', 'Saw the listing on Instagram.', 2],
  ['Luís Amaral', '2-bed in Cascais', -1, 430, 'phone', 'Today', 'First call', 'hoje', 'Referred by Marta Ribeiro.', 2],
];
const DE = ['idealista', 'site', 'whatsapp', 'idealista', 'instagram', 'telefone', 'site', 'idealista', 'facebook', 'site', 'idealista', 'site', 'instagram', 'telefone'];
const NOMES = { idealista: 'Idealista', site: 'Website', whatsapp: 'WhatsApp', instagram: 'Instagram', telefone: 'Phone', facebook: 'Facebook' };
const NAFASE = ['New today', 'New today', '', '3 d in stage', '2 d in stage', '1 d in stage', 'New yesterday', '4 d in stage', '2 d in stage', '5 d in stage', 'New today', 'New today', 'New today', 'New just now'];
const TELEFONES = ['912 000 141', '913 000 256', '914 000 318', '915 000 472', '916 000 533', '917 000 614', '918 000 725', '919 000 836', '912 000 947', '913 000 158', '914 000 269', '915 000 371', '916 000 482', '917 000 593'];
const PASSO = [['phone', 'In 3 days', 'Call back', ''], ['wa', 'Tomorrow', 'Send properties', 'hoje'], ['eye', 'Sun 11am', 'Viewing booked', ''], ['file', 'Tomorrow', 'Follow up offer', 'hoje']];
const FEITO = [n => `${n} is back at the start. Follow-up set for 3 days from now.`, n => `${n}: contact logged. Properties to send tomorrow.`, n => `${n}’s viewing is in the calendar. Reminder set for the day before.`, n => `${n}’s offer is logged. The owner gets the summary.`];
const CASA = { titulo: '4-bed house with garden', zona: 'Quinta da Marinha, Cascais', preco: '€1,950,000' };
const COMPRADORES = [
  ['Helena Duarte', '4-bed house · up to €2.1M', 96, ['In Cascais', 'Garden', 'Within budget'], '“Can I see it on Saturday?”'],
  ['Tiago Mendes', '4 or 5-bed house · up to €2M', 91, ['Within budget', '4 bedrooms'], '“Do you have more photos?”'],
  ['Vera Castro', '4-bed with garden · quiet for 4 months', 87, ['Garden', 'Garage'], 'Seen just now'],
];
const LEADS = [
  ['Teresa Alves', 'Looking for a 2-bed with balcony in Oeiras, up to 400K.', '4 min', 'idealista', 'Hi Teresa! I have two 2-beds with a balcony in Oeiras within that budget. Shall I send you the photos now?', 'Today, 18:28', 'oeiras', 'Oeiras, 2 matching properties'],
  ['Miguel Neves', 'I want to sell my parents’ house in Sintra.', '26 min', 'site', 'Hi Miguel! I know Sintra well. Could I come by this week for a no-commitment valuation?', 'Today, 18:06', 'sintra', 'Sintra, 6 recent sales nearby'],
  ['Sofia Cruz', 'Is the 3-bed in Estoril still available?', '1 h', 'instagram', 'Hi Sofia! Yes, it is. Would you rather visit on Saturday morning or on a weekday evening?', 'Today, 17:31', 'estoril', '3-bed with balcony, Estoril'],
];
// fotografia, preço, título, zona, compradores, estado, factos, €/m², compradores (cliente, %, porquê)
const F = (...v) => v.map((x, i) => [x, ['Type', 'Area', 'Bathrooms', 'Garage', 'Plot'][i]]);
const IMOVEIS = [
  ['casa', CASA.preco, CASA.titulo, 'Cascais · 420 m²', 3, 'New', F('4-bed', '420 m²', '5', '2', '1,100 m²'), '€4,640/m² · area average €4,900/m²', COMPRADORES],
  ['oeiras', '€890,000', '3-bed house with pool', 'Oeiras · 210 m²', 2, 'Active', F('3-bed', '210 m²', '3', '1', '480 m²'), '€4,240/m² · area average €4,350/m²', [[7, 93, ['Garden', 'Within budget']], [5, 81, ['House', 'Garage']]]],
  ['estoril', '€655,000', '3-bed house in Estoril', 'Estoril · 138 m²', 3, 'Active', F('3-bed', '138 m²', '2', '1'), '€4,750/m² · area average €5,100/m²', [[2, 95, ['In Estoril', 'Lift']], [4, 86, ['3 bedrooms', 'Balcony']], [6, 78, ['3 bedrooms']]]],
  ['sintra', '€795,000', '4-bed house with porch', 'Sintra · 240 m²', 2, 'Active', F('4-bed', '240 m²', '3', '2', '900 m²'), '€3,310/m² · area average €3,200/m²', [[5, 97, ['In Sintra', 'Within budget']], [7, 84, ['4 bedrooms', 'Garden']]]],
  ['lisboa', '€675,000', '3-bed terraced house', 'Lisbon · 158 m²', 2, 'Reserved', F('3-bed', '158 m²', '3', '1'), '€4,270/m² · area average €5,300/m²', [[9, 92, ['In Lisbon', '3 bedrooms']], [6, 74, ['3 bedrooms']]]],
  ['comporta', '€980,000', '3-bed house with deck', 'Comporta · 190 m²', 2, 'Active', F('3-bed', '190 m²', '3', '2', '700 m²'), '€5,160/m² · area average €5,400/m²', [[0, 82, ['House', 'Garden']], [7, 77, ['Garden']]]],
];
const PERGUNTAS = [
  ['What do I have to do today?', '7pm  Viewing of the 2-bed in Cascais, with Nuno Reis.\n\nBefore that:\nReply to Helena Duarte, who asked about the house.\nCall Rui Matos: his mortgage is approved.'],
  ['Who has gone quiet for over 3 months?', 'Two contacts:\nVera Castro, looking for a 4-bed with garden, 4 months.\nRui Henriques, selling in Oeiras, 6 months.'],
  ['Which buyers suit the house in Cascais?', 'Three: Helena Duarte, Tiago Mendes and Vera Castro.\nHelena is the best match: she wants Cascais and a garden.'],
];
// nome, o que faz, ícone, vezes este mês, minutos poupados de cada vez (os valores por omissão do Crm-MAX), última vez, canal
const AUTOMACOES = [
  ['Instant replies to leads', 'Replies on WhatsApp in under a minute to every new lead from portals, website and social media.', 'bolt', 19, 5, '4 min ago · Teresa Alves', 'WhatsApp', [2, 4, 3, 5, 2, 6, 4, 7]],
  ['New listings in the area', 'Every day at 8am, brings the listings in your areas, with the buyers they suit.', 'search', 18, 30, 'today, 08:00 · 6 new listings', 'Portals', [5, 5, 6, 5, 7, 6, 5, 6]],
  ['Automatic matching', 'When a property comes in or its price changes, finds the right buyers and explains why.', 'match', 28, 5, '12 min ago · 4-bed house, Cascais', 'CRM', [3, 2, 6, 4, 8, 5, 3, 9]],
  ['Viewing reminder', 'The day before and 2 hours before, sends the client the time, address and map.', 'cal', 11, 5, '1 h ago · Nuno Reis confirmed', 'WhatsApp', [1, 3, 2, 4, 2, 3, 5, 4]],
  ['AI listing', 'Writes the title and description for each portal, ready to review.', 'spark', 6, 20, 'today, 15:40 · 4-bed house, Cascais', 'AI', [1, 0, 2, 0, 1, 3, 0, 2]],
  ['Old contacts', 'Gets back to people who have gone quiet for over 3 months.', 'users', 23, 5, 'yesterday · 2 replied again', 'WhatsApp', [4, 5, 3, 6, 5, 4, 7, 5]],
  ['Lead follow-up', 'If the lead doesn’t reply in 2 days, writes again. On day 5, reminds you to call.', 'phone', 14, 4, '3 h ago · Pedro Silva', 'Task', [2, 3, 1, 4, 3, 2, 4, 3]],
  ['Owner report', 'Every Monday, sends the property’s viewings, feedback and offers.', 'chart', 12, 10, 'Monday, 09:00 · 4 sent', 'Email', [4, 0, 4, 0, 4, 0, 4, 0]],
];
// dia (0 = segunda), hora, duração, tipo, título, quem
const SEMANA = [[0, 10, 1, 'v', '2-bed viewing, Oeiras', 'Bruno Dias'], [1, 15, 1.5, 'r', '4-bed valuation', 'Parede'], [2, 11, 1, 'r', 'Meeting', 'Team'], [3, 9.5, .75, 'c', 'Call the bank', 'João Faria'], [3, 17, 1, 'v', '3-bed viewing', 'Marta Ribeiro'], [4, 11, 1.25, 'e', 'Signing', 'Notary, Cascais'], [4, 19, 1, 'v', '2-bed viewing', 'Nuno Reis'], [5, 11, 1, 'v', '2nd viewing, 3-bed', 'Marta Ribeiro'], [5, 15, 1, 'c', 'Counter-offer', 'João Faria'], [6, 15, 1, 'v', '4-bed viewing', 'Rita Leal']];
const DIAS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TAREFAS = [['Reply to Helena Duarte', '4-bed house, Cascais', 'Today'], ['Call Rui Matos', 'Mortgage approved', 'Today'], ['Send Inês Costa 3 properties', 'Created by automation', '2 days ago'], ['Ask Sara Lopes for the property papers', 'For Monday’s contract', 'Tomorrow'], ['Prepare the counter-offer', 'João Faria, up to 800K', 'Tomorrow']];
// quem, canal, hora, por ler, mensagens (> = nossa, ~ = automática), resposta sugerida, o que o cliente responde
const CONVERSAS = [
  [0, 'whatsapp', '18:32', 1, ['~Hi Helena! We got your enquiry. Carla will reply in a moment.', 'Thanks! I saw the house in Quinta da Marinha.', 'Can I see it on Saturday?'], 'Of course, Helena! Does Saturday at 10am work? I’ll send you the location now.', 'Perfect, I’ll be there. Thank you!'],
  [4, 'instagram', '17:05', 0, ['>Hi Marta! Shall we confirm the second viewing, Saturday at 11am?', 'Yes! I’m bringing my husband this time.', '~Great. I’ll send a reminder the day before, with the address.', 'Perfect, see you Saturday.'], 'See you Saturday, Marta! If you need another time, just say.', 'That’s great as it is, thank you.'],
  [2, 'whatsapp', '16:48', 1, ['>Inês, three 3-beds with a lift just came up in Estoril.', 'Great! Do they allow pets?', 'I have a big dog.'], 'All three do. I’ll send you the details now and you tell me which one to see first.', 'The second one is lovely! When can I see it?'],
  [5, 'whatsapp', 'Yesterday', 0, ['Has the owner replied?', '>Yes. They accept 790K, with completion by March.', 'I’ll talk to the bank and let you know.'], 'No rush, João. Shall I prepare the counter-offer for tomorrow?', 'Yes please, thank you.'],
];
const HISTORIA = { idealista: 'Enquiry received via Idealista', site: 'Website form filled in', whatsapp: 'First WhatsApp message', instagram: 'Instagram message', telefone: 'Call received', facebook: 'Facebook form' };
const LISTAS = {

  definicoes: [['Pipeline stages', 'The steps of the way you work', '4 stages'], ['Contact fields', 'What you want to know about each client', '9 fields'], ['Alerts', 'WhatsApp, email or screen', 'On']],
};
const MENU = [['assistente', 'Home', 'home'], ['leads', 'Leads', 'inbox'], ['contactos', 'Contacts', 'users'], ['pipeline', 'Pipeline', 'kanban'], ['imoveis', 'Properties', 'building'], ['matches', 'Matches', 'match'], ['agenda', 'Calendar and tasks', 'cal'], ['mensagens', 'Messages', 'chat'], ['campanhas', 'Campaigns', 'mega'], ['automacoes', 'Automations', 'bolt'], ['relatorios', 'Reports', 'chart'], ['equipa', 'Team', 'shield']];
const o = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const IC = {
  home: 'M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z', inbox: 'M4 13l2.5-8h11L20 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM4 13h4.5l1 2.5h5l1-2.5H20',
  users: o(9, 8, 3.5) + 'M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6', kanban: 'M4 4h3v16H4zM11 4h3v11h-3zM18 4h3v7h-3z',
  building: 'M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 9h4a1 1 0 0 1 1 1v11M2 21h20M8 8h3M8 12h3M8 16h3', match: o(8, 12, 5) + o(16, 12, 5), cal: 'M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM4 10h16M9 3v4M15 3v4',
  chat: 'M4 5h16v11H9l-5 4z', mega: 'M4 10v4h3l7 4V6L7 10zM17 9a4 4 0 0 1 0 6', bolt: 'M13 3L5 14h6l-1 7 8-11h-6z', chart: 'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3', shield: 'M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6zM9 12l2 2 4-4',
  cog: o(12, 12, 3) + 'M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1', search: o(11, 11, 7) + 'M20 20l-4-4', plus: 'M12 5v14M5 12h14', phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
  send: 'M4 12l16-8-6 16-2-7z', robo: 'M8 7.5h8a4 4 0 0 1 4 4v4a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-4a4 4 0 0 1 4-4zM12 7.5V4.6M1.8 12v3M22.2 12v3M9.8 16.4h4.4' + o(12, 3.4, 1.1) + o(9, 12.4, .9) + o(15, 12.4, .9), spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z', pin: 'M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z' + o(12, 9, 2.5), check: 'M5 12l5 5 9-10', wa: 'M3 21l1.6-4.7A8.5 8.5 0 1 1 8 19.6z', file: 'M6 3h8l4 4v14H6zM14 3v4h4',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z' + o(12, 12, 3), chev: 'M9 6l6 6-6 6', edit: 'M4 20h4L19 9l-4-4L4 16z', mais: 'M5 12h.01M12 12h.01M19 12h.01', globo: o(12, 12, 9) + 'M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18',
};
const h = (sel, atr, ...filhos) => {
  const [tag, ...cl] = sel.split('.'), e = document.createElement(tag || 'div'); if (cl.length) e.className = cl.join(' ');
  for (const [k, v] of Object.entries(atr || {})) if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  e.append(...filhos.flat(3).filter(x => x !== false && x != null && x !== '')); return e;
};
const NS = 'http://www.w3.org/2000/svg';
const ic = (n, t = 16) => { const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', width: t, height: t, class: 'mx-ic', 'aria-hidden': 'true' })) s.setAttribute(k, v); p.setAttribute('d', IC[n]); s.append(p); return s; };
const ini = n => n.split(' ').map(x => x[0]).slice(0, 2).join('');
const av = n => h('span.mx-av', null, ini(n)), num = (...x) => h('span.mx-num', null, ...x);
const orig = n => h('img.mx-orig', { src: `${ORIGENS}${n}.svg`, alt: NOMES[n], width: 20, height: 20, draggable: 'false' });
const temp = t => h('span.mx-temp.mx-t' + t, { role: 'img', 'aria-label': ['', 'Cold', 'Warm', 'Hot'][t] }, h('i'), h('i'), h('i'));
const euros = m => m >= 1000 ? '€' + (m / 1000).toFixed(2).replace(/0$/, '') + 'M' : '€' + m + 'K';
const marca = () => h('span.mx-marca', null, h('u', null, 'F', h('i')), 'FORMA');
const foto = (n, alt = '') => h('img', { src: f(n), alt, draggable: 'false' });
const btn = (cls, atr, ...x) => h('button.mx-b' + cls, atr, ...x);

const horas = m => m < 60 ? `${Math.round(m)} min` : `${Math.round(m / 60)} h`;
const linhaSvg = (v, w = 74, a = 24) => { const M = Math.max(...v), m = Math.min(...v), s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'polyline'); s.setAttribute('viewBox', `0 0 ${w} ${a}`); s.setAttribute('width', w); s.setAttribute('height', a); s.setAttribute('class', 'mx-onda'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('points', v.map((x, i) => `${2 + i * (w - 4) / (v.length - 1)},${a - 3 - (x - m) / (M - m || 1) * (a - 6)}`).join(' ')); s.append(p); return s; };
const barras = v => h('span.mx-barras', { 'aria-hidden': 'true' }, v.map(x => h('i', { style: `height:${Math.max(2, x / Math.max(...v) * 24)}px` })));

window.MaxCRM = (el, { modo = 'computador', curto = false } = {}) => {
  const tel = modo === 'telemovel'; let s, arrasto, arrastou = false, tAviso, relogios = [];
  const novo = () => ({ vista: 'pipeline', fase: 0, fases: CLIENTES.map(c => c[2]), passos: CLIENTES.map(c => c.slice(4, 8)), imovel: 0, enviados: [], respostas: 0, get enviado() { return this.enviados.includes(0); }, leads: [], desligadas: [], conversa: [], aEscrever: false, filtro: '', emLista: false, cliente: 0, lead: 0, com: 0, aberta: false, ditas: {}, escreve: -1, lidas: [], feitas: [], visitas: [] });
  const $ = q => el.querySelector(q), depois = (ms, fn) => relogios.push(setTimeout(fn, ms));
  const emitir = (tipo, texto, fase) => el.dispatchEvent(new CustomEvent('crm:acao', { bubbles: true, detail: { tipo, texto, fase } }));
  const vivos = () => CLIENTES.map((_, i) => i).filter(i => s.fases[i] >= 0), daFase = x => vivos().filter(i => s.fases[i] === x && (!s.filtro || s.passos[i][3] === s.filtro)), soma = ids => ids.length ? euros(ids.reduce((t, i) => t + CLIENTES[i][3], 0)) : '';

  const cartao = i => {
    const [nome, procura, , valor, , , , , nota, t] = CLIENTES[i], [icone, quando, passo, urg] = s.passos[i], x = s.fases[i], acao = x < 3 ? 'Move to ' + FASES[x + 1] : 'Back to start';
    return h('article.mx-k' + (urg === 'atraso' ? '.mx-parado' : ''), { 'data-k': i },
      h('div.mx-kt', null, h('button.mx-nome', { 'data-cliente': i }, nome), num(euros(valor))), h('small', null, procura),
      h('div.mx-passo', null, h('span.mx-prazo' + (urg && '.mx-' + urg), null, ic(icone, 13), quando), h('span', null, passo)),
      h('p', null, nota),
      h('footer', null, temp(t), orig(DE[i]), h('span.mx-dias' + (urg === 'atraso' ? '.mx-mau' : ''), null, urg === 'atraso' ? 'Stalled for 9 days' : s.fases[i] !== CLIENTES[i][2] && CLIENTES[i][2] >= 0 ? 'Just moved' : NAFASE[i]), tel && h('span.mx-pega', { 'aria-hidden': 'true' }, '⠿'),
        h('button.mx-passar', { 'data-passar': i, 'aria-label': `${nome}: ${acao}`, title: acao }, tel && 'Move', ic('chev', 15))));
  };
  const minutos = () => AUTOMACOES.reduce((t, a, i) => t + (s.desligadas.includes(i) ? 0 : a[3] * a[4]), 0), vezes = () => AUTOMACOES.reduce((t, a, i) => t + (s.desligadas.includes(i) ? 0 : a[3]), 0);
  const ditas = i => [...CONVERSAS[i][4], ...(s.ditas[i] || [])];
  const campo = (a, ...b) => h('div.mx-campo', null, h('small', null, a), h('b', null, ...b));
  const bloco = (titulo, fim, ...x) => h('section.mx-bloco', null, h('h4', null, titulo, fim && h('small', null, fim)), ...x);
  const linha = (nome, nota, fim, cara = true) => h('div.mx-linha', null, cara && av(nome), h('div', null, h('b', null, nome), h('small', null, nota)), typeof fim === 'string' ? num(fim) : fim);
  const lista = v => h('div.mx-tabela', null, LISTAS[v].map(([a, b, c]) => linha(a, b, c, false)));

  const compradores = () => { const k = s.imovel, foi = s.enviados.includes(k); return IMOVEIS[k][8].map((c, i) => { const [nome, procura, pct, motivos, resp] = k ? [CLIENTES[c[0]][0], `${CLIENTES[c[0]][1]} · up to ${euros(CLIENTES[c[0]][3])}`, c[1], c[2]] : c, ja = !k && s.respostas > i; return h('div.mx-comprador', null,
    h('span.mx-anel', { style: `--p:${pct * 3.6}deg` }, h('b', null, pct + '%')),
    h('div', null, h('b', null, nome), h('small', null, procura), !tel && h('div.mx-motivos', null, motivos.map(m => h('i', null, m)))),
    h('em' + (ja ? '.mx-sim' : foi ? '' : '.mx-novo'), null, ja ? resp : foi ? 'Sent' : 'New')); }); };
  const enviar = () => { const foi = s.enviados.includes(s.imovel), n = IMOVEIS[s.imovel][4]; return btn('.mx-pri.mx-largo', { 'data-avisar': '', disabled: foi }, ic(foi ? 'check' : 'send', 15), `${foi ? 'Sent' : 'Send'} to ${n} buyers`); };
  const factos = () => h('div.mx-factos', null, IMOVEIS[s.imovel][6].slice(0, tel ? 4 : 5).map(([a, b]) => h('span', null, h('b', null, a), h('small', null, b))));

  const VISTAS = {
    pipeline: () => tel ? [
      h('div.mx-fases', null, FASES.map((n, i) => h('button', { 'data-f': i, 'data-fase': i, 'aria-pressed': String(s.fase === i) }, n, ' ', num(daFase(i).length)))),
      h('div.mx-lista', null, daFase(s.fase).length ? daFase(s.fase).map(cartao) : h('p.mx-vazio', null, 'Nothing here. Good job.'))]
      : s.emLista ? h('div.mx-tabela.mx-cols', null, h('div.mx-th', null, ['Client', 'Looking for', 'Stage', 'Next step', 'Value'].map(x => h('span', null, x))), [0, 1, 2, 3].flatMap(daFase).map(i => h('button.mx-tr', { 'data-cliente': i }, h('span', null, av(CLIENTES[i][0]), h('b', null, CLIENTES[i][0])), h('span', null, CLIENTES[i][1]), h('span', null, h('em', null, FASES[s.fases[i]])), h('span', null, s.passos[i][2], ' · ', s.passos[i][1]), h('span', null, num(euros(CLIENTES[i][3]))))))
      : h('div.mx-quadro', null, FASES.map((n, i) => h('section.mx-col', { 'data-f': i }, h('h4', null, n, num(daFase(i).length), h('small', null, soma(daFase(i)))), daFase(i).map(cartao)))),
    imoveis: () => h('div.mx-grelha', null, IMOVEIS.map(([n, p, t, z, c, e], i) => h('button.mx-imv', { 'data-imovel': i }, h('span', null, foto(n, t), h('i' + (e === 'Reserved' ? '.mx-res' : ''), null, e)), h('b', null, p), h('strong', null, t), h('small', null, z), h('em', null, ic('match', 14), `${c} buyers`)))),
    imovel: () => {
      const k = s.imovel, m = IMOVEIS[k], zona = k ? m[3].split(' · ')[0] : CASA.zona;
      return tel ? h('div.mx-ficha', null, h('figure', null, foto(m[0], m[2])), h('h3', null, m[2]), h('small.mx-zona', null, ic('pin', 14), zona), h('b.mx-preco', null, m[1]), compradores(), enviar())
      : h('div.mx-ficha', null,
        k ? h('div.mx-galeria.mx-so', null, foto(m[0], m[2])) : h('div.mx-galeria', null, foto('casa', 'Photo of the house at dusk'), foto('entrada'), foto('jardim'), foto('sintra'), h('span', null, foto('comporta'), h('b', null, 'See all 24 photos'))),
        h('div.mx-ficha2', null,
          h('div', null, h('div.mx-estado', null, h('i', null, m[5] === 'New' ? 'Active' : m[5]), h('small', null, k ? 'On your books' : 'Added to your books today')), h('h3', null, m[2]), h('small.mx-zona', null, ic('pin', 15), zona), factos(),
            h('div.mx-tabs', null, h('b', null, 'Buyers', num(m[4])), h('span', null, 'Details'), h('span', null, 'Listing'), h('span', null, 'Viewings')), compradores()),
          h('aside', null, h('b.mx-preco', null, m[1]), h('small', null, m[7]), enviar(), h('div.mx-dois', null, btn('', { 'data-v': 'agenda' }, ic('cal', 14), 'Book viewing'), btn('', { 'data-v': 'campanhas' }, ic('send', 14), 'Share')),
            h('p.mx-nota', null, ic('spark', 15), !k && s.respostas ? 'Helena wants to visit on Saturday. Viewing proposed for 10am.' : `Matched against 214 active buyers. ${['', '', 'Two', 'Three'][m[4]]} fit.`))));
    },
    assistente: () => h('div.mx-chat', null,
      h('div.mx-caixa', null, 'Ask or request anything', h('small', null, ic('spark', 14), 'Knows your contacts, properties and calendar')),
      h('div.mx-sug', null, PERGUNTAS.map((p, i) => !s.conversa.includes(i) && h('button', { 'data-q': i, disabled: s.aEscrever !== false }, p[0]))),
      h('div.mx-msgs', { 'aria-live': 'polite' }, s.conversa.map(i => [h('p.mx-q', null, PERGUNTAS[i][0]), h('p.mx-r', null, PERGUNTAS[i][1])]), s.aEscrever !== false && [h('p.mx-q', null, PERGUNTAS[s.aEscrever][0]), h('p.mx-r.mx-pontos', { 'aria-label': 'Typing' }, h('i'), h('i'), h('i'))])),
    cliente: () => {
      const i = s.cliente, [nome, procura, , valor, , , , , nota, t] = CLIENTES[i], [icone, quando, passo, urg] = s.passos[i], conv = CONVERSAS.findIndex(c => c[0] === i), [tipo, zona] = procura.replace(/^Selling /, '').split(/ in /), nome1 = nome.split(' ')[0];
      const hist = [s.fases[i] !== CLIENTES[i][2] && ['bolt', `Moved to ${FASES[s.fases[i]]}`, 'now'], ['wa', 'Automatic reply sent', 'under 1 min later'], ['inbox', HISTORIA[DE[i]], NAFASE[i].startsWith('New') ? NAFASE[i].slice(4) : 'this month']].filter(Boolean);
      return h('div.mx-cli', null,
        h('header', null, h('span.mx-av.mx-g', null, ini(nome)), h('div', null, h('h3', null, nome, ' ', temp(t)), h('small', null, ic('phone', 14), TELEFONES[i], orig(DE[i]), NOMES[DE[i]])),
          h('div.mx-acoes', null, conv >= 0 && btn('.mx-pri', { 'data-com': conv }, ic('wa', 15), 'Messages'), btn('', { 'data-v': 'agenda' }, ic('cal', 15), 'Calendar'))),
        h('div.mx-proximo', null, h('small', null, 'Next step'), h('b', null, passo), h('span', null, ic(icone, 14), quando)),
        h('div.mx-cli2', null,
          h('div', null, bloco(procura.startsWith('Selling') ? 'Wants to sell' : 'Looking to buy', null, h('div.mx-campos', null, campo('Type', tipo), campo('Area', zona), campo(procura.startsWith('Selling') ? 'Asking price' : 'Budget', (procura.startsWith('Selling') ? '' : 'up to ') + (i ? euros(valor) : '€2.1M')), campo('Stage', FASES[s.fases[i]]))),
            !procura.startsWith('Selling') && bloco('Matching properties', null, IMOVEIS.filter(m => i ? m[3].includes(zona) || m[0] === 'lisboa' : m[0] !== 'lisboa').slice(0, 2).map((m, k) => h('button.mx-mini', { 'data-imovel': IMOVEIS.indexOf(m) }, foto(m[0]), h('span', null, h('b', null, m[2]), h('small', null, m[3])), num(m[1]), h('em.mx-sim', null, (i ? 88 : 96) - k * 7 + '%'))))),
          h('div', null, bloco('Pinned note', null, h('p', null, nota)), bloco('History', null, h('ol.mx-hist', null, hist.map(([a, b, c]) => h('li', null, ic(a, 14), h('span', null, b, h('small', null, c)))))))));
    },
    leads: () => {
      const L = i => { const [nome, msg, espera, de] = LEADS[i], ok = s.leads.includes(i); return h('button.mx-item' + (s.lead === i && !tel ? '.mx-on' : ''), { 'data-ver-lead': i }, h('span.mx-avo', null, av(nome), orig(de)), h('span', null, h('b', null, nome), h('small', null, msg)), ok ? h('em.mx-sim', null, 'Answered') : h('span.mx-prazo.mx-hoje', null, espera)); };
      const det = () => { const [nome, msg, , de, resp, hora, im, imt] = LEADS[s.lead], ok = s.leads.includes(s.lead); return h('div.mx-det', null,
        h('header', null, h('span.mx-av.mx-g', null, ini(nome)), h('div', null, h('h3', null, nome), h('small', null, `via ${NOMES[de]} · ${hora}`)), ok ? h('em.mx-sim', null, 'In pipeline') : h('span.mx-prazo.mx-hoje', null, 'Waiting')),
        h('div.mx-pedido', null, campo('Enquiry', msg), h('div.mx-campo.mx-comfoto', null, foto(im), h('span', null, h('small', null, 'What fits'), h('b', null, imt)))),
        h('div.mx-fio', null, h('p.mx-dele', null, msg), h('p.mx-meu', null, '⚡ Hi! We got your enquiry. Carla will be in touch today.', h('small', null, 'Sent by itself, 40 seconds later')), ok && h('p.mx-meu', null, resp, h('small', null, 'Just now'))),
        !ok && h('div.mx-escrever', null, h('small', null, ic('spark', 14), 'Reply suggested by AI'), h('p', null, resp), btn('.mx-pri', { 'data-lead': s.lead, 'aria-label': `Reply to ${nome}` }, ic('send', 15), 'Reply'))); };
      if (tel) return s.aberta ? det() : h('div.mx-tabela', null, LEADS.map((_, i) => L(i)));
      return h('div.mx-duas', null, h('div.mx-itens', null, LEADS.map((_, i) => L(i))), det());
    },
    mensagens: () => {
      const itens = () => CONVERSAS.map(([c, canal, hora, n], i) => { const u = ditas(i).at(-1), nova = n && !s.lidas.includes(i); return h('button.mx-item' + (s.com === i && !tel ? '.mx-on' : ''), { 'data-com': i }, h('span.mx-avo', null, av(CLIENTES[c][0]), orig(canal)), h('span', null, h('b', null, CLIENTES[c][0]), h('small', null, (/^[>~]/.test(u) ? 'You: ' : '') + u.replace(/^[>~]/, ''))), h('span.mx-quando', null, s.ditas[i] ? '18:32' : hora, nova ? h('i.mx-conta', null, 1) : '')); });
      const fio = () => { const i = s.com, [c, canal, , , , sug] = CONVERSAS[i], nome = CLIENTES[c][0]; return h('div.mx-det', null,
        h('header', null, av(nome), h('div', null, h('b', null, nome), h('small', null, `${NOMES[canal]} · ${TELEFONES[c]}`)), btn('', { 'data-cliente': c }, 'View profile')),
        h('div.mx-fio', { 'aria-live': 'polite' }, ditas(i).map(m => h('p' + (/^[>~]/.test(m) ? '.mx-meu' : '.mx-dele'), null, m.replace(/^[>~]/, ''), m[0] === '~' && h('small', null, '⚡ Automatic'))), s.escreve === i && h('p.mx-dele.mx-pontos', { 'aria-label': 'Typing' }, h('i'), h('i'), h('i'))),
        h('div.mx-escrever', null, s.ditas[i] ? h('small', null, ic('check', 14), 'Chat saved to the profile of ' + nome.split(' ')[0]) : [h('small', null, ic('spark', 14), 'Reply suggested by AI'), h('p', null, sug), btn('.mx-pri', { 'data-enviar': i }, ic('send', 15), 'Send')])); };
      if (tel) return s.aberta ? fio() : h('div.mx-tabela', null, itens());
      const c = CONVERSAS[s.com][0];
      return h('div.mx-duas.mx-tres', null, h('div.mx-itens', null, itens()), fio(), !curto && h('aside.mx-lado', null, h('span.mx-av.mx-g', null, ini(CLIENTES[c][0])), h('b', null, CLIENTES[c][0]), temp(CLIENTES[c][9]), h('div.mx-proximo', null, h('small', null, 'Next step'), h('b', null, s.passos[c][2]), h('span', null, s.passos[c][1])), h('dl', null, [['Looking for', CLIENTES[c][1]], ['Budget', euros(CLIENTES[c][3])], ['Stage', FASES[s.fases[c]]]].map(([a, b]) => h('div', null, h('dt', null, a), h('dd', null, b))))));
    },
    contactos: () => tel ? h('div.mx-tabela', null, vivos().map(i => h('button.mx-linha', { 'data-cliente': i }, av(CLIENTES[i][0]), h('div', null, h('b', null, CLIENTES[i][0]), h('small', null, CLIENTES[i][1])), temp(CLIENTES[i][9]))))
      : h('div.mx-tabela.mx-cols.mx-contactos', null, h('div.mx-th', null, ['Name', 'Looking for', 'Source', 'Next step', ''].map(x => h('span', null, x))), vivos().map(i => h('button.mx-tr', { 'data-cliente': i }, h('span', null, av(CLIENTES[i][0]), h('b', null, CLIENTES[i][0])), h('span', null, CLIENTES[i][1]), h('span', null, orig(DE[i]), NOMES[DE[i]]), h('span', null, s.passos[i][2], ' · ', s.passos[i][1]), h('span', null, temp(CLIENTES[i][9]))))),
    campanhas: () => h('div.mx-tabela.mx-cols.mx-camp', null, h('div.mx-th', null, ['Campaign', 'Audience', 'Channel', 'Sent', 'Replies'].map(x => h('span', null, x))),
      [['New in Cascais', 'Buyers in Cascais', 'whatsapp', 42, 11, 'Sent'], ['Free valuation', 'Owners in Oeiras', 'whatsapp', 18, 7, 'Sent'], ['Price drop in Lisbon', 'Looking for a 3-bed in Lisbon', 'whatsapp', 23, 6, 'Sent'], ['Contacts quiet for 6 months', 'No recent chat', 'whatsapp', 31, 9, 'Sent'], ['Happy holidays', 'All clients', 'whatsapp', 0, 0, 'Scheduled, 24 Dec']].map(([a, b, c, n, q, e]) => h('div.mx-tr', null, h('span', null, h('b', null, a)), h('span', null, b), h('span', null, orig(c), NOMES[c]), h('span', null, n ? [h('i.mx-prog', null, h('u', { style: `width:${q / n * 200}%` })), num(n)] : h('em.mx-novo', null, e)), h('span', null, num(n ? q : '–'))))),
    equipa: () => h('div.mx-pessoas', null, [['Carla Silva', 'Cascais and Estoril', 11, 4, '48 s', [3, 4, 4, 6, 7, 9]], ['Nuno Prates', 'Lisbon', 8, 2, '1 min', [5, 4, 6, 5, 6, 6]], ['Rita Sousa', 'Oeiras and Sintra', 9, 3, '52 s', [2, 4, 3, 5, 6, 8]]].map(([n, z, neg, pr, tr, v]) => bloco('', null, h('div.mx-pessoa', null, av(n), h('div', null, h('b', null, n), h('small', null, z)), linhaSvg(v)), h('div.mx-campos', null, campo('Deals', neg), campo('Offers', pr), campo('1st reply', tr))))),
    matches: () => h('div.mx-tabela', null, COMPRADORES.map(([nome, procura, pct, motivos], i) => h('button.mx-linha.mx-match', { 'data-imovel': 0 }, h('span.mx-anel', { style: `--p:${pct * 3.6}deg` }, h('b', null, pct + '%')), h('div', null, h('b', null, nome), h('small', null, procura)), !tel && [ic('match', 16), foto('casa'), h('div', null, h('b', null, '4-bed house, Cascais'), h('small', null, motivos.join(' · ')))], h('em' + (s.enviado ? '.mx-sim' : '.mx-novo'), null, s.enviado ? 'Sent' : 'New')))),
    agenda: () => {
      const ev = [...SEMANA, ...(s.respostas ? [[5, 10, 1, 'v', 'House viewing', 'Helena Duarte']] : []), ...s.visitas].sort((a, b) => a[0] - b[0] || a[1] - b[1]), hh = x => `${String(Math.floor(x)).padStart(2, '0')}:${String(Math.round(x % 1 * 60)).padStart(2, '0')}`;
      const tarefas = h('div.mx-tarefas', null, h('h4', null, 'Tasks', num(TAREFAS.length - s.feitas.length)), TAREFAS.map(([a, b, c], i) => h('button', { role: 'checkbox', 'aria-checked': String(s.feitas.includes(i)), 'data-feita': i }, h('i', null, ic('check', 12)), h('span', null, h('b', null, a), h('small', null, b)), h('small' + (/ago$/.test(c) ? '.mx-tarde' : ''), null, c))));
      if (tel) return [4, 5, 6].map(d => h('div.mx-dia', null, h('h4', null, ['', '', '', '', 'Today', 'Saturday, 19', 'Sunday, 20'][d]), ev.filter(e => e[0] === d).map(e => h('div.mx-ev.mx-e' + e[3], null, h('b', null, hh(e[1])), h('span', null, e[4], h('small', null, e[5])))))).concat(tarefas);
      return h('div.mx-agenda', null, h('div.mx-sem', null, h('div.mx-sh', null, h('span'), DIAS.map((d, i) => h('span' + (i === 4 ? '.mx-agora' : ''), null, d, h('b', null, 14 + i)))),
        h('div.mx-sg', null, h('div.mx-hs', null, Array.from({ length: 12 }, (_, i) => h('small', null, `${String(9 + i).padStart(2, '0')}:00`))), DIAS.map((_, d) => h('div.mx-sd' + (d === 4 ? '.mx-agora' : ''), null, d === 4 && h('u', { style: `top:${(18.53 - 9) / 12 * 100}%` }), ev.filter(e => e[0] === d).map(e => h('div.mx-ev.mx-e' + e[3], { style: `top:${(e[1] - 9) / 12 * 100}%;height:${e[2] / 12 * 100}%` }, h('small', null, hh(e[1])), h('b', null, e[4]), h('small', null, e[5]))))))), tarefas);
    },
    relatorios: () => [
      h('div.mx-resumo', null, ic('spark', 18), h('p', null, h('b', null, 'Summary of the last 30 days'), '19 new leads, 3 more than last month. Idealista brought 8. The first reply takes 48 seconds on average.')),
      h('div.mx-kpis', null, [['New leads', '19', '+3', [9, 12, 11, 14, 16, 19]], ['Response time', '48 s', '−22 s', [90, 82, 70, 64, 52, 48]], ['Viewings', '11', '+2', [6, 7, 6, 9, 9, 11]], ['Offers', '4', '+1', [2, 1, 3, 2, 3, 4]]].map(([a, b, c, v]) => h('div', null, h('small', null, a), h('strong', null, b), h('em.mx-sim', null, c), linhaSvg(v)))),
      h('div.mx-graf', null, bloco('Leads by source', '30 days', [['idealista', 8], ['site', 4], ['instagram', 4], ['telefone', 3]].map(([n, v]) => h('div.mx-barra', null, orig(n), h('span', null, NOMES[n]), h('i', null, h('u', { style: `width:${v / 8 * 100}%` })), num(v)))),
        bloco('First response time', 'per week', h('div.mx-colunas', null, [['16/11', 62], ['23/11', 55], ['30/11', 47], ['07/12', 41], ['14/12', 35]].map(([d, v]) => h('span', null, h('small', null, v + ' s'), h('i', { style: `height:${v / 62 * 100}px` }), h('small', null, d))))))],
    automacoes: () => [
      h('div.mx-saldo', null, [[vezes(), 'runs this month'], [AUTOMACOES.length - s.desligadas.length, 'automations on'], ['48 s', 'first reply'], ['≈ ' + horas(minutos()), 'of work saved']].map(([a, b]) => h('div', null, h('strong', null, a), h('small', null, b)))),
      h('div.mx-autos', null, AUTOMACOES.map(([nome, nota, icone, n, , ult, canal, v], i) => { const on = !s.desligadas.includes(i); return h('section' + (on ? '' : '.mx-off'), null, h('span.mx-aic', null, ic(icone, 16)), h('div', null, h('b', null, nome), h('small', null, nota)), h('button.mx-sw', { role: 'switch', 'data-auto': i, 'aria-checked': String(on), 'aria-label': nome }), h('footer', null, h('b', null, num(n)), h('small', null, on ? ult : 'Paused'), barras(v), h('em', null, canal))); }))],
    mais: () => h('div.mx-tabela', null, MENU.filter(m => !['assistente', 'leads', 'pipeline', 'agenda'].includes(m[0])).map(([v, n, i]) => h('button.mx-linha', { 'data-v': v }, ic(i, 18), h('div', null, h('b', null, n)), ic('chev', 16)))),
  };
  const conta = v => v === 'leads' ? LEADS.length - s.leads.length : v === 'matches' ? (s.enviado ? 0 : 3) : v === 'mensagens' ? CONVERSAS.filter((c, i) => c[3] && !s.lidas.includes(i)).length : 0;
  const ativa = v => s.vista === v || (v === 'imoveis' && s.vista === 'imovel') || (v === 'contactos' && s.vista === 'cliente');
  const item = ([v, n, i]) => h('button', { 'data-v': v, 'aria-pressed': String(ativa(v)) }, ic(i, tel ? 22 : 16), h('span', null, n), conta(v) > 0 && h('i.mx-conta', null, conta(v)));
  const TITULOS = { cliente: 'Contact', assistente: 'Good afternoon, Carla. How can I help?', definicoes: 'Settings', mais: 'More', imovel: 'Properties' };
  const titulo = () => tel && s.vista === 'agenda' ? 'Calendar' : TITULOS[s.vista] || MENU.find(m => m[0] === s.vista)[1];
  const resumo = () => ({ leads: conta('leads') ? `${conta('leads')} to answer` : 'All answered', contactos: '214 buyers · 38 owners', matches: '3 new', imoveis: '28 on your books', automacoes: `${AUTOMACOES.length - s.desligadas.length} on`, mensagens: 'WhatsApp, Instagram and SMS in one inbox', agenda: '14 to 20 December', relatorios: 'compared with last month' })[s.vista];
  const cabecalho = () => {
    if (s.vista === 'imovel' && !tel) return h('div.mx-cab.mx-caminho', null, h('button', { 'data-v': 'imoveis' }, 'Properties'), ic('chev', 13), h('span', null, 'My portfolio'), ic('chev', 13), h('b', null, s.imovel ? IMOVEIS[s.imovel][2] : '4-bed house, Cascais'), h('code', null, `REF. FA-0${142 - s.imovel * 7}`), h('span.mx-exemplo', null, 'Sample data'));
    if (s.vista === 'cliente' && !tel) return h('div.mx-cab.mx-caminho', null, h('button', { 'data-v': 'contactos' }, 'Contacts'), ic('chev', 13), h('b', null, CLIENTES[s.cliente][0]), h('span.mx-exemplo.mx-fimx', null, 'Sample data'));
    if (tel && (s.vista === 'cliente' || (s.aberta && ['leads', 'mensagens'].includes(s.vista)))) return h('div.mx-cab.mx-voltar', null, h('button', { 'data-v': s.vista === 'cliente' ? 'pipeline' : s.vista }, ic('chev', 18), s.vista === 'cliente' ? 'Pipeline' : titulo()));
    const c = h('div.mx-cab', null, h('h3', null, titulo()), resumo() && h('small', null, resumo()));
    if (s.vista === 'pipeline' && !tel) c.append(h('div.mx-seg', null, h('b', null, 'Buyers ', num(vivos().length)), h('span', null, 'Listings ', num(4))), h('div.mx-seg.mx-modo', null, [['', 'Board'], ['1', 'List']].map(([v, n]) => h('button', { 'data-modo': v, 'aria-pressed': String(s.emLista === !!v) }, n))));
    if (!tel) c.append(h('span.mx-exemplo', null, 'Sample data'));
    if (s.vista === 'pipeline' && !tel) c.append(btn('.mx-pri', { 'data-novo': '', disabled: s.fases[13] >= 0 }, ic('plus', 15), 'New deal'));
    return c;
  };
  const filtros = () => { const q = u => vivos().filter(i => !u || s.passos[i][3] === u).length; return h('div.mx-filtros', null, [['', 'All'], ['hoje', 'Due today'], ['atraso', 'Overdue']].map(([u, n], k) => h('button.mx-f' + k, { 'data-filtro': u, 'aria-pressed': String(s.filtro === u) }, n, ' ', num(q(u)))), h('small', null, `${vivos().length} deals · `, h('b', null, soma(vivos())))); };

  function desenhar(aviso) {
    const foco = el.contains(document.activeElement) && document.activeElement.closest('button'), chave = foco && ['v', 'passar', 'q', 'avisar', 'fase', 'lead', 'auto', 'imovel', 'filtro', 'modo', 'com', 'verLead', 'feita', 'cliente', 'enviar', 'novo'].map(a => foco.dataset[a] !== undefined ? `[data-${a.replace('L', '-l')}="${foco.dataset[a]}"]` : '').join('');
    el.className = 'mx ' + (tel ? 'mx-tel' : 'mx-pc') + (curto ? ' mx-curto' : '');
    const corpo = h('div.mx-corpo.mx-v-' + s.vista, null, (VISTAS[s.vista] || (() => lista(s.vista)))()), flutua = aviso && h('div.mx-aviso', { role: 'status' }, ic('check', 15), aviso);
    el.replaceChildren(...(tel ? [estadoTel(), h('div.mx-topo', null, marca(), h('span.mx-exemplo', null, 'Sample data')), cabecalho(), corpo, flutua,
      h('nav.mx-menu', { 'aria-label': 'CRM areas' }, [['assistente', 'Home', 'home'], MENU[1], MENU[3], ['agenda', 'Calendar', 'cal'], ['mais', 'More', 'mais']].map(item)), h('div.mx-casa')]
      : [barraMac(), h('div.mx-app', null, h('nav.mx-menu', { 'aria-label': 'CRM areas' }, marca(), MENU.map(item), h('span.mx-vao'), item(['definicoes', 'Settings', 'cog']), h('div.mx-user', null, av('Carla Silva'), h('div', null, h('b', null, 'Carla Silva'), h('small', null, 'Agent · Cascais')))), h('main', null, cabecalho(), s.vista === 'pipeline' && filtros(), corpo), s.vista !== 'assistente' && h('button.mx-ia', { 'data-v': 'assistente', 'aria-label': 'Ask the assistant' }, ic('robo', 25))), flutua]).filter(Boolean));
    if (chave) ($(chave + ':not([disabled])') || $(`[data-v="${s.vista}"]`))?.focus({ preventScroll: true });
    const fa = $('.mx-fases [aria-pressed=true]'); if (fa) fa.parentNode.scrollLeft = fa.offsetLeft - 60;
    const m = $('.mx-msgs') || $('.mx-fio'); if (m) m.scrollTop = m.scrollHeight;
  }
  const avisar = t => { desenhar(t); clearTimeout(tAviso); tAviso = setTimeout(() => $('.mx-aviso')?.remove(), 3200); };
  function mover(i, x) { if (s.fases[i] === x) return; s.fases[i] = x; s.fase = x; s.passos[i] = [...PASSO[x]]; if (x === 2) { const hv = 11 + s.visitas.length % 4; s.visitas = [...s.visitas.filter(v => v[5] !== CLIENTES[i][0]), [6, hv === 15 ? 17 : hv, 1, 'v', 'Viewing', CLIENTES[i][0]]]; s.passos[i][1] = `Sun ${hv > 12 ? hv - 12 + 'pm' : hv === 12 ? '12pm' : hv + 'am'}`; } const t = FEITO[x](CLIENTES[i][0].split(' ')[0]); avisar(t); emitir('mover', t, x); }

  el.addEventListener('click', e => {
    if (arrastou) { arrastou = false; return; }
    const b = e.target.closest('button') || e.target.closest('.mx-k')?.querySelector('.mx-nome'); if (!b || b.disabled) return; const d = b.dataset;
    if (d.v) { s.vista = d.v; s.aberta = false; desenhar(); }
    else if (d.cliente) { s.cliente = +d.cliente; s.vista = 'cliente'; desenhar(); }
    else if (d.filtro !== undefined) { s.filtro = d.filtro; desenhar(); } else if (d.modo !== undefined) { s.emLista = !!d.modo; desenhar(); }
    else if (d.verLead) { s.lead = +d.verLead; s.aberta = true; desenhar(); }
    else if (d.com) { s.com = +d.com; s.vista = 'mensagens'; s.aberta = true; if (!s.lidas.includes(s.com)) s.lidas.push(s.com); desenhar(); }
    else if (d.enviar) { const i = +d.enviar; s.ditas[i] = ['>' + CONVERSAS[i][5]]; s.escreve = -1; desenhar(); depois(700, () => { s.escreve = i; desenhar(); }); depois(2200, () => { s.escreve = -1; s.ditas[i].push(CONVERSAS[i][6]); desenhar(); }); emitir('responder', ''); }
    else if (d.feita) { const i = +d.feita; s.feitas = s.feitas.includes(i) ? s.feitas.filter(x => x !== i) : [...s.feitas, i]; desenhar(); }
    else if (d.novo !== undefined) { s.filtro = ''; s.fases[13] = 0; avisar('Luís Amaral created. First call set for today.'); } else if (d.imovel) { s.imovel = +d.imovel; s.vista = 'imovel'; desenhar(); } else if (d.fase) { s.fase = +d.fase; desenhar(); } else if (d.passar) mover(+d.passar, (s.fases[+d.passar] + 1) % 4);
    else if (d.avisar !== undefined && !s.enviados.includes(s.imovel)) {
      s.enviados.push(s.imovel); const t = `${IMOVEIS[s.imovel][4]} buyers notified, each with the right reason.`; avisar(t); emitir('avisar', t);
      if (!s.imovel) [1100, 2100, 3000].forEach((ms, i) => depois(ms, () => { s.respostas = i + 1; desenhar(); }));
    } else if (d.lead) { s.leads.push(+d.lead); s.fases[10 + +d.lead] = 1; const t = `Reply sent. ${LEADS[+d.lead][0]} is now in the pipeline, with a call tomorrow.`; avisar(t); emitir('responder', t); }
    else if (d.auto) { s.desligadas = s.desligadas.includes(+d.auto) ? s.desligadas.filter(x => x !== +d.auto) : [...s.desligadas, +d.auto]; desenhar(); }
    else if (d.q && s.aEscrever === false) { s.aEscrever = +d.q; desenhar(); depois(700, () => { s.conversa = [...s.conversa, s.aEscrever].slice(-3); s.aEscrever = false; desenhar(); emitir('perguntar', ''); }); }
  });

  // Ao mudar de área lança "crm:vista" com o nome dela, para a página a explicar (corre depois do clique de cima)
  let contada = 'pipeline'; el.addEventListener('click', () => { if (s.vista !== contada) el.dispatchEvent(new CustomEvent('crm:vista', { bubbles: true, detail: contada = s.vista })); });

  // Arrastar: com rato pega-se no cartão todo; com o dedo só na pega, para o scroll da página continuar livre.
  el.addEventListener('pointerdown', e => {
    const c = e.target.closest('.mx-k'); if (arrasto || !c || e.button || e.target.closest('.mx-passar') || (e.pointerType !== 'mouse' && !e.target.closest('.mx-pega'))) return;
    arrastou = false; if (e.pointerType === 'mouse') e.preventDefault(); const r = c.getBoundingClientRect(); arrasto = { c, i: +c.dataset.k, id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: c.offsetWidth, k: r.width / c.offsetWidth };
    addEventListener('pointermove', mexer); addEventListener('pointerup', largar); addEventListener('pointercancel', largar);
  });
  const alvo = e => { const a = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-f]'); return a && el.contains(a) ? a : null; }, marcar = a => el.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('mx-sobre', x === a));
  function mexer(e) {
    if (e.pointerId !== arrasto.id) return;
    if (!arrasto.sombra) { if (Math.hypot(e.clientX - arrasto.x0, e.clientY - arrasto.y0) < 4) return; const g = arrasto.sombra = arrasto.c.cloneNode(true); g.classList.add('mx', 'mx-sombra'); g.style.width = arrasto.w + 'px'; document.body.append(g); arrasto.c.classList.add('mx-fora'); }
    arrasto.sombra.style.transform = `translate(${e.clientX - arrasto.dx}px,${e.clientY - arrasto.dy}px) scale(${arrasto.k}) rotate(2deg)`; marcar(alvo(e));
  }
  function largar(e) {
    if (e.pointerId !== arrasto.id) return; removeEventListener('pointermove', mexer); removeEventListener('pointerup', largar); removeEventListener('pointercancel', largar);
    const { i, c, sombra } = arrasto; arrastou = !!sombra; setTimeout(() => { arrastou = false; }); const a = e.type === 'pointerup' && alvo(e); arrasto = null; sombra?.remove(); c.classList.remove('mx-fora'); marcar(null); if (sombra && a) mover(i, +a.dataset.f);
  }
  const repor = () => { relogios.forEach(clearTimeout); relogios = []; s = novo(); desenhar(); };
  repor(); return { el, repor, get vista() { return s.vista; }, ver: v => { s.vista = v; desenhar(); } };
};

// barra de estado do telemóvel e barra de menus do portátil: fazem parte da imagem dos aparelhos
const svg = (vb, w, a, ...ps) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', vb); s.setAttribute('width', w); s.setAttribute('height', a); s.setAttribute('aria-hidden', 'true'); for (const [d, at] of ps) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); for (const [k, v] of Object.entries(at || { fill: 'currentColor' })) p.setAttribute(k, v); s.append(p); } return s; };
const rede = e => svg('0 0 18 12', 18 * e, 12 * e, ['M1 8h1a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM6 5.6h1a1 1 0 0 1 1 1V11a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6.600a1 1 0 0 1 1-1zM11 3h1a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM16 0h1a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1V1a1 1 0 0 1 1-1z']);
const wifi = e => svg('0 0 17 12', 17 * e, 12 * e, ['M8.500 2.400c2.300 0 4.400.9 6 2.400.1.1.3.1.4 0l1.100-1.200a.3.3 0 0 0 0-.5A11 11 0 0 0 1 3.100a.3.300 0 0 0 0 .5l1.100 1.200c.1.1.3.1.4 0a8.700 8.700 0 0 1 6-2.400zm0 3.900c1.300 0 2.400.5 3.300 1.300.1.1.3.1.4 0l1.200-1.200a.3.300 0 0 0 0-.5 7 7 0 0 0-9.800 0 .3.300 0 0 0 0 .5l1.200 1.200c.1.1.3.1.4 0 .9-.8 2-1.300 3.300-1.300zm2.300 2.600a.3.300 0 0 0 0-.5 3.600 3.600 0 0 0-4.600 0 .3.300 0 0 0 0 .5l2.100 2.100c.1.100.300.100.400 0z']);
const bateria = e => svg('0 0 27 13', 27 * e, 13 * e, ['M4 .5h15.500A3.500 3.500 0 0 1 23 4v5a3.500 3.500 0 0 1-3.500 3.500H4A3.500 3.500 0 0 1 .5 9V4A3.500 3.500 0 0 1 4 .5z', { fill: 'none', stroke: 'currentColor', opacity: .4 }], ['M24.500 4.500c.9.300 1.500 1.100 1.500 2s-.6 1.700-1.500 2z', { fill: 'currentColor', opacity: .45 }], ['M4 2h13.500a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z']);
const estadoTel = (hora = '18:32') => h('div.mx-estado-tel', { 'aria-hidden': 'true' }, h('b', null, hora), h('u', null, h('i')), h('span', null, rede(1), wifi(1), bateria(1)));
const barraMac = () => h('div.mx-mac', { 'aria-hidden': 'true' }, h('b', null, 'FORMA CRM'), ['File', 'Edit', 'View', 'Window', 'Help'].map(t => h('span', null, t)), h('u', null, h('i')), h('span.mx-mac-d', null, bateria(.86), wifi(.92), h('span', null, 'Fri 18 Dec  18:32')));
window.MaxCRM.estadoTel = estadoTel;
})();
