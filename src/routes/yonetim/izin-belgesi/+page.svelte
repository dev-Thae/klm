<script>
	// Ek-3 / Form-3: the author's permission, one document per book.
	import { loadPublisherInfo } from '$lib/admin/storage.js';
	import { today, formatDate, findBook, upperTitle } from '$lib/admin/belge.js';
	import PublisherInfo from '$lib/admin/PublisherInfo.svelte';
	import PrintSheet from '$lib/admin/PrintSheet.svelte';
	import Fill from '$lib/admin/Fill.svelte';

	let { data } = $props();

	let info = $state(loadPublisherInfo());
	let f = $state({
		eser: '',
		yazar: '',
		adres: '',
		// personal data: never saved anywhere, gone when the page is left
		tcKimlik: '',
		adet: null,
		tarih: today(),
		ekHukumler: ''
	});

	/** tur: 'suresiz' | 'sureli' (with sure) | 'bos' (left for filling in by hand) */
	let rights = $state(
		[
			{ name: 'Çoğaltma Hakkı', count: '- Çoğaltım Adeti' },
			{ name: 'Yayma Hakkı', count: '- Yayma Adeti' },
			{ name: 'İşleme Hakkı' },
			{ name: 'Temsil Hakkı' },
			{
				name: 'İşaret, Ses, ve/veya Görüntü Nakline Yarayan Araçlarla Umuma İletim Hakkı',
				short: 'Umuma İletim Hakkı'
			}
		].map((right) => ({ ...right, tur: 'suresiz', sure: '' }))
	);

	let title = $derived(upperTitle(data.catalog, f.eser));
	let bookAuthors = $derived(findBook(data.catalog, f.eser)?.authors ?? []);

	function fillAuthor() {
		if (bookAuthors.length) f.yazar = bookAuthors[0];
	}
</script>

<svelte:head>
	<!-- browsers suggest the title as the PDF's file name -->
	<title>İzin Belgesi {title}</title>
</svelte:head>

<div class="no-print">
	<h1>İzin belgesi</h1>
	<p class="hint">
		Ek-3 Form-3, mali hakların kullanımına ilişkin izin. Her kitap için ayrı düzenlenir. Boş
		bıraktığınız alanlar belgede elle doldurulmak üzere noktalı çizgi olur.
	</p>

	<form
		class="doc-form"
		onsubmit={(e) => {
			e.preventDefault();
			window.print();
		}}
	>
		<PublisherInfo bind:info />

		<datalist id="yayinlar">
			{#each data.catalog as book, i (i)}<option value={book.title}></option>{/each}
		</datalist>
		<datalist id="yazarlar">
			{#each bookAuthors as name, i (i)}<option value={name}></option>{/each}
		</datalist>

		<div class="fields">
			<label class="wide">
				Eser *
				<input
					required
					list="yayinlar"
					autocomplete="off"
					placeholder="Katalogdan seçin veya yazın"
					bind:value={f.eser}
					onchange={fillAuthor}
				/>
			</label>
			<label>
				Eser sahibi (yazar) *
				<input required list="yazarlar" autocomplete="off" bind:value={f.yazar} />
				{#if bookAuthors.length > 1}
					<span class="hint">
						Bu kitapta {bookAuthors.length} isim kayıtlı. Belge tek kişiliktir; diğerleri için adı
						değiştirip yeniden yazdırın.
					</span>
				{/if}
			</label>
			<label>
				Yazarın T.C. kimlik no
				<input
					inputmode="numeric"
					autocomplete="off"
					maxlength="11"
					pattern={'[0-9]{11}'}
					title="11 haneli numara"
					bind:value={f.tcKimlik}
				/>
				<span class="hint">Hiçbir yere kaydedilmez.</span>
			</label>
			<label class="wide">
				Yazarın adresi
				<input autocomplete="off" bind:value={f.adres} />
			</label>
			<label>
				Çoğaltım ve yayma adedi
				<input type="number" min="1" step="1" bind:value={f.adet} />
			</label>
			<label>
				Tarih
				<input type="date" bind:value={f.tarih} />
			</label>
		</div>

		<fieldset>
			<legend>Hakların süresi</legend>
			{#each rights as right (right.name)}
				<div class="right">
					<label>
						{right.short ?? right.name}
						<select bind:value={right.tur}>
							<option value="suresiz">Süresiz</option>
							<option value="sureli">Süreli</option>
							<option value="bos">Boş bırak</option>
						</select>
					</label>
					{#if right.tur === 'sureli'}
						<label>
							Süre
							<input required placeholder="5 yıl" bind:value={right.sure} />
						</label>
					{/if}
				</div>
			{/each}
		</fieldset>

		<label>
			Diğer sınırlamalar ve ek hükümler
			<textarea rows="2" bind:value={f.ekHukumler}></textarea>
		</label>

		<button class="btn btn-primary" type="submit">Yazdır / PDF kaydet</button>
	</form>
</div>

<PrintSheet>
	<p class="form-no">Ek-3: Form-3</p>
	<p class="title">MALİ HAKLARIN KULLANIMINA İLİŞKİN İZİN BELGESİ</p>

	<p><strong>Madde1-</strong></p>
	<p>
		İşbu Belge, kitap yazarı <Fill value={f.adres.trim()} width="95mm" /> adresinde mukim
		<Fill value={f.yazar.trim()} width="50mm" /> (ESER SAHİBİ – yazar olarak anılacaktır) ile
		<Fill value={info.adres.trim()} width="95mm" /> adresinde mukim
		<strong>klm yayınları - <Fill value={info.sahip.trim()} /></strong> (YAYINEVİ olarak anılacaktır)
		arasında aşağıda belirtilen hüküm ve şartları belirler.
	</p>
	<p><strong>Madde2- Konusu</strong></p>
	<p class="subject">
		ESER SAHİBİ’nin <strong><Fill value={title} width="80mm" /></strong> isimli eseri üzerinde sahip olduğu
		mali haklardan belirtilmiş olanları, işbu belgenin imza tarihinden itibaren geçerli olmak üzere ve
		belirtilen koşullarla YAYINEVİ’ne devretmesi olup buna ilişkin olarak verilen veya kısıtlanan hakları
		belirlemektedir.
	</p>

	{#each rights as right (right.name)}
		{#if right.count}
			<p class="right-name"><strong>{right.name}</strong></p>
			<p class="limit">Adet sınırlamasının olması halinde;</p>
		{/if}
		<div class="term">
			{#if right.count}
				<span>{right.count} <Fill value={f.adet} width="15mm" /></span>
			{:else}
				<strong>{right.name}</strong>
			{/if}
			<span>Süresi <Fill value={right.tur === 'sureli' ? right.sure : ''} width="15mm" /></span>
			<span>Süresiz {right.tur === 'suresiz' ? '√' : ''}</span>
		</div>
	{/each}

	<p class="extra">
		<strong>Mali hakların devrine ilişkin olarak getirilen diğer sınırlamalar ve ek hükümler:</strong>
		{f.ekHukumler}
	</p>

	<div class="closing">
		<p class="date"><strong>Tarih : <Fill value={formatDate(f.tarih)} width="30mm" /></strong></p>
		<table>
			<tbody>
				<tr>
					<td>
						<strong>Eser Sahibi/Eser Sahipleri</strong>
						<p class="signer"><strong>Yazar :</strong><span>{f.yazar}</span></p>
						<p class="signer">
							<strong>T.C. Kimlik No :</strong><span><Fill value={f.tcKimlik} width="38mm" /></span>
						</p>
					</td>
					<td class="sign"><strong>İmza</strong></td>
				</tr>
			</tbody>
		</table>
	</div>
</PrintSheet>

<style>
	.fields {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 16px 20px;
	}
	.wide {
		grid-column: 1 / -1;
	}
	fieldset {
		display: flex;
		flex-wrap: wrap;
		gap: 12px 20px;
		margin: 20px 0;
		padding: 14px 16px 16px;
		border: 1px solid var(--line);
		border-radius: 3px;
	}
	legend {
		padding: 0 6px;
		font-family: var(--sans);
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--muted);
	}
	.right {
		display: flex;
		gap: 8px;
	}
	.right input {
		width: 90px;
	}
	.btn {
		margin-top: 20px;
	}
	@media (max-width: 760px) {
		.fields {
			grid-template-columns: 1fr;
		}
	}

	/* the document */
	.form-no {
		font-size: 13pt;
	}
	.title {
		margin: 1mm 0 6mm;
		text-align: center;
		font-size: 13.5pt;
	}
	.subject {
		margin-top: 1.5mm;
	}
	.right-name {
		margin-top: 6mm;
	}
	.limit {
		margin: 2mm 0;
	}
	.term {
		display: grid;
		grid-template-columns: 75mm 50mm 1fr;
		margin-bottom: 2.5mm;
	}
	.term > strong {
		max-width: 70mm;
	}
	.extra {
		margin-top: 6mm;
		white-space: pre-line;
	}
	.extra strong {
		display: block;
	}
	.closing {
		margin-top: 3mm;
		break-inside: avoid;
	}
	.date {
		margin-left: 101mm;
	}
	table {
		width: 100%;
		margin-top: 2mm;
		border-collapse: collapse;
		table-layout: fixed;
	}
	td {
		height: 36mm;
		border: 1px solid #000;
		padding: 1mm 2mm;
		vertical-align: top;
	}
	.signer {
		display: flex;
		gap: 3mm;
		margin: 7mm 0 0 5mm;
	}
	.signer strong {
		white-space: nowrap;
	}
	.sign {
		text-align: center;
	}
</style>
