// Imagen de cada laboratorio para su tarjeta (640×320, WebP): su cadena de ataque dibujada.
// Cada paso de ataque es un nodo relleno y numerado; si el laboratorio tiene detección, la
// cadena termina en un nodo hueco: el punto donde el SOC lo habría cazado.
// Se genera con satori (HTML → SVG), resvg (SVG → PNG) y sharp (PNG → WebP).
import fs from 'node:fs';
import { getCollection, getEntry } from 'astro:content';
import type { APIRoute, GetStaticPaths } from 'astro';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';

const font = (pkg: string, file: string) => fs.readFileSync(`node_modules/@fontsource/${pkg}/files/${file}`);
const fonts = [
  { name: 'Grotesk', data: font('schibsted-grotesk', 'schibsted-grotesk-latin-800-normal.woff'), weight: 800 as const },
  { name: 'Grotesk', data: font('schibsted-grotesk', 'schibsted-grotesk-latin-400-normal.woff'), weight: 400 as const },
];
const C = { bg: '#0d1524', line: '#2c3a57', text: '#e9eef6', muted: '#9ba8be', acento: '#b794ff' };

type Nodo = { etiqueta: string; defensa?: boolean };

export const getStaticPaths = (async () => {
  const labs = await getCollection('labs');
  return Promise.all(labs.map(async ({ id, data }) => {
    const det = await getEntry('deteccion', id);
    const nodos: Nodo[] = data.cadena.map((p) => ({ etiqueta: p.seccion }));
    if (det) nodos.push({ etiqueta: det.data.regla.formato, defensa: true });
    const extra = data.title.includes('Hack4u') ? 'Hack4u' : data.title.includes('HTB') ? 'Hack The Box' : data.kind !== 'Laboratorio' ? data.kind : '';
    return { params: { id }, props: { nodos, cabecera: extra ? `${data.system}, ${extra}` : data.system } };
  }));
}) satisfies GetStaticPaths;

const el = (type: string, style: Record<string, unknown>, children?: unknown) => ({ type, props: { style, children } });

export const GET: APIRoute = async ({ props }) => {
  const { nodos, cabecera } = props as { nodos: Nodo[]; cabecera: string };
  const ataque = nodos.filter((x) => !x.defensa).length;
  const regla = nodos.find((x) => x.defensa)?.etiqueta;
  const d = nodos.length > 5 ? 44 : 52; // diámetro del nodo
  const nodo = (x: Nodo, i: number) =>
    el('div', {
      width: d, height: d, borderRadius: '50%', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      fontFamily: 'Grotesk', fontWeight: 800, fontSize: d * 0.46,
      background: x.defensa ? C.bg : C.acento, color: C.bg,
      border: `5px solid ${C.acento}`,
    }, x.defensa ? '' : String(i + 1));
  const conector = () => el('div', { flexGrow: 1, height: 5, background: C.line, minWidth: 10 });
  const fila: unknown[] = [];
  nodos.forEach((x, i) => { if (i > 0) fila.push(conector()); fila.push(nodo(x, i)); });
  if (nodos.length === 1) fila.push(conector());
  const pie = regla
    ? `${ataque} ${ataque === 1 ? 'paso' : 'pasos'} de ataque y una regla ${regla}`
    : `${ataque} ${ataque === 1 ? 'técnica observada' : 'pasos'}`;
  const tree = el('div', { width: 640, height: 320, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: C.bg, padding: '34px 40px', fontFamily: 'Grotesk', color: C.text }, [
    el('div', { display: 'flex', fontSize: 28, color: C.muted }, cabecera),
    el('div', { display: 'flex', alignItems: 'center' }, fila),
    el('div', { display: 'flex', fontSize: 28, fontWeight: 800, color: C.acento }, pie),
  ]);
  const svg = await satori(tree as any, { width: 640, height: 320, fonts });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 640 } }).render().asPng();
  const webp = await sharp(png).webp({ quality: 88 }).toBuffer();
  return new Response(new Uint8Array(webp), { headers: { 'Content-Type': 'image/webp' } });
};
