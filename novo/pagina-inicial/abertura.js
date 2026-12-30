// A fotografia de abertura: villa ao pôr do sol. Começa na hora azul e a luz do sol entra pelo horizonte (ver 1-macbook/fonte/aberturas.py).
(() => {
const D = new URL('../1-macbook/img/aberturas/2-', document.currentScript.src).href, raiz = document.documentElement, foco = .4;
window.ABERTURA = { foco, deriva: 1, dura: 3.6, foto: D + 'foto.webp', fotoTel: D + 'foto-tel.webp', antes: D + 'antes.webp', antesTel: D + 'antes-t.webp', mapa: D + 'mapa.webp', ficha: D + 'ficha.webp' };
// a imagem parada fica exatamente onde a cena a vai desenhar, para entrar sem saltos
// a barra do browser a aparecer também conta como mudança de tamanho: nesse caso as medidas são as mesmas e não se mexe em nada
const regua = raiz.appendChild(document.createElement('div')); regua.style.cssText = 'position:fixed;top:0;height:100lvh;visibility:hidden;pointer-events:none'; let medida = '';
const por = () => { const w = innerWidth, h = Math.max(innerHeight, regua.offsetHeight); if (medida === (medida = w + 'x' + h)) return; const W = Math.max(h, w / 1.5403) * 1.004 * 1.5403, x = w < 860 ? w / 2 + (.5 - foco) * W * Math.min(1, Math.max(0, (W - w) / w)) : w / 2; raiz.style.setProperty('--ab', `${W}px auto`); raiz.style.setProperty('--ab-p', `${x - W / 2}px ${(h - W / 1.5) / 2}px`); };
por(); addEventListener('resize', por);

// Ecrã de carregamento: fica até a casa estar pronta, para nada acender sem ninguém ver. A casa desenha-se com o que já chegou.
if (!raiz.classList.contains('vai')) return;
raiz.classList.add('espera'); const FICHEIROS = 34; let feito = 0, c = 0;
const mostra = c => { raiz.style.setProperty('--c', c.toFixed(3)); const n = document.querySelector('#carrega b span'); if (n) n.textContent = Math.round(c * 100); };
const andar = () => { if (feito > 1) return; const n = performance.getEntriesByType('resource').length; c += ((feito ? 1 : Math.min(.9, n / FICHEIROS)) - c) * .12; mostra(c); requestAnimationFrame(andar); }; andar();
const pronto = new Promise(ok => { document.addEventListener('cena-pronta', ok, { once: true }); addEventListener('load', () => { if (!raiz.classList.contains('anima')) ok(); }, { once: true }); setTimeout(ok, 12000); });
const visivel = () => new Promise(ok => { const v = () => { if (!document.hidden) { document.removeEventListener('visibilitychange', v); ok(); } }; document.addEventListener('visibilitychange', v); v(); });
const dormir = ms => new Promise(ok => setTimeout(ok, ms));
ABERTURA.entra = pronto.then(async () => { await visivel(); feito = 1; await dormir(620); feito = 2; mostra(1); raiz.classList.replace('espera', 'chegou'); await dormir(450); setTimeout(() => { document.querySelector('#carrega')?.remove(); raiz.classList.remove('chegou'); }, 700); });
const trava = e => { if (raiz.classList.contains('espera')) e.preventDefault(); }; document.addEventListener('touchmove', trava, { passive: false });
ABERTURA.entra.then(() => document.removeEventListener('touchmove', trava));   // só durante o carregamento
})();
