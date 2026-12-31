// Everyone on both lists, kept in step with Firebase, and who is logged in.
import { reactive, shallowReactive } from 'vue';
import { upgrade } from '../lib/entries.js';
import { hideToast, showToast } from './toast.js';
import { leaveEdit, newBirthday, newXmas, focusOn, resetView, view } from './view.js';

export const items = shallowReactive(new Map()); // id -> entry (see lib/christmas.js and lib/birthdays.js)
export const session = reactive({ ready: false, loggedIn: false, who: '', loginMessage: '', status: 'Loading your list…' });

let backend = null; // Firebase, or made-up people in demo mode
let cards = null;   // the logged-in person's own cards

// Saves one entry. It shows at once; the answer says whether it was really saved.
export async function put(id, entry) {
  items.set(id, entry);
  try { await cards.set(id, entry); return true; }
  catch { showToast('Could not save that change. Check your connection and try again.'); return false; }
}
// Saves many at once, and answers with how many failed.
export async function putAll(changes) {
  for (const [id, v] of changes) items.set(id, v); // all at once, so a second click can't add anyone twice
  const saved = await Promise.all(changes.map(([id, v]) => put(id, v)));
  return saved.filter(ok => !ok).length;
}
export async function remove(id) {
  items.delete(id);
  try { await cards.remove(id); }
  catch { showToast('Could not remove that entry. Please try again.'); }
}

export async function login() {
  session.loginMessage = '';
  try { await backend.login(); }
  catch (e) {
    if (e.code === 'auth/cancelled-popup-request') return; // clicked twice: the newer window is still open
    session.loginMessage = e.code === 'auth/popup-closed-by-user' ? 'Login was not finished. Please try again.'
      : e.code === 'auth/popup-blocked' ? 'Your browser blocked the Google window. Allow pop-ups for this site, then try again.'
      : 'Could not log in: ' + (e.code || e.message);
  }
}
export async function logout() {
  if (!leaveEdit()) return;
  const typed = (bday, field) => {
    if (view.bday !== bday) { view.bday = bday; view.group = ''; }
    showToast('Add or clear the new name and address first.');
    focusOn(field);
  };
  if ([newBirthday.first, newBirthday.last, newBirthday.address].some(x => x.trim())) return typed(true, '#bName');
  if ([newXmas.name, newXmas.address].some(x => x.trim())) return typed(false, '#newName');
  try { await backend.logout(); showToast('You are logged out.'); }
  catch { showToast('Could not log out. Please try again.'); }
}

function onUser(user) {
  const wasLoggedIn = session.loggedIn;
  cards?.stop();
  cards = null;
  items.clear();
  hideToast();
  Object.assign(session, { ready: true, loggedIn: !!user, loginMessage: '', who: user ? user.displayName || user.email || 'you' : '', status: user ? 'Loading your list…' : '' });
  if (!user) { if (wasLoggedIn) resetView(); return; }
  const slow = setTimeout(() => { session.status = 'Your saved list can’t be reached yet. Changes may not save.'; }, 10000);
  const mine = backend.cards(user, (docs, meta) => {
    const fresh = new Map(docs.map(([id, data]) => [id, upgrade(data)]));
    for (const id of [...items.keys()]) if (!fresh.has(id)) items.delete(id);
    for (const [id, v] of fresh) items.set(id, v);
    if (!meta.fromCache) { clearTimeout(slow); session.status = meta.hasPendingWrites ? 'Saving…' : 'Saved automatically.'; }
  }, e => { clearTimeout(slow); session.status = 'Could not load your list: ' + (e.code || e.message); });
  cards = { ...mine, stop() { clearTimeout(slow); mine.stop(); } };
}

export async function start() {
  try {
    const { open } = import.meta.env.MODE === 'demo' ? await import('../backend/demo.js') : await import('../backend/firebase.js');
    backend = await open();
  } catch { session.status = 'Could not load Firebase. Check your internet connection and reload.'; return; }
  backend.watchUser(onUser);
}
