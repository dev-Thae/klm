<script>
	// Ek-1 / Form-1: one application for the bandrols of any number of books.
	import { loadPublisherInfo } from '$lib/admin/storage.js';
	import { listMatbaas, recordJobs } from '$lib/admin/matbaa.js';
	import { today, formatDate, upper, upperTitle } from '$lib/admin/belge.js';
	import PublisherInfo from '$lib/admin/PublisherInfo.svelte';
	import PrintSheet from '$lib/admin/PrintSheet.svelte';
	import Fill from '$lib/admin/Fill.svelte';
	import MatbaaDialog from '$lib/admin/MatbaaDialog.svelte';

	let { data } = $props();

	const saved = listMatbaas();
	let matbaas = $state.raw(saved);
	let info = $state(loadPublisherInfo());
	let date = $state(today());
	// start from the matbaa used last
	let rows = $state([blankRow(saved[0]?.last ? saved[0].name : '')]);
	let error = $state('');

	let dialog;
	/** the row waiting for the matbaa being added in the dialog */
	let dialogRow;

	let total = $derived(rows.reduce((sum, row) => sum + (row.adet ?? 0), 0));

	function blankRow(matbaa) {
		return { eser: '', matbaa, adet: null };
	}

	function addRow() {
		rows.push(blankRow(rows.at(-1).matbaa));
	}

	function addMatbaa(row) {
		dialogRow = row;
		dialog.open();
	}

	function matbaaAdded(name) {
		matbaas = listMatbaas();
		dialogRow.matbaa = name;
	}

	const contactOf = (name) => {
		const matbaa = matbaas.find((m) => m.name === name);
		return [matbaa?.telefon, matbaa?.eposta, matbaa?.adres].filter(Boolean).join(' · ');
	};

	function print(event) {
		event.preventDefault();
		const recorded = recordJobs(
			rows.map((row) => ({
				tarih: date,
				matbaa: row.matbaa,
				eser: row.eser.trim(),
				adet: row.adet
			}))
		);
		error = recorded ? '' : 'Belge yazdırılabilir, ancak tarayıcı matbaa kaydını saklayamadı.';
		window.print();
	}
</script>

<svelte:head>
	<!-- browsers suggest the title as the PDF's file name -->
	<title>Başvuru Dilekçesi {formatDate(date)}</title>
</svelte:head>

<div class="no-print">
	<h1>Başvuru dilekçesi</h1>
	<p class="hint">
		Ek-1 Form-1, bandrol başvurusu. Başvurulacak kitapları ekleyin; belge aşağıda oluşur.
	</p>

	<form class="doc-form" onsubmit={print}>
		<PublisherInfo bind:info />

		<datalist id="yayinlar">
			{#each data.catalog as book, i (i)}<option value={book.title}></option>{/each}
		</datalist>

		{#each rows as row, i (row)}
			<div class="row">
				<span class="no">{i + 1}</span>
				<label>
					Eser *
					<input
						required
						list="yayinlar"
						autocomplete="off"
						placeholder="Katalogdan seçin veya yazın"
						bind:value={row.eser}
					/>
				</label>
				<div class="matbaa">
					<label>
						Matbaa *
						<select required bind:value={row.matbaa}>
							<option value="" disabled>Seçin</option>
							{#each matbaas as matbaa (matbaa.name)}
								<option value={matbaa.name}>{matbaa.name}</option>
							{/each}
						</select>
					</label>
					{#if contactOf(row.matbaa)}<p class="hint">{contactOf(row.matbaa)}</p>{/if}
					<button class="link" type="button" onclick={() => addMatbaa(row)}>+ Yeni matbaa</button>
				</div>
				<label>
					Adet *
					<input required type="number" min="1" step="1" bind:value={row.adet} />
				</label>
				<button
					class="link remove"
					type="button"
					aria-label={`${i + 1}. kitabı çıkar`}
					disabled={rows.length === 1}
					onclick={() => rows.splice(i, 1)}
				>
					Çıkar
				</button>
			</div>
		{/each}

		<div class="actions">
			<button class="btn btn-ghost" type="button" onclick={addRow}>+ Kitap ekle</button>
			<label class="date">
				Tarih
				<input type="date" bind:value={date} />
			</label>
			<button class="btn btn-primary" type="submit">Yazdır / PDF kaydet</button>
			<p class="hint">{rows.length} çeşit eser, toplam {total} adet</p>
		</div>
		{#if error}<p class="status error" role="alert">{error}</p>{/if}
	</form>

	<MatbaaDialog bind:this={dialog} onsaved={matbaaAdded} />
</div>

<PrintSheet>
	<div class="doc">
		<p class="form-no">Ek-1: Form-1</p>
		<p class="title">BAŞVURU DİLEKÇESİ</p>
		<p class="subtitle">(DOĞRUDAN BAŞVURULAR İÇİN)</p>

		<table>
			<thead>
				<tr><th>No</th><th>Eser</th><th>Matbaa</th><th>Adet</th></tr>
			</thead>
			<tbody>
				{#each rows as row, i (row)}
					<tr>
						<td class="num">{i + 1}</td>
						<td>{upperTitle(data.catalog, row.eser)}</td>
						<td>{upper(row.matbaa)}</td>
						<td>{row.adet}</td>
					</tr>
				{/each}
			</tbody>
		</table>

		<div class="petition">
			<p class="to">YAYIMCI MESLEK BİRLİKLERİ FEDERASYONU’NA</p>
			<p class="request">
				Yukarıda dökümü verilen {rows.length} çeşit esere ilişkin toplam {total} adet süreli olmayan
				yayın bandrolünün kargo ile teslim edilmesi için gereğini diler, kargo giderlerinin tarafımızdan
				karşılanacağını beyan ederiz.
			</p>

			<div class="signature">
				<p class="line"><span>Tarih</span><span>: <Fill value={formatDate(date)} /></span></p>
				<p class="line strong"><span>İmza Yetkilisi*</span><span>: <Fill value={info.sahip} /></span></p>
				<div class="line stamp">
					<span>Kaşe ve İmza</span>
					<span>:</span>
					{#if info.kase}<img src={info.kase} alt="Kaşe ve imza" />{/if}
				</div>

				<p class="line wide">
					<span>Talep Sahibi (Şahıs Adı veya Ticari Ünvanı)</span>
					<span>: KLM YAYINLARI - <Fill value={upper(info.sahip)} /></span>
				</p>
				<p class="line wide">
					<strong>Bandrolü Teslim Alacak Kişi**</strong>
					<span>: <Fill value={info.teslimAlacak} width="60mm" /></span>
				</p>

				<p class="notes">
					<span>*</span><span>Kurumu resmi olarak temsile yetkili kişi</span>
					<span>**</span>
					<span>Kurumu resmi olarak temsile yetkili kişi yada vekaletname ile yetkilendirilen vekil</span>
				</p>
			</div>
		</div>
	</div>
</PrintSheet>

<style>
	.row {
		display: grid;
		grid-template-columns: 20px minmax(0, 1.4fr) minmax(0, 1.2fr) 110px auto;
		gap: 12px;
		align-items: start;
		margin-bottom: 14px;
		font-family: var(--sans);
		font-size: 0.82rem;
	}
	/* level with the inputs, below their labels */
	.row .no,
	.row .remove {
		padding-top: 34px;
	}
	.row .no {
		color: var(--muted);
	}
	.matbaa .hint {
		margin-top: 4px;
	}
	.matbaa .link {
		margin-top: 6px;
	}
	.row .remove[disabled] {
		visibility: hidden;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: 12px 20px;
		margin-top: 20px;
	}
	.actions .hint {
		padding-bottom: 12px;
	}
	@media (max-width: 760px) {
		.row {
			grid-template-columns: 20px minmax(0, 1fr) auto;
			padding-bottom: 14px;
			border-bottom: 1px solid var(--line);
		}
		.row > label,
		.matbaa {
			grid-column: 2;
		}
		.row .remove {
			grid-column: 3;
			grid-row: 1;
		}
	}

	/* the document */
	.doc {
		padding-top: 4mm;
	}
	.form-no,
	.title,
	.subtitle {
		color: #7f7f7f;
	}
	.form-no,
	.title {
		font-size: 14pt;
		font-weight: 700;
	}
	.title,
	.subtitle,
	.to {
		text-align: center;
	}
	table {
		/* starts a little left of the text, as on the original form */
		width: calc(100% + 5mm);
		margin: 7mm 0 8mm -5mm;
		border-collapse: collapse;
		table-layout: fixed;
	}
	th,
	td {
		border: 1px solid #000;
		padding: 1mm 1.5mm;
		overflow-wrap: anywhere;
	}
	th {
		height: 8.5mm;
	}
	td {
		height: 10mm;
		text-align: left;
	}
	th:nth-child(1) {
		width: 11mm;
	}
	th:nth-child(3) {
		width: 54mm;
	}
	th:nth-child(4) {
		width: 30mm;
	}
	.num {
		text-align: right;
	}
	.to {
		font-weight: 700;
		font-style: italic;
		margin-bottom: 2mm;
	}
	.request {
		font-style: italic;
	}
	.signature {
		margin-top: 10mm;
	}
	.line {
		display: grid;
		grid-template-columns: 28mm 1fr;
		margin-bottom: 2.5mm;
	}
	.line.strong {
		font-weight: 700;
	}
	.line.stamp {
		grid-template-columns: 28mm 12mm 1fr;
		min-height: 42mm;
		margin: 7mm 0 4mm;
	}
	.stamp img {
		max-width: 60mm;
		max-height: 40mm;
	}
	.line.wide {
		grid-template-columns: 82mm 1fr;
		margin-bottom: 9mm;
	}
	.notes {
		display: grid;
		grid-template-columns: 5mm 1fr;
		margin-top: 14mm;
	}
	@media print {
		/* the request and its signature must share a page */
		tr,
		.petition {
			break-inside: avoid;
		}
	}
</style>
