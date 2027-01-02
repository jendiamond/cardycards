// Checks the rules in src/lib. Run with: pnpm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { splitName } from '../src/lib/names.js';
import { fbLink, linkParts, linkTo } from '../src/lib/links.js';
import { upgrade } from '../src/lib/entries.js';
import { NONE, ageIn, anniversaryCard, birthdayHash, cardsFor, bornFrom, longDate, monthInHash, ordinal, sendBy, shortDate, weeksByMonth, withCheck } from '../src/lib/birthdays.js';
import { allSent, did, filtersFor, passes, stepsFor, withStep } from '../src/lib/christmas.js';

const b = (first, last, month, day) => ({ list: 'birthday', name: `${first} ${last}`, first, last, month, day, done: {}, groups: [] });

test('splits names', () => {
  const last = n => splitName(n).last;
  assert.equal(last('Bill & Sue Hill'), 'Hill');
  assert.equal(last('Ana de la Cruz'), 'de la Cruz');
  assert.equal(last('Al Fox Jr.'), 'Fox Jr.');
  assert.equal(last('Ann & Bob'), '');
  assert.equal(last('Hill Family'), 'Hill Family');
});
test('finds links in notes', () => {
  assert.deepEqual(linkParts('See www.a.com/x.'), [{ text: 'See ' }, { text: 'www.a.com/x', href: 'https://www.a.com/x' }, { text: '.' }]);
  assert.deepEqual(linkParts('[Photos](https://b.org/1)'), [{ text: 'Photos', href: 'https://b.org/1' }]);
  assert.deepEqual(linkParts('me@site.com'), [{ text: 'me@site.com' }]);
});
test('accepts only Facebook addresses', () => {
  assert.equal(fbLink('jo.smith'), 'https://www.facebook.com/jo.smith');
  assert.equal(fbLink('facebook.com/jo'), 'https://facebook.com/jo');
  for (const bad of ['', 'Jo Smith', 'javascript:alert(1)', 'https://facebook.com.evil.com/x', 'https://facebook.com@evil.com/x']) assert.equal(fbLink(bad), '');
});
test('reads entries saved by older versions', () => {
  assert.deepEqual(upgrade({ name: 'A', year: 2025, kind: 'both', sent: true, note: '1 Elm' }),
    { name: 'A', year: 2025, address: '1 Elm', note: '', types: ['card', 'package'],
      done: { card: { toSend: false, sent: true, received: false }, package: { toSend: false, sent: true, received: false } } });
  assert.equal(upgrade({ list: 'birthday', name: 'Ann Lee' }).last, 'Lee');
});
test('Christmas steps and filters', () => {
  const v = { types: ['card', 'package'], done: {} }, card = withStep(v, 'card', 'sent', true);
  assert.equal(allSent(card), false);
  assert.equal(allSent(withStep(card, 'package', 'sent', true)), true);
  assert.equal(passes('waiting', card), true);
  assert.equal(stepsFor('card', 2025).length, 2);
  assert.equal(filtersFor(2025).length, 3);
});
test('cards go out a week before, by Sunday week, each listed once', () => {
  const people = [b('A', 'A', 1, 1), b('B', 'B', 1, 3), b('C', 'C', 1, 9), b('D', 'D', 2, 5), b('E', 'E', 1, 0), b('F', 'F', 12, 31)];
  const weeks = weeksByMonth(people, 2027);
  assert.deepEqual(weeks.get(1).map(w => [longDate(w.from), w.cards.map(c => c.v.first).join()]),
    [['Sunday, December 20', 'A'], ['Sunday, December 27', 'B,C'], ['Sunday, January 24', 'D']]);
  assert.equal([...weeks.values()].flat().flatMap(w => w.cards).length, 5);
});
test('"send now" from the send date until sent or the birthday passes', () => {
  const v = b('A', 'A', 1, 6), due = (y, m, d, who = v) => sendBy(who, 2027, new Date(y, m, d)).due;
  assert.equal(sendBy(v, 2027, new Date(2026, 11, 1)).text, 'December 30, 2026');
  assert.deepEqual([due(2026, 11, 29), due(2026, 11, 30), due(2027, 0, 6), due(2027, 0, 7)], [false, true, true, false]);
  assert.equal(due(2026, 11, 30, withCheck(v, 'sent', true, 2027)), false);
});
test('tells links inside the app from links outside it', () => {
  const to = url => linkTo(url, 'https://cardycards.web.app/#y2026');
  assert.deepEqual(to('#birthdays-2027'), { href: '/#birthdays-2027', external: false });
  assert.deepEqual(to('/about?x=1'), { href: '/about?x=1', external: false });
  assert.deepEqual(to('https://cardycards.web.app/#y2025'), { href: '/#y2025', external: false });
  assert.deepEqual(to('https://www.ucla.edu/a'), { href: 'https://www.ucla.edu/a', external: true });
  assert.deepEqual(to('library.ucla.edu'), { href: 'https://library.ucla.edu/', external: true });
  assert.equal(to('//evil.com/x').external, true);
  for (const bad of ['', undefined, 'javascript:alert(1)', 'mailto:a@b.com']) assert.equal(to(bad), null);
});
test('each month has its own address', () => {
  assert.equal(birthdayHash(2027), '#birthdays-2027');
  for (const m of [1, 12, NONE]) assert.equal(monthInHash(birthdayHash(2027, m)), m);
  assert.equal(monthInHash('#birthdays-2027'), 0);
  assert.equal(monthInHash('#birthdays-2027-nonsense'), 0);
});
test('an age goes up by itself each year', () => {
  const born = bornFrom(' 40 ', 2027);
  assert.deepEqual([ageIn({ born }, 2027), ageIn({ born }, 2028), ageIn({}, 2027)], [40, 41, 0]);
  assert.equal(bornFrom('', 2027), 0);
  for (const bad of ['forty', '0', '131', '4.5', '-3']) assert.equal(bornFrom(bad, 2027), null);
});
test('anniversary cards are for married people who get one, and have their own checks', () => {
  const pat = { ...b('Pat', 'Fox', 1, 6), married: true, annCard: true, spouse: 'Lee', annMonth: 6, annDay: 12 };
  const couple = more => anniversaryCard({ ...pat, ...more }).name;
  assert.equal(couple({}), 'Pat & Lee Fox');
  assert.equal(couple({ spouse: 'Lee Fox' }), 'Pat & Lee Fox');
  assert.equal(couple({ spouse: 'Lee Wolf' }), 'Pat Fox & Lee Wolf');
  assert.equal(couple({ spouse: '' }), 'Pat Fox');
  assert.equal(sendBy(anniversaryCard(pat), 2027, new Date(2027, 0, 1)).text, 'June 5');
  assert.deepEqual(cardsFor([pat, { ...pat, married: false }, { ...pat, annCard: false }]).map(c => !!c.anniversary), [false, false, false, true]);
  const sent = withCheck(pat, 'sent', true, 2027, 'annDone');
  assert.deepEqual([sent.annDone, sent.done], [{ 2027: { sent: true } }, {}]);
});
test('short dates for the cards', () => {
  assert.equal([1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 30, 31].map(ordinal).join(' '), '1st 2nd 3rd 4th 11th 12th 13th 21st 22nd 23rd 30th 31st');
  assert.deepEqual([shortDate(b('A', 'A', 2, 29)), shortDate(b('A', 'A', 2, 0))], ['FEB 29th', '']);
});
test('Addressed is for cards, and cards already sent count as addressed', () => {
  const names = (kind, year) => stepsFor(kind, year).map(([, name]) => name).join();
  assert.equal(names('card', 2026), 'Addressed,Written,Sent,Received');
  assert.equal(names('card', 2025), 'Sent,Received');
  assert.equal(names('package', 2026), 'To Send,Sent,Received');
  const v = { types: ['card'], done: {} }, sent = withStep(v, 'card', 'sent', true);
  assert.deepEqual([did(v, 'card', 'addressed'), did(sent, 'card', 'addressed')], [false, true]);
  assert.equal(did(withStep(sent, 'card', 'addressed', false), 'card', 'addressed'), false); // unchecked in Edit
});
