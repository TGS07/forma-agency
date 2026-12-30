#!/usr/bin/env node
/*
  Versões leves das imagens, feitas a partir das grandes. Correr depois de mudar uma imagem (ou depois de fonte/texturas.cjs):

    npm run imagens

  nome-t.webp      texturas da cena 3D no telemóvel, já do tamanho a que lá se veem (macbook.js e fonte/cena.js)
  nome-1350.webp   tamanho intermédio das fotografias de "Outros setores"
  consultores/     fotografias da página dos consultores em webp
*/
import { readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
const R = join(dirname(fileURLToPath(import.meta.url)), '..'), M = join(R, 'novo/1-macbook'), P = join(R, 'novo/pagina-inicial'), C = join(R, 'consultores/img');
const kb = f => Math.round(statSync(f).size / 1024);
const faz = async (de, para, { max, largo, q = 84, ...o }) => {
  let i = sharp(de); if (max) i = i.resize({ width: max, height: max, fit: 'inside', withoutEnlargement: true }); if (largo) i = i.resize({ width: largo, withoutEnlargement: true });
  await i.webp({ quality: q, effort: 6, smartSubsample: true, ...o }).toFile(para); console.log(`${kb(de)} KB -> ${kb(para)} KB  ${para.slice(R.length + 1)}`);
};
const t = [], leve = (f, o) => t.push(() => faz(f, f.replace(/\.webp$/, '-t.webp'), o));
for (const d of ['img', 'img/en']) for (const f of readdirSync(join(M, d))) {
  if (/^ecra-(ficha|avisado)\.webp$/.test(f)) leve(join(M, d, f), { max: 1240, q: 86 });
  if (/^(tel-\w+|ecra-(alto|baixo))\.webp$/.test(f)) leve(join(M, d, f), { max: 1566, q: 86 });
}
leve(join(M, 'img/aberturas/2-antes.webp'), { max: 1800, q: 82 });
t.push(() => faz(join(M, 'img/aberturas/2-foto.webp'), join(M, 'img/aberturas/2-foto-tel.webp'), { max: 1800, q: 84 }));
leve(join(M, 'modelo/ao.webp'), { max: 1024, q: 88 }); leve(join(M, 'modelo/secretaria.webp'), { max: 1024, q: 86 }); leve(join(M, 'modelo/teclado.webp'), { max: 1536, q: 88 });
for (const f of readdirSync(join(P, 'img/setores'))) if (/^[a-z]+\.webp$/.test(f)) t.push(() => faz(join(P, 'img/setores', f), join(P, 'img/setores', f.replace('.webp', '-1350.webp')), { largo: 1350, q: 78 }));
if (existsSync(C)) for (const f of readdirSync(C)) if (/\.jpg$/.test(f)) t.push(() => faz(join(C, f), join(C, basename(f, '.jpg') + '.webp'), { largo: /^imovel/.test(f) ? 900 : 1600, q: 80 }));
await Promise.all(t.map(f => f()));
