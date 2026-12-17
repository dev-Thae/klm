/**
 * The matbaas (printers) KLM works with, and what each one printed.
 *
 *   matbaas  { name, telefon, eposta, adres, notlar }  entered by hand, only name required
 *   jobs     { tarih, matbaa, eser, adet }             one per book on every printed başvuru dilekçesi
 *
 * Kept in localStorage only (the repository and site are public). Unlike the
 * data in storage.js they survive signing out, or the history would be lost.
 */
import { upper } from './belge.js';

const MATBAAS_KEY = 'klm-matbaalar';
const JOBS_KEY = 'klm-matbaa-isleri';

const tidy = (text) => text.replace(/\s+/g, ' ').trim();
/** The same name typed with other capitals or spacing is the same name. */
const nameKey = (text) => upper(tidy(text));
const jobKey = (job) => [job.tarih, nameKey(job.matbaa), nameKey(job.eser)].join('|');

function read(key) {
	try {
		return JSON.parse(localStorage.getItem(key) ?? '[]');
	} catch (e) {
		return [];
	}
}

/** Returns false if the browser refused to store it (blocked or full). */
function write(key, list) {
	try {
		localStorage.setItem(key, JSON.stringify(list));
		return true;
	} catch (e) {
		return false;
	}
}

/**
 * Every matbaa entered or used so far, the most recently used first:
 * its contact fields plus { jobs (newest first), total, last }.
 */
export function listMatbaas() {
	const byKey = new Map();
	for (const matbaa of read(MATBAAS_KEY)) byKey.set(nameKey(matbaa.name), { ...matbaa, jobs: [] });
	for (const job of read(JOBS_KEY)) {
		const key = nameKey(job.matbaa);
		if (!byKey.has(key)) byKey.set(key, { name: job.matbaa, jobs: [] });
		byKey.get(key).jobs.push(job);
	}
	return [...byKey.values()]
		.map((matbaa) => {
			const jobs = matbaa.jobs.toSorted((a, b) => b.tarih.localeCompare(a.tarih));
			return {
				...matbaa,
				jobs,
				total: jobs.reduce((sum, job) => sum + job.adet, 0),
				last: jobs[0]?.tarih ?? ''
			};
		})
		.sort((a, b) => b.last.localeCompare(a.last) || a.name.localeCompare(b.name, 'tr'));
}

/**
 * Adds a matbaa, or updates the one called oldName (its jobs follow a rename).
 * Returns the name as stored; throws a message to show if it can't be saved.
 */
export function saveMatbaa(fields, oldName = null) {
	const matbaa = { ...fields, name: tidy(fields.name) };
	const key = nameKey(matbaa.name);
	const oldKey = oldName === null ? null : nameKey(oldName);
	if (!key) throw new Error('Matbaa adını yazın.');
	if (key !== oldKey && listMatbaas().some((m) => nameKey(m.name) === key))
		throw new Error('Bu adla kayıtlı bir matbaa zaten var.');

	const others = read(MATBAAS_KEY).filter((m) => nameKey(m.name) !== oldKey);
	const jobs = read(JOBS_KEY).map((job) =>
		nameKey(job.matbaa) === oldKey ? { ...job, matbaa: matbaa.name } : job
	);
	if (!write(MATBAAS_KEY, [...others, matbaa]) || !write(JOBS_KEY, jobs))
		throw new Error('Kaydedilemedi: tarayıcı depolamaya izin vermiyor.');
	return matbaa.name;
}

/** Removes a matbaa together with its jobs. */
export function removeMatbaa(name) {
	const key = nameKey(name);
	return (
		write(MATBAAS_KEY, read(MATBAAS_KEY).filter((m) => nameKey(m.name) !== key)) &&
		write(JOBS_KEY, read(JOBS_KEY).filter((job) => nameKey(job.matbaa) !== key))
	);
}

/** Adds the jobs of one application; printing it again replaces them. */
export function recordJobs(jobs) {
	const incoming = new Set(jobs.map(jobKey));
	return write(JOBS_KEY, [...read(JOBS_KEY).filter((job) => !incoming.has(jobKey(job))), ...jobs]);
}

export function removeJob(job) {
	// keep the matbaa on the list even when its only job goes
	const matbaas = read(MATBAAS_KEY);
	if (!matbaas.some((m) => nameKey(m.name) === nameKey(job.matbaa)))
		write(MATBAAS_KEY, [...matbaas, { name: job.matbaa }]);

	const jobs = read(JOBS_KEY);
	const i = jobs.findIndex((j) => jobKey(j) === jobKey(job) && j.adet === job.adet);
	if (i >= 0) jobs.splice(i, 1);
	return write(JOBS_KEY, jobs);
}
