// The rules for the birthday list.
// One entry per person, kept from year to year; only the checks belong to a year:
// {list:'birthday', name, first, last, month, day, born, address, facebook, note, groups, done:{2027:{toSend,sent,fb}}, created,
//  married, spouse, annMonth, annDay, annCard, annDone:{2027:{toSend,sent}}}
import { byLast } from './names.js';
import { groupsOf } from './groups.js';

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const B_STEPS = { toSend: 'Written', sent: 'Sent', fb: 'FB' };
export const ANN_STEPS = { toSend: 'Written', sent: 'Sent' }; // the anniversary card has its own checks, kept in annDone

// month 0 means the birthday isn't known yet; those people are listed last, as if in a 13th month.
export const NONE = 13;
export const monthOf = v => v.month || NONE;
export const monthName = m => MONTHS[m - 1] || 'No birthday yet';
// Each month's page has its own address: #birthdays-2027-january. The front page is just #birthdays-2027.
export const birthdayHash = (year, month = 0) => '#birthdays-' + year + (month === NONE ? '-none' : month ? '-' + MONTHS[month - 1].toLowerCase() : '');
export const monthInHash = hash => {
  const word = hash.split('-')[2];
  return word === 'none' ? NONE : MONTHS.findIndex(m => m.toLowerCase() === word) + 1;
};
export const daysIn = month => new Date(2024, month, 0).getDate(); // a leap year, so February 29 can be chosen
export const birthdayText = v => (v.month ? MONTHS[v.month - 1] + (v.day ? ' ' + v.day : '') : '');
// The short date on the front page's cards: FEB 2nd. Without a day there is nothing to add to the month.
export const ordinal = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');
export const shortDate = v => (v.month && v.day ? `${MONTHS[v.month - 1].slice(0, 3).toUpperCase()} ${ordinal(v.day)}` : '');

// You type the age someone turns that year; the year they were born is what gets saved, so the age is right every year.
export const ageIn = (v, year) => (v.born && year > v.born ? year - v.born : 0); // 0 = not known
export const bornFrom = (age, year) => { // '' -> 0 (not known); null if it isn't an age
  const t = String(age ?? '').trim();
  if (!t) return 0;
  return /^\d{1,3}$/.test(t) && +t >= 1 && +t <= 130 ? year - t : null;
};

export const byDay = (a, b) => (a.day || 99) - (b.day || 99) || byLast(a, b);
export const byDate = (a, b) => monthOf(a) - monthOf(b) || byDay(a, b);

// The birthday card's checks are in "done"; pass 'annDone' for the anniversary card's.
export const bDid = (v, step, year, field = 'done') => !!v[field]?.[year]?.[step];
export const withCheck = (v, step, on, year, field = 'done') => ({ ...v, [field]: { ...v[field], [year]: { ...v[field]?.[year], [step]: on } } });

// Anniversaries. The card is described just like a birthday (a name, a month, a day and its checks),
// so the rules below for when to send it work for both.
export const sendsAnniversary = v => !!(v.married && v.annCard);
// "Pat & Lee Fox" when they share a last name (or only the spouse's first name was typed); otherwise both full names.
export function coupleName(v) {
  if (!v.spouse) return v.name;
  if (!v.first || !v.last) return `${v.name} & ${v.spouse}`;
  if (!v.spouse.includes(' ')) return `${v.first} & ${v.spouse} ${v.last}`;
  return v.spouse.toLowerCase().endsWith(' ' + v.last.toLowerCase()) ? `${v.first} & ${v.spouse}` : `${v.name} & ${v.spouse}`;
}
export const anniversaryCard = v => ({
  anniversary: true, name: coupleName(v), first: v.first, last: v.last,
  month: v.annMonth || 0, day: v.annDay || 0, groups: v.groups, done: v.annDone || {},
});
export const cardsFor = people => [...people, ...people.filter(sendsAnniversary).map(anniversaryCard)];
export const anniversaryIn = (v, month) => sendsAnniversary(v) && v.annMonth === month;

// Cards go out a week before the day.
export const sendDate = (v, year) => (v.month && v.day ? new Date(year, v.month - 1, v.day - 7) : null);
export const sunday = d => new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay());
export const longDate = d => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

// The "Send by" line. It stands out (due) once that day comes, until the card is sent or the birthday passes.
export function sendBy(v, year, today) {
  const send = sendDate(v, year);
  if (!send) return null;
  const birthday = new Date(year, v.month - 1, v.day);
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return {
    text: `${MONTHS[send.getMonth()]} ${send.getDate()}${send.getFullYear() !== year ? ', ' + send.getFullYear() : ''}`,
    due: !bDid(v, 'sent', year) && t >= send && t <= birthday,
  };
}

// The cards to send, by Sunday-to-Saturday week: a Map of month -> [{from, cards:[{send, v}]}].
// A week that spans two months goes under the month it ends in, so each card is listed once;
// weeks that end before the year starts (for the first birthdays of January) go under January.
export function weeksByMonth(people, year) {
  const months = new Map();
  for (const v of people) {
    const send = sendDate(v, year);
    if (!send) continue;
    const from = sunday(send), to = new Date(from.getFullYear(), from.getMonth(), from.getDate() + 6);
    const m = to.getFullYear() < year ? 1 : to.getMonth() + 1;
    if (!months.has(m)) months.set(m, []);
    let week = months.get(m).find(w => +w.from === +from);
    if (!week) months.get(m).push(week = { from, cards: [] });
    week.cards.push({ send, v });
  }
  for (const weeks of months.values()) {
    weeks.sort((a, b) => a.from - b.from);
    for (const w of weeks) w.cards.sort((a, b) => a.send - b.send || byLast(a.v, b.v));
  }
  return months;
}

// Everything that can be edited, as one string, to tell whether anything was changed.
export const bFingerprint = (v, year) => JSON.stringify([
  ...['first', 'last', 'month', 'day', 'address', 'facebook', 'note', 'married', 'spouse', 'annMonth', 'annDay', 'annCard'].map(k => v[k] || ''), String(v.age || '').trim(),
  ...Object.keys(B_STEPS).map(s => bDid(v, s, year)), ...Object.keys(ANN_STEPS).map(s => bDid(v, s, year, 'annDone')), [...groupsOf(v)].sort(),
]);
