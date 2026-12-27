// Refaz as imagens do ecrã a partir do CRM verdadeiro (crm/max.js).
// Precisa do site servido na porta 4174 (ou SITE=http://...), do cwebp e do Playwright em cache.
// Uso, na raiz do projeto:  node novo/1-macbook/fonte/texturas.cjs
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync: corre } = require('child_process');
const casa = os.homedir(), ls = d => { try { return fs.readdirSync(d); } catch { return []; } };
const pw = [path.join(casa, '.npm/_npx')].flatMap(d => ls(d).map(x => path.join(d, x, 'node_modules/playwright-core'))).find(fs.existsSync) || 'playwright-core';
const { chromium } = require(pw);
const cache = path.join(casa, 'Library/Caches/ms-playwright');
const exe = ls(cache).filter(x => /^chromium-\d+$/.test(x)).sort().reverse().flatMap(v => ls(path.join(cache, v)).flatMap(a => ls(path.join(cache, v, a)).filter(x => x.endsWith('.app')).flatMap(app => { const d = path.join(cache, v, a, app, 'Contents/MacOS'); return ls(d).map(f => path.join(d, f)); })))[0];
const SITE = process.env.SITE || 'http://localhost:4174', EN = process.env.IDIOMA === 'en', IMG = path.join(__dirname, EN ? '../img/en' : '../img');   // IDIOMA=en faz os ecrãs em inglês
// tem de coincidir com DESENHOS em macbook.js: o CRM em HTML é desenhado com estas medidas e só depois escalado
const DESENHOS = { largo: [1240, 805], estreito: [1000, 649], alto: [360, 783], baixo: [330, 640] };

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'crm-'));
  const b = await chromium.launch(exe ? { executablePath: exe } : {});
  const abrir = async ([w, h], dpr) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, locale: 'pt-PT' })).newPage();
    await p.clock.install(); await p.goto(SITE + '/novo/1-macbook/fonte/ecra' + (EN ? '.en' : '') + '.html'); return p;
  };
  const pronta = p => p.evaluate(() => document.fonts.ready.then(() => Promise.all([...document.images].map(i => i.decode()))));
  const crm = (p, h, modo, curto) => p.evaluate(([h, modo, curto]) => { const e = document.querySelector('#e'); e.style.setProperty('--mx-h', h + 'px'); window.crm = MaxCRM(e, { modo, curto }); }, [h, modo, curto]);
  const guarda = async (p, nome, q, copia) => { const f = path.join(tmp, nome + '.png'); await p.screenshot({ path: f, animations: 'disabled' }); corre('cwebp', ['-quiet', '-q', String(q), '-sharp_yuv', f, '-o', path.join(IMG, nome + '.webp')]); if (copia) fs.copyFileSync(f, path.join(tmp, copia)); };

  async function parada(nome) {
    const [w, h] = DESENHOS[nome], tel = w < 500, p = await abrir([w, h], tel ? 3 : 2);
    await crm(p, h, tel ? 'telemovel' : 'computador', nome === 'estreito'); await pronta(p); await guarda(p, 'ecra-' + nome, 86); await p.close();
  }
  // Conversa com a cliente (3 passos) e ecrã bloqueado do consultor (sem e com aviso)
  async function telemovel(id, n, nome, copia) {
    const p = await abrir(DESENHOS.alto, 3);
    await p.evaluate(([id, n]) => { const e = document.querySelector('#' + id); e.hidden = false; e.dataset.n = n; }, [id, n]); await pronta(p); await guarda(p, nome, 86, copia); await p.close();
  }
  // Ficha do imóvel, antes e depois de avisar os compradores, e o sítio exato da fotografia (0 a 1, a contar do topo)
  async function ficha() {
    const [w, h] = DESENHOS.largo, p = await abrir([w, h], 2);
    await crm(p, h, 'computador'); await p.evaluate(() => window.crm.ver('imovel')); await pronta(p); await p.clock.runFor(1000);
    const r = await p.locator('.mx-galeria>img').first().boundingBox();
    fs.writeFileSync(path.join(IMG, 'foto.json'), JSON.stringify([r.x / w, r.y / h, (r.x + r.width) / w, (r.y + r.height) / h].map(v => +v.toFixed(5))));
    await guarda(p, 'ecra-ficha', 86, 'crm-pc.png');
    await p.click('[data-avisar]'); await p.clock.runFor(9000); await guarda(p, 'ecra-avisado', 86); await p.close();
  }
  await Promise.all([...Object.keys(DESENHOS).map(parada), ficha(), ...[1, 2, 3].map(n => telemovel('conversa', n, 'tel-conversa' + n)), telemovel('nota', 1, 'tel-bloqueado'), telemovel('nota', 2, 'tel-aviso', 'notificacao.png')]);
  await b.close();
  if (process.env.GUARDA) for (const f of ['crm-pc.png', 'notificacao.png']) fs.copyFileSync(path.join(tmp, f), path.join(process.env.GUARDA, f));
  fs.rmSync(tmp, { recursive: true }); console.log('Texturas prontas em', IMG);
})().catch(e => { console.error(e); process.exit(1); });
