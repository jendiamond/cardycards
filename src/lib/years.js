// Each December the next year's tab appears. The page opens on this year's Christmas list,
// or last year's in January and February, while cards still arrive.
const now = new Date();
export const FIRST = 2025;   // the first Christmas list
export const B_FIRST = 2027; // birthdays are tracked from 2027 on
export const LATEST = Math.max(2027, now.getFullYear() + (now.getMonth() === 11 ? 1 : 0));
export const YEARS = Array.from({ length: LATEST - FIRST + 1 }, (_, i) => LATEST - i);
export const THIS_XMAS = Math.min(LATEST, Math.max(2026, now.getFullYear() - (now.getMonth() < 2 ? 1 : 0)));
export const THIS_BIRTHDAY_YEAR = Math.max(B_FIRST, now.getFullYear());
