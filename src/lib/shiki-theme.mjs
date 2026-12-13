// Tema de resaltado de código oscuro: morado para palabras clave y tonos fríos para funciones y
// opciones. Todos los colores superan 4,5:1 sobre el fondo del código.
const c = {
  bg: '#0d1524',
  text: '#e9eef6',
  muted: '#8d9ab0',
  accent: '#c3a5ff',
  warm: '#c3d98a',
  cool: '#8ec5ff',
  rose: '#d9a8ff',
};

export default {
  name: 'portfolio',
  type: 'dark',
  colors: { 'editor.background': c.bg, 'editor.foreground': c.text },
  tokenColors: [
    { settings: { foreground: c.text } },
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: c.muted, fontStyle: 'italic' } },
    { scope: ['keyword', 'storage', 'storage.type', 'keyword.control', 'keyword.operator.new', 'support.function.builtin.shell'], settings: { foreground: c.accent } },
    { scope: ['string', 'string.quoted', 'punctuation.definition.string'], settings: { foreground: c.warm } },
    { scope: ['entity.name.function', 'support.function', 'meta.function-call entity.name', 'entity.name.command'], settings: { foreground: c.cool } },
    { scope: ['constant.numeric', 'constant.language', 'constant.character', 'variable.other.constant'], settings: { foreground: c.rose } },
    { scope: ['variable.parameter', 'variable.other.normal.shell', 'punctuation.definition.variable', 'constant.other.option'], settings: { foreground: c.cool } },
    { scope: ['entity.name.tag', 'entity.other.attribute-name', 'support.type.property-name'], settings: { foreground: c.accent } },
    { scope: ['keyword.operator', 'punctuation'], settings: { foreground: '#b9c3d4' } },
  ],
};
