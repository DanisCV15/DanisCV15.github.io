// Imágenes de vista previa (1200×630) para compartir en LinkedIn y otras redes.
// Se generan al compilar con satori (HTML → SVG) y resvg (SVG → PNG).
import fs from 'node:fs';
import { getCollection } from 'astro:content';
import type { APIRoute, GetStaticPaths } from 'astro';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const font = (pkg: string, file: string) => fs.readFileSync(`node_modules/@fontsource/${pkg}/files/${file}`);
const fonts = [
  { name: 'Schibsted Grotesk', data: font('schibsted-grotesk', 'schibsted-grotesk-latin-800-normal.woff'), weight: 800 as const },
  { name: 'Schibsted Grotesk', data: font('schibsted-grotesk', 'schibsted-grotesk-latin-400-normal.woff'), weight: 400 as const },
];

const C = { bg: '#0a101c', line: '#24314a', text: '#e9eef6', muted: '#9ba8be', red: '#f2a93b', blue: '#3cc8b4' };
type Card = { eyebrow: string; title: string; summary: string; tags: string };

export const getStaticPaths = (async () => {
  const labs = await getCollection('labs');
  const pages = labs.map(({ id, data }) => ({
    params: { page: `lab-${id}` },
    props: { eyebrow: `${data.kind} de ${data.system}`, title: data.cardTitle ?? data.title, summary: data.cardSummary ?? data.summary, tags: data.tags.join(', ') },
  }));
  pages.push({
    params: { page: 'index' },
    props: { eyebrow: 'Técnico en ciberseguridad, SOC y pentesting', title: 'Daniel Escolar', summary: `${labs.length} laboratorios explicados paso a paso: cómo entré y qué rastro habría dejado cada ataque.`, tags: 'Ataque y detección en cada laboratorio' },
  });
  return pages;
}) satisfies GetStaticPaths;

const el = (type: string, style: Record<string, unknown>, children?: unknown) => ({ type, props: { style, children } });

export const GET: APIRoute = async ({ props }) => {
  const { eyebrow, title, summary, tags } = props as Card;
  const tree = el('div', { width: 1200, height: 630, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', background: C.bg, fontFamily: 'Schibsted Grotesk', color: C.text }, [
    el('div', { display: 'flex', height: 14 }, [el('div', { flex: 1, background: C.red }), el('div', { flex: 1, background: C.blue })]),
    el('div', { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1, padding: '56px 72px 60px' }, [
      el('div', { display: 'flex', flexDirection: 'column' }, [
        el('div', { fontSize: 26, color: C.muted }, eyebrow),
        el('div', { fontWeight: 800, fontSize: title.length > 28 ? 66 : 92, lineHeight: 1.02, letterSpacing: -2, marginTop: 18 }, title),
        el('div', { fontSize: 32, lineHeight: 1.4, color: C.muted, marginTop: 22, maxWidth: 1000 }, summary),
      ]),
      el('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }, [
        el('div', { fontSize: 26, color: C.text, maxWidth: 760 }, tags),
        el('div', { fontWeight: 800, fontSize: 32 }, title === 'Daniel Escolar' ? 'daniscv15.github.io' : 'Daniel Escolar'),
      ]),
    ]),
  ]);
  const svg = await satori(tree as any, { width: 1200, height: 630, fonts });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
