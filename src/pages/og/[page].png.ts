// Imágenes de vista previa (1200×630) para compartir en LinkedIn y otras redes.
// Se generan al compilar con satori (HTML → SVG) y resvg (SVG → PNG).
import fs from 'node:fs';
import { getCollection } from 'astro:content';
import type { APIRoute, GetStaticPaths } from 'astro';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const font = (pkg: string, file: string) => fs.readFileSync(`node_modules/@fontsource/${pkg}/files/${file}`);
const fonts = [
  { name: 'Source Serif 4', data: font('source-serif-4', 'source-serif-4-latin-600-normal.woff'), weight: 600 as const },
  { name: 'IBM Plex Sans', data: font('ibm-plex-sans', 'ibm-plex-sans-latin-400-normal.woff'), weight: 400 as const },
  { name: 'IBM Plex Mono', data: font('ibm-plex-mono', 'ibm-plex-mono-latin-400-normal.woff'), weight: 400 as const },
];

const C = { bg: '#f4f1ea', line: '#d8d2c4', text: '#1c1d20', muted: '#585c63', accent: '#9c2f1c' };
type Card = { eyebrow: string; title: string; summary: string; tags: string };

export const getStaticPaths = (async () => {
  const labs = await getCollection('labs');
  const pages = labs.map(({ id, data }) => ({
    params: { page: `lab-${id}` },
    props: { eyebrow: `${data.system} · ${data.kind}`, title: data.cardTitle ?? data.title, summary: data.cardSummary ?? data.summary, tags: data.tags.join(' · ') },
  }));
  pages.push({
    params: { page: 'index' },
    props: { eyebrow: 'Ciberseguridad · SOC y Blue Team', title: 'Daniel Escolar', summary: `${labs.length} laboratorios explicados paso a paso, con la cadena ATT&CK y cómo detectaría cada ataque.`, tags: 'Laboratorios · Detección · Proyectos propios' },
  });
  return pages;
}) satisfies GetStaticPaths;

const el = (type: string, style: Record<string, unknown>, children?: unknown) => ({ type, props: { style, children } });

export const GET: APIRoute = async ({ props }) => {
  const { eyebrow, title, summary, tags } = props as Card;
  const tree = el('div', { width: 1200, height: 630, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: C.bg, padding: '64px 72px', fontFamily: 'IBM Plex Sans', color: C.text, borderLeft: `14px solid ${C.accent}` }, [
    el('div', { display: 'flex', flexDirection: 'column' }, [
      el('div', { fontFamily: 'IBM Plex Mono', fontSize: 24, color: C.muted }, eyebrow),
      el('div', { fontFamily: 'Source Serif 4', fontWeight: 600, fontSize: title.length > 28 ? 64 : 84, lineHeight: 1.08, marginTop: 24 }, title),
      el('div', { fontSize: 32, lineHeight: 1.4, color: C.muted, marginTop: 24, maxWidth: 1000 }, summary),
    ]),
    el('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: `1px solid ${C.line}`, paddingTop: 26 }, [
      el('div', { fontFamily: 'IBM Plex Mono', fontSize: 24, color: C.accent, maxWidth: 760 }, tags),
      el('div', { fontFamily: 'Source Serif 4', fontWeight: 600, fontSize: 32 }, 'Daniel Escolar'),
    ]),
  ]);
  const svg = await satori(tree as any, { width: 1200, height: 630, fonts });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
