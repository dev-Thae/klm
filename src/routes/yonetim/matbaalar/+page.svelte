<script>
	import { formatDate } from '$lib/admin/belge.js';
	import { listMatbaas, removeMatbaa, removeJob } from '$lib/admin/matbaa.js';
	import MatbaaDialog from '$lib/admin/MatbaaDialog.svelte';

	let matbaas = $state.raw(listMatbaas());
	let error = $state('');
	let dialog;

	function refresh(saved = true) {
		error = saved ? '' : 'Kayıt silinemedi: tarayıcı depolamaya izin vermiyor.';
		matbaas = listMatbaas();
	}

	function askRemoveJob(job) {
		if (confirm(`“${job.eser}” (${job.adet} adet) kaydı silinsin mi?`)) refresh(removeJob(job));
	}

	function askRemoveMatbaa({ name, jobs }) {
		const jobsToo = jobs.length ? ` ve ${jobs.length} iş kaydı` : '';
		if (confirm(`“${name}”${jobsToo} silinsin mi?`)) refresh(removeMatbaa(name));
	}
</script>

<svelte:head>
	<title>Matbaalar — KLM Yayınları</title>
</svelte:head>

<h1>Matbaalar</h1>
<p class="hint">
	Buradaki matbaalar başvuru dilekçesinde listeden seçilir; yazdırdığınız dilekçelerdeki kitaplar
	matbaasının altına eklenir. Kayıtlar yalnızca bu tarayıcıda saklanır: çıkış yapınca silinmez, başka
	cihazlarda görünmez.
</p>
<button class="btn btn-primary add" type="button" onclick={() => dialog.open()}>+ Matbaa ekle</button>

{#if error}<p class="status error" role="alert">{error}</p>{/if}

{#if matbaas.length === 0}
	<p>Henüz kayıtlı matbaa yok.</p>
{:else}
	<div class="list">
		{#each matbaas as matbaa (matbaa.name)}
			<details>
				<summary>
					<span class="name">{matbaa.name}</span>
					<span class="facts">
						{#if matbaa.telefon}{matbaa.telefon} ·{/if}
						{#if matbaa.jobs.length}
							{matbaa.jobs.length} iş · toplam {matbaa.total} adet
							{#if matbaa.last}· son başvuru {formatDate(matbaa.last)}{/if}
						{:else}
							henüz iş yok
						{/if}
					</span>
				</summary>

				<div class="body">
					<dl>
						{#if matbaa.telefon}
							<dt>Telefon</dt>
							<dd><a href={`tel:${matbaa.telefon.replace(/[^\d+]/g, '')}`}>{matbaa.telefon}</a></dd>
						{/if}
						{#if matbaa.eposta}
							<dt>E-posta</dt>
							<dd><a href={`mailto:${matbaa.eposta}`}>{matbaa.eposta}</a></dd>
						{/if}
						{#if matbaa.adres}
							<dt>Adres</dt>
							<dd>{matbaa.adres}</dd>
						{/if}
						{#if matbaa.notlar}
							<dt>Notlar</dt>
							<dd>{matbaa.notlar}</dd>
						{/if}
					</dl>
					<p class="edit">
						<button class="link" type="button" onclick={() => dialog.open(matbaa)}>
							Bilgileri düzenle
						</button>
						<button class="link" type="button" onclick={() => askRemoveMatbaa(matbaa)}>
							Matbaayı sil
						</button>
					</p>

					{#if matbaa.jobs.length}
						<table>
							<thead>
								<tr><th>Tarih</th><th>Eser</th><th class="num">Adet</th><th></th></tr>
							</thead>
							<tbody>
								{#each matbaa.jobs as job, i (i)}
									<tr>
										<td>{formatDate(job.tarih) || '—'}</td>
										<td>{job.eser}</td>
										<td class="num">{job.adet}</td>
										<td class="num">
											<button
												class="link"
												type="button"
												aria-label={`${job.eser} kaydını sil`}
												onclick={() => askRemoveJob(job)}
											>
												Sil
											</button>
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					{/if}
				</div>
			</details>
		{/each}
	</div>
{/if}

<MatbaaDialog bind:this={dialog} onsaved={() => refresh()} />

<style>
	.add {
		margin: 20px 0 24px;
	}
	.list {
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: 4px;
		font-family: var(--sans);
		font-size: 0.88rem;
	}
	details + details {
		border-top: 1px solid var(--line);
	}
	summary {
		cursor: pointer;
		padding: 16px 20px;
	}
	.name {
		font-size: 0.96rem;
		font-weight: 600;
		margin-right: 12px;
	}
	.facts {
		color: var(--muted);
	}
	.body {
		padding: 0 20px 18px;
	}
	dl {
		display: grid;
		grid-template-columns: max-content 1fr;
		gap: 4px 20px;
		margin: 0;
	}
	dt {
		color: var(--muted);
	}
	dd {
		margin: 0;
		white-space: pre-line;
	}
	.edit {
		display: flex;
		gap: 20px;
		margin: 12px 0 16px;
	}
	table {
		width: 100%;
		border-collapse: collapse;
	}
	th,
	td {
		padding: 8px 12px 8px 0;
		border-top: 1px solid var(--line);
		text-align: left;
		vertical-align: top;
	}
	th {
		font-size: 0.8rem;
		color: var(--muted);
	}
	.num {
		padding-right: 0;
		padding-left: 12px;
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
</style>
