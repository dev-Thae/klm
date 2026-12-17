/** Helpers shared by the official-document pages under /yonetim. */

/** Today in the admin's own time zone, as <input type="date"> expects it. */
export function today() {
	const d = new Date();
	const pad = (n) => String(n).padStart(2, '0');
	return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** "2025-10-09" → "09.10.2025" */
export const formatDate = (iso) => iso.split('-').reverse().join('.');

/** Turkish capitals: i → İ, ı → I */
export const upper = (text) => text.toLocaleUpperCase('tr');

export const findBook = (catalog, title) => catalog.find((b) => b.title === title.trim());

/** Titles are printed in capitals; English ones must not get a dotted İ. */
export function upperTitle(catalog, title) {
	const locale = findBook(catalog, title)?.language === 'en' ? 'en' : 'tr';
	return title.trim().toLocaleUpperCase(locale);
}
