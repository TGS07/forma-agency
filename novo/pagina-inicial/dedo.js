// No iPhone, com o dedo no ecrã, o Safari só diz à página onde vai o scroll umas 10 vezes por segundo (sem o dedo, 60).
// O que anda com o scroll via-se aos saltos. A posição do dedo, essa, chega 60 vezes por segundo: calcula-se o scroll por ela.
// Se o dedo pousa com a página ainda a deslizar, o Safari nem avisa que há dedo: aí mostra-se o scroll com o atraso que for preciso para andar sempre ao mesmo passo.
// Ao largar, continua-se a travagem do iPhone até o Safari voltar a dar a posição a tempo. Fora do iPhone nada muda: y() é o scrollY.
(() => {
const ativo = matchMedia('(pointer: coarse)').matches && CSS.supports('-webkit-touch-callout', 'none'), ouvintes = [];
const D = window.DEDO = { ativo, vivo: false, y: () => D.vivo ? sai : scrollY, ouvir: f => ouvintes.push(f) };
if (!ativo) return;
const VELHA = 120, LEITURA = 16, ADIANTE = 34;                      // ms que uma posição do Safari pode trazer de atraso; ms a que se lê o dedo; ms que se pode adivinhar para lá do último aviso
let sai = 0, visto = 0, antes = 0, mudou = 0, erro = 0, ultimo = 0;             // sai: a posição que se entrega; visto: a última que o Safari deu
let dedo = false, rasto = [], soma = null, solta = null;            // soma: dedo + scroll, igual durante todo o gesto; solta: a travagem
let fila = [], vaos = [], atraso = 0;                               // últimas posições do Safari, os intervalos sem posição nova e o atraso a que se mostram
const prende = (v, a, b) => Math.min(b, Math.max(a, v));
const entre = (q, t) => { let i = q.length - 1; while (i > 0 && q[i][0] > t) i--; const a = q[i], b = q[i + 1]; return b && t > a[0] ? a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]) : a[1]; };
const passo = (q, ms) => { const u = q.at(-1), p = q.find(r => u[0] - r[0] < ms) || u; return u[0] - p[0] > 12 ? prende((u[1] - p[1]) / (u[0] - p[0]), -9, 9) : 0; };   // velocidade recente, em px por ms
const onde = t => { t -= LEITURA; const u = rasto.at(-1); return t > u[0] ? u[1] + (rasto.length > 4 ? passo(rasto, 70) * Math.min(ADIANTE, t - u[0]) : 0) : entre(rasto, t); };
const parar = () => { dedo = false; soma = solta = null; atraso = 0; vaos = []; };
const alvo = t => soma !== null ? soma - onde(t) : solta ? solta.y + solta.v * 500 * (1 - Math.exp(-(t - solta.t) / 500)) : fila.length ? media(t - atraso) : visto;
const media = t => { const w = Math.min(atraso, 48) / 3; return w ? (entre(fila, t) + entre(fila, t - w) + entre(fila, t - 2 * w) + entre(fila, t - 3 * w)) / 4 : entre(fila, t); };   // com atraso, a média tira o que resta de irregular
const calcular = (t, dt) => {
  const S = scrollY, vao = t - mudou, falhou = vao - dt;            // falhou: tempo em que a página desenhou e o Safari não deu posição nova
  if (S !== visto) {
    if (solta && (S - visto) * solta.v < 0) solta = null;            // travou ou voltou para trás
    if (vao > 300) fila = [[t - 17, visto]];                         // vinha parado
    if (falhou > 8 && vao < 300 && !dedo && !solta) vaos.push([t, vao]);
    visto = S; mudou = t; fila.push([t, S]); if (fila.length > 24) fila.shift();
    if (dedo && rasto.length > 1) {                                  // a posição é de um instante recente: a soma tem de caber entre o que o dedo fez desde aí
      const u = rasto.at(-1)[1], q = rasto.filter(r => t - r[0] < VELHA).map(r => S + r[1]); q.push(S + u, S + u + 2.5 * (u - rasto.at(-2)[1]), S + onde(t));   // ou pode vir um pouco adiantada ao último aviso do dedo
      soma = soma === null ? S + onde(t) : prende(soma, Math.min(...q), Math.max(...q));
    } else if (solta) {
      if (falhou < 8 && t - solta.t > 40 && ++solta.certas > 2) solta = null;                // o Safari já acompanha outra vez
      else { const a = alvo(t), b = alvo(t - VELHA); solta.y += S > Math.max(a, b) ? S - Math.max(a, b) : S < Math.min(a, b) ? S - Math.min(a, b) : 0; }
    }
  }
  if (solta && t - solta.t > 600) solta = null;
  // o atraso cresce enquanto as posições chegam espaçadas, e desaparece devagar quando voltam a chegar a tempo
  vaos = vaos.filter(x => t - x[0] < 300); const quer = Math.min(130, Math.max(0, ...vaos.map(x => x[1] + 8))); atraso = quer > atraso ? Math.min(quer, atraso + dt * .3) : Math.max(quer, atraso - dt * .2);
};
const quadro = () => {
  const t = performance.now(), dt = Math.min(64, t - antes), t0 = t - dt; antes = t;
  const modo = soma !== null ? 1 : solta ? 2 : 0, s0 = soma, y0 = solta?.y, a0 = alvo(t); calcular(t, dt); const a = alvo(t), novoModo = soma !== null ? 1 : solta ? 2 : 0;
  const salto = modo !== novoModo || novoModo && (soma !== s0 || solta?.y !== y0) ? a0 - a : 0; erro += salto; if (Math.abs(erro) > 600) erro = 0;
  // uma correção nunca se vê como salto: desfaz-se em poucas imagens, e nunca tão depressa que a página pareça voltar para trás
  let tira = erro * (1 - Math.exp(-dt / (soma !== null ? 90 : 220))); const anda1 = a + salto - ultimo; if (tira * anda1 > 0) tira = Math.sign(tira) * Math.min(Math.abs(tira), Math.abs(anda1) * .3); erro -= tira; ultimo = a; const novo = Math.max(0, a + erro), anda = Math.abs(novo - sai) > .05; sai = novo;
  const acaba = !dedo && !solta && atraso === 0 && t - mudou > 60 && Math.abs(erro) < .3; if (acaba) { D.vivo = false; erro = 0; fila = []; }
  if (anda || acaba) for (const f of ouvintes) f(t);
  if (!acaba) requestAnimationFrame(quadro);
};
const ligar = de => { if (D.vivo) return; D.vivo = true; sai = visto = ultimo = de; erro = atraso = 0; vaos = []; antes = performance.now(); fila = [[antes - 17, de]]; requestAnimationFrame(quadro); };
// mudar de fonte (dedo, travagem, Safari) sem saltar: a diferença passa para o erro
const mudar = f => { const t = performance.now(), a = alvo(t); f(t); if (D.vivo) { const b = alvo(t); erro += a - b; ultimo += b - a; } };
const O = { passive: true };
let semZoom = true; window.visualViewport?.addEventListener('resize', () => { semZoom = visualViewport.scale < 1.01; });   // com a página ampliada, o dedo e o scroll já não andam a par
addEventListener('scroll', () => { if (D.vivo) return; const t = performance.now(), vao = t - mudou; if (vao > 45 && vao < 300) { ligar(visto); vaos.push([t, vao]); } else { visto = scrollY; mudou = t; } }, O);
addEventListener('touchstart', e => mudar(t => { parar(); if (e.touches.length === 1 && semZoom) { dedo = true; rasto = [[t, e.touches[0].clientY]]; } }), O);
addEventListener('touchmove', e => { if (!dedo) return; if (e.touches.length > 1) return mudar(parar); const agora = performance.now(), t = Math.max(rasto.at(-1)[0] + .1, agora - e.timeStamp < 300 ? Math.min(agora, e.timeStamp) : agora); rasto.push([t, e.touches[0].clientY]); if (rasto.length > 24) rasto.shift(); ligar(scrollY); }, O);
const largou = e => { if (!dedo) return; mudar(t => {
  const y = soma !== null ? alvo(t) : null, v = t - rasto.at(-1)[0] < 60 ? -passo(rasto, 60) : 0;
  parar(); if (y !== null && Math.abs(v) > .05 && e.type === 'touchend') solta = { t, y, v, certas: 0 };
}); };
addEventListener('touchend', largou, O); addEventListener('touchcancel', largou, O);
})();
