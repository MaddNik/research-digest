/** Numbers of a text by value, so that a story can only use numbers its summary has. */

const WORDS: Record<string, number> = {
  two: 2, twice: 2, double: 2, doubles: 2, doubled: 2, three: 3, triple: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20,
  thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000, million: 1e6, billion: 1e9,
};
const SUPER = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** Values of the digits and number words in `text`: 10,000, 10{,}000 and 10\,000 are one number, 2¹⁶ is 2 and 16, 2⁸⁶·⁴ is 2 and 86.4, mm² is none. "One" is left out. */
export function numbersIn(text: string): Set<number> {
  const t = text
    .replace(/(\d)(?:\{,\}|\\,|\u2009|\u202f)(?=\d{3})/g, '$1,')
    .replace(/(?<![\p{L}])([kcmnµμ]?m)[²³]/gu, '$1')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+(?:·[⁰¹²³⁴⁵⁶⁷⁸⁹]+)?/g, (s) => ' ' + [...s].map((c) => (c === '·' ? '.' : SUPER.indexOf(c))).join('') + ' ');
  const out = new Set<number>();
  for (const m of t.matchAll(/\d{1,3}(?:,\d{3})+(?!\d)(?:\.\d+)?|\d+(?:\.\d+)?/g)) out.add(Number(m[0].replace(/,/g, '')));
  for (const m of t.toLowerCase().matchAll(/[a-z]+/g)) if (Object.hasOwn(WORDS, m[0])) out.add(WORDS[m[0]]);
  return out;
}

/** Value and unit of a label on a bar: "13.38×", "over 70×", "249,004", "about 20% more" (which is 1.2×). Null when it is not one number. */
export function shownValue(label: string): { value: number; unit: string } | null {
  const m = /^(?:(?:about|over|under|up to|at least|at most|nearly|almost)\s+|[~≈<>≤≥]\s*)*(\d[\d,]*(?:\.\d+)?)\s*(.*)$/i.exec(label.trim());
  if (!m || /\d/.test(m[2])) return null;
  const value = Number(m[1].replace(/,/g, ''));
  return /^%\s+(?:more|faster|higher)$/i.test(m[2]) ? { value: 1 + value / 100, unit: '×' } : { value, unit: m[2].trim() };
}
