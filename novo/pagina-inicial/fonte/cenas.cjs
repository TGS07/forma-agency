// Aberturas das páginas de pesquisa (crm-imobiliario, crm-consultores-imobiliarios, automacoes-imobiliarias).
// Filma a cena 3D da página inicial (1-macbook/lib/cena.js) e guarda, em img/cenas: o vídeo, a primeira imagem (-a) e a última (-z), deitado e ao alto (-tel).
// Precisa do site servido (SITE=http://127.0.0.1:4187), do ffmpeg, do cwebp e do Playwright em cache.
// node cenas.cjs [cena,cena]            faz tudo      FORMA=deitado (ou tel)   só essa forma      PROVA=0,2,6 node cenas.cjs crm   só fotografa esses segundos para a pasta temporária
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync: corre } = require('child_process');
const SITE = process.env.SITE || 'http://127.0.0.1:4187', SAI = path.join(__dirname, '../img/cenas'), TMP = process.env.TMP_CENAS || fs.mkdtempSync(path.join(os.tmpdir(), 'cenas-')), FPS = 30;
const npx = path.join(os.homedir(), '.npm/_npx'), { chromium } = require(fs.readdirSync(npx).map(x => path.join(npx, x, 'node_modules/playwright-core')).find(fs.existsSync));
const prova = process.env.PROVA?.split(',').map(Number), pede = process.argv[2]?.split(',');
const FORMAS = { deitado: { w: 1600, h: 1000, video: 1.2, foto: 1.8, crf: 26 }, tel: { w: 450, h: 860, video: 2, foto: 2.4, crf: 25 } };

// corre dentro do browser: s = estado da cena ao segundo t
const CENAS = {
  crm: { dura: 5.6 }, visita: { dura: 5.6 }, noite: { dura: 6 },
};
const NAVEGADOR = async ({ nome, forma, w, h }) => {
  const B = '/novo/1-macbook/', I = B + 'img/', A = I + 'aberturas/', tel = forma === 'tel';
  const { criar } = await import(B + 'lib/cena.js');
  const tela = document.querySelector('canvas'), noite = nome === 'noite', visita = nome === 'visita';
  const abertura = noite ? { antes: A + '1-antes.webp', mapa: A + '1-mapa.webp', ficha: true } : visita ? { antes: A + '3-antes.webp', mapa: A + '3-mapa.webp', ficha: true } : undefined;
  const cena = await criar(tela, { base: B, final: I + 'ecra-largo.webp', ficha: I + 'ecra-ficha.webp', avisado: I + 'ecra-avisado.webp', foto: noite ? A + '1-foto.webp' : visita ? A + '3-antes.webp' : I + 'casa.webp', abertura, dprMax: 4,
    conversa: [1, 2, 3].map(n => visita ? `/tarde${n}.png` : `${I}tel-conversa${n}.webp`), aviso: [I + 'tel-bloqueado.webp', I + 'tel-aviso.webp'] });
  cena.medir(w, h);
  const AR = 1.5403, TELAR = 1.4552 / .669, li = (a, b, k) => a + (b - a) * k, k = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  const sai = x => 1 - Math.pow(1 - x, 4), meio = x => x * x * x * (x * (x * 6 - 15) + 10);
  const mao = o => ({ ver: 0, w: 100, x: 0, y: 0, yaw: 0, pitch: 0, roll: 0, p: 0, l: 1, est: 1, vivo: 0, ...o });
  const cobre = Math.max(h, w / AR) * 1.004;
  window.cena = t => {
    const s = { hs: cobre, cx: w / 2, cy: h / 2, az: 0, el: 18, tx: 0, ty: 0, tz: 0, foto: 0, avisado: 0, claro: 0, recorte: 0, fundo: 0, acende: 1, rx: 0, ry: 0, A: mao(), B: mao() };
    if (nome === 'crm') {
      const c = sai(k(t, 0, 5.4));
      Object.assign(s, { recorte: 1, foto: meio(k(t, .7, 2.1)), avisado: k(t, 3.3, 3.6) }, tel
        ? { hs: li(310, 252, c), cx: li(250, 236, c), cy: li(520, 520, c), az: li(-6, -20, c), el: li(13, 22, c), ty: -.35, tz: .3 }
        : { hs: li(720, 545, c), cx: li(1240, 1205, c), cy: li(510, 520, c), az: li(-10, -27, c), el: li(9, 17, c), ty: -.32, tz: .3 });
    } else {
      const e = sai(k(t, noite ? -.6 : .1, noite ? 2.2 : 2)), W = tel ? 204 : 316, fim = tel ? 528 : 540;
      const z = 1.06 - .06 * sai(k(t, 0, 5.4)); s.hs = cobre * z * (tel ? 1 : noite ? 1.1 : 1.05);
      if (!tel) s.cx = w / 2 + w * (noite ? .045 : .02);       // a casa e o farol ficam entre o texto e o telemóvel
      if (tel) s.cx = w / 2 + (.5 - (noite ? .56 : .66)) * cobre * AR;
      Object.assign(s.A, { ver: 1, w: W, x: tel ? w * .5 : w * .838, y: li(h + W * TELAR * .62, fim, e), yaw: li(-44, tel ? -13 : -19, e), pitch: li(14, 4, e), roll: li(-9, -3, e), p: k(t, noite ? 1.3 : 2, noite ? 1.5 : 2.2) + k(t, 3.7, 3.9) });
      if (noite) { s.acende = meio(k(t, 1.2, 4.6)); }
    }
    cena.desenhar(s, t + 3); return tela.toDataURL('image/jpeg', .97);
  };
};

(async () => {
  fs.mkdirSync(SAI, { recursive: true }); fs.mkdirSync(TMP, { recursive: true });
  const b = await chromium.launch({ channel: undefined, executablePath: process.env.CHROME, args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] });
  const abrir = async (nome, forma, dpr) => {
    const { w, h } = FORMAS[forma], p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr })).newPage();
    p.on('pageerror', e => console.log(nome, String(e)));
    await p.route('**/cenas-vazia', r => r.fulfill({ contentType: 'text/html', body: '<!DOCTYPE html><body style="margin:0"><canvas></canvas>' }));
    await p.route(/tarde\d\.png/, r => r.fulfill({ path: path.join(TMP, path.basename(new URL(r.request().url()).pathname)) }));
    await p.goto(SITE + '/cenas-vazia'); await p.evaluate(NAVEGADOR, { nome, forma, w, h }); await p.evaluate(() => cena(0));
    return async (t, f) => fs.writeFileSync(f, Buffer.from((await p.evaluate(t => cena(t), t)).split(',')[1], 'base64'));
  };
  // a conversa da página inicial é às 23:14; numa visita tem de ser de tarde
  await Promise.all([1, 2, 3].map(async n => {
    const p = await (await b.newContext({ viewport: { width: 360, height: 783 }, deviceScaleFactor: 3, locale: 'pt-PT' })).newPage(); await p.goto(SITE + '/novo/1-macbook/fonte/ecra.html');
    await p.evaluate(n => { const e = document.querySelector('#conversa'); e.hidden = false; e.dataset.n = n; const w = document.createTreeWalker(e, 4); let t; while (t = w.nextNode()) t.data = t.data.replace('23:14', '15:20').replace('23:16', '15:22').replace('Boa noite', 'Boa tarde'); }, n);
    await p.evaluate(() => document.fonts.ready.then(() => Promise.all([...document.images].map(i => i.decode())))); await p.screenshot({ path: path.join(TMP, `tarde${n}.png`) }); await p.close();
  }));
  const lista = Object.keys(CENAS).filter(n => !pede || pede.includes(n)).flatMap(n => Object.keys(FORMAS).filter(f => !process.env.FORMA || f === process.env.FORMA).map(f => [n, f]));
  await Promise.all(lista.map(async ([nome, forma]) => {
    const F = FORMAS[forma], fim = CENAS[nome].dura, id = nome + (forma === 'tel' ? '-tel' : '');
    if (prova) { const tira = await abrir(nome, forma, 1); for (const t of prova) await tira(t, path.join(TMP, `${id}-${t}.jpg`)); return; }
    const pasta = path.join(TMP, id); fs.mkdirSync(pasta, { recursive: true });
    const fixa = await abrir(nome, forma, F.foto), filma = await abrir(nome, forma, F.video);
    for (const [t, x] of [[0, 'a'], [fim, 'z']]) { const f = path.join(TMP, `${id}-${x}.jpg`); await fixa(t, f); corre('cwebp', ['-quiet', '-q', x === 'a' ? '70' : '80', '-m', '6', '-sharp_yuv', f, '-o', path.join(SAI, `${id}-${x}.webp`)]); }
    for (let i = 0; i <= fim * FPS; i++) await filma(i / FPS, path.join(pasta, String(i).padStart(4, '0') + '.jpg'));
    corre('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(pasta, '%04d.jpg'), '-c:v', 'libx264', '-preset', 'veryslow', '-crf', String(F.crf), '-pix_fmt', 'yuv420p', '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', '-an', path.join(SAI, id + '.mp4')]);
    console.log(id, (fs.statSync(path.join(SAI, id + '.mp4')).size / 1024 | 0) + ' KB');
  }));
  await b.close(); if (!prova && !process.env.TMP_CENAS) fs.rmSync(TMP, { recursive: true });
})().catch(e => { console.error(e); process.exit(1); });
