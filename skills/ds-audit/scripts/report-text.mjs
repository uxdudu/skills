// Shared report labels, numbers, and scanner-generated messages.
export const number = (value) => value.toLocaleString('en-US');
export const count = (passed, total) => `${number(passed)} of ${number(total)}`;

const CATEGORIES = {
  tokens: 'Tokens', componentes: 'Components', variantes: 'Variants and props', figma: 'Figma',
};
const SEVERITIES = { high: 'High', medium: 'Medium', low: 'Low' };
const RULES = {
  'html-cru': 'Replace raw HTML with a design system component',
  recriado: 'Replace the recreated component with the official one',
  'literal-color': 'Replace literal colors with tokens',
  'literal-spacing': 'Replace literal spacing with tokens',
  'literal-radius': 'Replace literal radii with tokens',
  'literal-fontSize': 'Replace literal font sizes with tokens',
  'literal-shadow': 'Replace literal shadows with tokens',
  'inline-color': 'Remove literal color from inline styles',
  'inline-spacing': 'Remove literal spacing from inline styles',
  'inline-radius': 'Remove literal radius from inline styles',
  'inline-shadow': 'Remove literal shadow from inline styles',
  'inline-fontSize': 'Remove literal font size from inline styles',
  desanexado: 'Reattach detached instances',
  'sem-variavel': 'Bind fills to variables',
  'variante-fora': 'Use variants that exist in the design system',
  'prop-invalida': 'Use props that exist on the component',
};
const lookup = (dict, key) => dict[key] ?? key;
export const category = (key) => lookup(CATEGORIES, key);
export const categoryIds = Object.keys(CATEGORIES);
export const severity = (key) => lookup(SEVERITIES, key);
export const rule = (key) => lookup(RULES, key);
export const band = (score) => score >= 90 ? ['Compliant', 'pass'] : score >= 70 ? ['Needs attention', 'near'] : ['Critical', 'fail'];


export function scannerMessage(finding) {
  const { rule, suggestion, expected, found } = finding;
  if (rule?.startsWith('literal-')) {
    if (!suggestion) return 'Literal value without an equivalent token.';
    return suggestion.exact
      ? `Value matches token ${suggestion.name}; use the token.`
      : `No token for this value. The closest is ${suggestion.name} (${suggestion.value}); confirm whether it is appropriate or a token is missing.`;
  }
  if (rule?.startsWith('inline-')) return 'Inline style with a literal value.';
  if (rule === 'html-cru') return `HTML element where the design system provides ${expected}.`;
  if (rule === 'recriado' && found?.endsWith(' local')) {
    const name = found.slice(0, -6);
    return `${name} is defined outside the design system. Use the official component or propose a new variant.`;
  }
  return null;
}
