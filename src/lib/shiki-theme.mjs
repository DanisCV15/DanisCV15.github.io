// Tema de resaltado de código con la paleta de la web: papel, tinta y óxido.
// Todos los colores superan 4,5:1 de contraste sobre el fondo del código.
const c = {
  bg: '#efebe1',
  text: '#1c1d20',
  muted: '#5e6268',
  accent: '#9c2f1c',
  warm: '#3d6621',
  cool: '#1f5583',
  rose: '#7f2856',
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
    { scope: ['keyword.operator', 'punctuation'], settings: { foreground: '#45484e' } },
  ],
};
