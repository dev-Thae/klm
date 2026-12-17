/**
 * What the admin page keeps in the browser: the GitHub token and the
 * publisher details printed on official documents (signatory, address, stamp
 * and signature scan). The details stay here, not in the repository, because
 * the built site is public.
 *
 * Both follow the "Bu cihazda hatırla" choice: localStorage when ticked,
 * otherwise sessionStorage, which is gone when the tab closes.
 */
const TOKEN_KEY = 'klm-yonetim-anahtar';
const INFO_KEY = 'klm-belge-bilgileri';

function read(key) {
	try {
		return sessionStorage.getItem(key) ?? localStorage.getItem(key);
	} catch (e) {
		return null; // storage blocked
	}
}

function drop(key) {
	try {
		sessionStorage.removeItem(key);
		localStorage.removeItem(key);
	} catch (e) {
		/* nothing stored */
	}
}

export const loadToken = () => read(TOKEN_KEY);
export const forgetToken = () => drop(TOKEN_KEY);

export function saveToken(token, remember) {
	try {
		(remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
	} catch (e) {
		/* storage blocked: the session just won't survive a reload */
	}
}

export function loadPublisherInfo() {
	const blank = { sahip: '', adres: '', teslimAlacak: '', kase: '' };
	try {
		return { ...blank, ...JSON.parse(read(INFO_KEY) ?? '{}') };
	} catch (e) {
		return blank;
	}
}

/** Returns false if the browser refused to store it (blocked or full). */
export function savePublisherInfo(info) {
	try {
		const store = localStorage.getItem(TOKEN_KEY) ? localStorage : sessionStorage;
		store.setItem(INFO_KEY, JSON.stringify(info));
		return true;
	} catch (e) {
		return false;
	}
}

export const forgetPublisherInfo = () => drop(INFO_KEY);
