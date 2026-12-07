/** Whether a part of the values changed since the last save (files compared by their preview). */
export const changed = (a: unknown, b: unknown) => JSON.stringify(a) !== JSON.stringify(b);
