// Notes are saved as plain text. When shown, web addresses become links,
// and [words](https://address) shows just the words.
const LINK = /\[([^\[\]\n]+)\]\((https?:\/\/[^\s()]+)\)|(?:https?:\/\/|www\.)[^\s<>"]+|(?:[a-z0-9-]+\.)+(?:com|org|net|edu|gov)(?![a-z0-9@-]|\.[a-z])(?:\/[^\s<>"]*)?/gi;

// Splits a note into pieces: [{text}] for plain words, [{text, href}] for links.
export function linkParts(text) {
  const parts = [];
  let at = 0;
  for (const m of text.matchAll(LINK)) {
    let url = m[2] || m[0], end = m.index + m[0].length;
    if (!m[2]) {
      if (/[\w@.\/-]/.test(text[m.index - 1] || '')) continue; // the end of an email address, not a website
      const extra = url.match(/[.,;:!?'"\]]*$/)[0].length; // punctuation that ends the sentence
      url = url.slice(0, url.length - extra);
      end -= extra;
      while (url.endsWith(')') && url.split(')').length > url.split('(').length) { url = url.slice(0, -1); end--; }
    }
    if (m.index > at) parts.push({ text: text.slice(at, m.index) });
    parts.push({ text: m[1] || url, href: /^https?:/i.test(url) ? url : 'https://' + url });
    at = end;
  }
  if (at < text.length) parts.push({ text: text.slice(at) });
  return parts;
}

// Turns what was typed (a full address, facebook.com/name, or just the profile name)
// into a Facebook link; '' if it isn't one.
export function fbLink(text) {
  let t = (text || '').trim();
  if (!t) return '';
  if (/^@?[a-z0-9.]{3,}$/i.test(t) && !/\.(com|me)$/i.test(t)) t = 'https://www.facebook.com/' + t.replace('@', '');
  else if (!/^https?:\/\//i.test(t)) t = 'https://' + t;
  try {
    const u = new URL(t);
    if (!/(^|\.)(facebook\.com|fb\.com|fb\.me)$/i.test(u.hostname) || u.pathname === '/' || u.username) return '';
    u.protocol = 'https:';
    return u.href;
  } catch { return ''; }
}

// Works out where a link goes: {href, external}, or null if it isn't a safe web address.
// In the app: "#birthdays-2027", "/page", or a full address on this same site. Anything else on the web is outside it.
export function linkTo(url, here = location.href) {
  let t = (url || '').trim();
  if (!t) return null;
  if (/^(www\.|(?:[a-z0-9-]+\.)+(?:com|org|net|edu|gov)(?![a-z0-9.-]))/i.test(t)) t = 'https://' + t; // typed without https://
  try {
    const u = new URL(t, here);
    if (!/^https?:$/.test(u.protocol)) return null;
    const external = u.origin !== new URL(here).origin;
    return { href: external ? u.href : u.pathname + u.search + u.hash, external };
  } catch { return null; }
}
