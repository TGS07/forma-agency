// No iPhone, com o dedo no ecrã, o Safari só diz à página onde vai o scroll umas 10 vezes por segundo (sem o dedo, 60).
// O que anda com o scroll via-se aos saltos. A posição do dedo, essa, chega 60 vezes por segundo: calcula-se o scroll por ela.
// Se o dedo pousa com a página ainda a deslizar, o Safari nem avisa que há dedo: aí caminha-se de uma posição para a outra, sem saltos.
// Ao largar, continua-se a travagem do iPhone até o Safari voltar a dar a posição a tempo. Fora do iPhone nada muda: y() é o scrollY.
(() => {
const ativo = matchMedia('(pointer: coarse)').matches && CSS.supports('-webkit-touch-callout', 'none'), ouvintes = [];
const D = window.DEDO = { ativo, vivo: false, y: () => D.vivo ? sai : scrollY, ouvir: f => ouvintes.push(f) };
if (!ativo) return;
const ATRASO = 120, ALISA = 20;                                     // ms que uma posição do Safari pode trazer de atraso; ms a que se lê o dedo, entre dois avisos, para o passo ser certo
let sai = 0, visto = 0, antes = 0, mudou = 0, erro = 0;             // sai: a posição que se entrega; visto: a última que o Safari deu
let dedo = false, rasto = [], soma = null, solta = null, ponte = null;   // soma: dedo + scroll, igual durante todo o gesto; solta: a travagem; ponte: caminho entre duas posições espaçadas
const prende = (v, a, b) => Math.min(b, Math.max(a, v));
const parar = () => { dedo = false; soma = solta = ponte = null; };
const onde = t => { t -= ALISA; let i = rasto.length - 1; while (i > 0 && rasto[i][0] > t) i--; const a = rasto[i], b = rasto[i + 1]; return b && t > a[0] ? a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]) : a[1]; };
const alvo = t => soma !== null ? soma - onde(t) : solta ? solta.y + solta.v * 500 * (1 - Math.exp(-(t - solta.t) / 500)) : ponte ? ponte.de + (visto - ponte.de) * Math.min(1, (t - ponte.t) / ponte.dura) : visto;
const livre = () => soma === null && !solta && !ponte;              // o Safari dá a posição a tempo: segue-se tal e qual
const calcular = t => {
  const S = scrollY;
  if (S !== visto) {
    const vao = t - mudou, perto = vao < 40, de = alvo(t); if (solta && (S - visto) * solta.v < 0) solta = null;   // travou ou voltou para trás
    visto = S; mudou = t;
    if (dedo && rasto.length > 1) { ponte = null;                                  // a posição é de um instante recente: a soma tem de caber entre o que o dedo fez desde aí
      const u = rasto.at(-1)[1], q = rasto.filter(r => t - r[0] < ATRASO).map(r => S + r[1]); q.push(S + u, S + u + 2.5 * (u - rasto.at(-2)[1]));   // ou pode vir um pouco adiantada ao último aviso do dedo
      soma = soma === null ? S + onde(t) : prende(soma, Math.min(...q), Math.max(...q));
    } else if (solta) {
      if (perto && t - solta.t > 40) solta = null;                   // o Safari já acompanha outra vez
      else { const a = alvo(t), b = alvo(t - ATRASO); solta.y += S > Math.max(a, b) ? S - Math.max(a, b) : S < Math.min(a, b) ? S - Math.min(a, b) : 0; }
    } else ponte = perto || vao > 300 ? null : { de, t, dura: prende(vao, 60, 125) };
  }
  if (solta && t - solta.t > 600) solta = null;
  if (ponte && t - ponte.t > 200) ponte = null;
};
const quadro = () => {
  const t = performance.now(), dt = Math.min(64, t - antes); antes = t;
  const a0 = alvo(t), l0 = livre(); calcular(t); const a = alvo(t);
  if (!l0 || !livre()) erro += a0 - a; if (Math.abs(erro) > 600) erro = 0;                // uma correção nunca se vê como salto: desfaz-se em poucas imagens
  erro *= Math.exp(-dt / 70); const novo = Math.max(0, a + erro), anda = Math.abs(novo - sai) > .05; sai = novo;
  const acaba = !dedo && !solta && !ponte && Math.abs(erro) < .3; if (acaba) { D.vivo = false; erro = 0; }
  if (anda || acaba) for (const f of ouvintes) f(t);
  if (!acaba) requestAnimationFrame(quadro);
};
const ligar = de => { if (D.vivo) return; D.vivo = true; sai = visto = de; erro = 0; antes = performance.now(); requestAnimationFrame(quadro); };
// mudar de fonte (dedo, travagem, Safari) sem saltar: a diferença passa para o erro
const mudar = f => { const t = performance.now(), a = alvo(t); f(t); if (D.vivo) erro += a - alvo(t); };
const O = { passive: true };
let semZoom = true; window.visualViewport?.addEventListener('resize', () => { semZoom = visualViewport.scale < 1.01; });   // com a página ampliada, o dedo e o scroll já não andam a par
addEventListener('scroll', () => { if (D.vivo) return; const t = performance.now(), vao = t - mudou; if (vao > 45 && vao < 300) ligar(visto); else { visto = scrollY; mudou = t; } }, O);
addEventListener('touchstart', e => mudar(t => { parar(); if (e.touches.length === 1 && semZoom) { dedo = true; rasto = [[t, e.touches[0].clientY]]; } }), O);
addEventListener('touchmove', e => { if (!dedo) return; if (e.touches.length > 1) return mudar(parar); const agora = performance.now(), t = Math.max(rasto.at(-1)[0] + .1, agora - e.timeStamp < 60 ? Math.min(agora, e.timeStamp) : agora); rasto.push([t, e.touches[0].clientY]); if (rasto.length > 24) rasto.shift(); ligar(scrollY); }, O);
const largou = e => { if (!dedo) return; mudar(t => {
  const y = soma !== null ? alvo(t) : null, u = rasto.at(-1), p = rasto.find(r => u[0] - r[0] < 60) || u, v = t - u[0] < 60 && u[0] > p[0] ? (p[1] - u[1]) / (u[0] - p[0]) : 0;
  parar(); if (y !== null && Math.abs(v) > .05 && e.type === 'touchend') solta = { t, y, v };
}); };
addEventListener('touchend', largou, O); addEventListener('touchcancel', largou, O);
})();
