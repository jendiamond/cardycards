export const STARTERS = ['Family', 'Co-workers', 'Out of country']; // always offered; other groups exist while someone is in them
export const groupsOf = v => (Array.isArray(v.groups) ? v.groups : []);
export const inGroup = (v, group) => groupsOf(v).includes(group);
export const withGroup = (v, group, on) => ({ ...v, groups: on ? [...groupsOf(v), group] : groupsOf(v).filter(g => g !== group) });
