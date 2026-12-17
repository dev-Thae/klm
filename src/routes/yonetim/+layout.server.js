import { books } from '$lib/server/catalog.js';
import { parseNames } from '$lib/admin/files.js';

/** Published books as of the last build, to pick from on the document pages. */
export function load() {
	return {
		catalog: books.map((b) => ({
			title: b.title,
			language: b.language,
			// an edited volume has no authors: its editors sign instead
			authors: parseNames(b.author ?? b.editor ?? '')
		}))
	};
}
