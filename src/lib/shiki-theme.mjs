// Tema de resaltado de código: tinta azul marino, rojo para palabras clave y azul para
// funciones y opciones. Todos los colores superan 4,5:1 sobre el fondo del código.
const c = {
  bg: '#f6f8fb',
  text: '#13203a',
  muted: '#58637a',
  accent: '#b30e29',
  warm: '#2f6b1f',
  cool: '#1a4fd6',
  rose: '#7a2a87',
};

export default {
  name: 'portfolio',
  type: 'light',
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
    { scope: ['keyword.operator', 'punctuation'], settings: { foreground: '#3c475c' } },
  ],
};
