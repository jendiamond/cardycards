// Working with people's names.
export const fullName = v => [v.first, v.last].map(x => (x || '').trim()).filter(Boolean).join(' ');

export const sameText = (a, b) => a.toLowerCase() === b.toLowerCase();

const compare = (a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' });
export const byText = compare;
export const byName = (a, b) => compare(a.name, b.name);
export const byLast = (a, b) => compare(a.last || a.first, b.last || b.first) || compare(a.first, b.first);
export const lastFirst = v => (v.first && v.last ? `${v.last}, ${v.first}` : v.name);

// A best guess at first and last name; it can be corrected in Edit.
// "Bill & Sue Hill" -> Hill, "Ana de la Cruz" -> de la Cruz, "Al Fox Jr." -> Fox Jr., "Ann & Bob" -> no last name.
export function splitName(name) {
  const w = name.trim().split(/\s+/);
  const paren = w.findIndex(x => x.startsWith('('));
  let i = (paren > 0 ? paren : w.length) - 1;
  while (i > 0 && /^(jr|sr|ii|iii|iv|md|phd|family)[.,]?$/i.test(w[i])) i--;
  if (i === 0 && w.length > 1 && /^family$/i.test(w[1])) return { first: '', last: w.join(' ') };
  if (i < 1 || /^(&|and|\+)$/i.test(w[i - 1])) return { first: w.join(' '), last: '' };
  while (i > 1 && /^(van|von|der|den|de|del|della|di|da|dos|du|la|le|st\.?)$/i.test(w[i - 1])) i--;
  return { first: w.slice(0, i).join(' '), last: w.slice(i).join(' ') };
}
