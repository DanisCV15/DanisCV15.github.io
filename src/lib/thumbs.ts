/** Ruta de la primera captura de un writeup en Markdown (`![alt](/shot-x.webp)`), o null. */
export const firstImage = (body: string | undefined) => body?.match(/!\[[^\]]*\]\((\/[^)\s]+)/)?.[1] ?? null;

/** URL de la imagen de la tarjeta: la cadena de ataque dibujada (se genera para todos). */
export const thumbUrl = (id: string) => `/thumbs/${id}.webp`;
