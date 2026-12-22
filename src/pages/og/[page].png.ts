// Imágenes de vista previa (1200×630) para compartir en LinkedIn y otras redes.
// Se generan al compilar con satori (HTML → SVG) y resvg (SVG → PNG).
import fs from 'node:fs';
import { getCollection } from 'astro:content';
import type { APIRoute, GetStaticPaths } from 'astro';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const font = (pkg: string, file: string) => fs.readFileSync(`node_modules/@fontsource/${pkg}/files/${file}`);
const fonts = [
  { name: 'Archivo', data: font('archivo', 'archivo-latin-800-normal.woff'), weight: 800 as const },
  { name: 'Archivo', data: font('archivo', 'archivo-latin-400-normal.woff'), weight: 400 as const },
];

const C = { bg: '#0e1828', line: '#24314a', text: '#e9eef6', muted: '#9ba8be', red: '#8fbcff', blue: '#f2b544' };
type Card = { eyebrow: string; title: string; summary: string; tags: string };

export const getStaticPaths = (async () => {
  const labs = await getCollection('labs');
  const pages = labs.map(({ id, data }) => ({
    params: { page: `lab-${id}` },
    props: { eyebrow: `${data.kind} de ${data.system}`, title: data.cardTitle ?? data.title, summary: data.cardSummary ?? data.summary, tags: data.tags.join(', ') },
  }));
  pages.push({
    params: { page: 'index' },
    props: { eyebrow: 'Ciberseguridad ofensiva y defensiva', title: 'Daniel Escolar', summary: `${labs.length} laboratorios explicados paso a paso: cómo entré y qué rastro habría dejado cada ataque.`, tags: 'Ataque y detección en cada laboratorio' },
  });
  return pages;
}) satisfies GetStaticPaths;

const el = (type: string, style: Record<string, unknown>, children?: unknown) => ({ type, props: { style, children } });

export const GET: APIRoute = async ({ props }) => {
  const { eyebrow, title, summary, tags } = props as Card;
  const home = title === 'Daniel Escolar';
  const tree = el('div', { width: 1200, height: 630, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', background: C.bg, fontFamily: 'Archivo', color: C.text }, [
    el('div', { display: 'flex', height: 10, background: C.blue }),
    el('div', { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1, padding: '52px 72px 56px' }, [
      el('div', { display: 'flex', flexDirection: 'column' }, [
        el('div', { fontSize: 24, color: C.blue, letterSpacing: 2, textTransform: 'uppercase' }, eyebrow),
        el('div', { fontWeight: 800, fontSize: title.length > 28 ? 64 : 92, lineHeight: 1.02, letterSpacing: -2, marginTop: 20 }, title),
        el('div', { fontSize: 30, lineHeight: 1.4, color: C.muted, marginTop: 22, maxWidth: 1000 }, summary),
      ]),
      el('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: `2px solid ${C.line}`, paddingTop: 26 }, [
        el('div', { fontSize: 24, color: C.red, maxWidth: 760 }, tags),
        el('div', { display: 'flex', alignItems: 'center' }, [
          el('div', { fontWeight: 800, fontSize: 28, marginRight: 18 }, home ? 'daniscv15.github.io' : 'Daniel Escolar'),
          el('div', { display: 'flex', alignItems: 'center', justifyContent: 'center', width: 60, height: 60, borderRadius: 8, background: C.blue, color: C.bg, fontWeight: 800, fontSize: 28, letterSpacing: -1 }, 'DE'),
        ]),
      ]),
    ]),
  ]);
  const svg = await satori(tree as any, { width: 1200, height: 630, fonts });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
