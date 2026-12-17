<script>
	import { untrack } from 'svelte';
	import { savePublisherInfo } from './storage.js';
	import { imageToJpegBase64 } from './files.js';

	/** info: see loadPublisherInfo() in storage.js */
	let { info = $bindable() } = $props();

	// open until filled in once; not reactive, or it would close while typing
	const startOpen = untrack(() => !info.sahip);
	let error = $state('');

	$effect(() => {
		if (!savePublisherInfo($state.snapshot(info)))
			error = 'Tarayıcı bu bilgileri saklayamadı; sayfa yenilenince yeniden girmeniz gerekir.';
	});

	async function pickStamp(event) {
		const input = event.currentTarget;
		const file = input.files?.[0];
		if (!file) return;
		error = '';
		try {
			info.kase = `data:image/jpeg;base64,${await imageToJpegBase64(file, 800, 0.9)}`;
		} catch (e) {
			error = 'Görsel açılamadı. JPG veya PNG bir dosya seçin.';
		}
		input.value = '';
	}
</script>

<details open={startOpen}>
	<summary>Yayınevi bilgileri</summary>
	<p class="hint">
		Bir kez doldurun; tüm belgelerde kullanılır. Yalnızca bu tarayıcıda saklanır, siteye veya
		GitHub'a gönderilmez ve çıkış yaptığınızda silinir.
	</p>
	<div class="fields">
		<label>
			Yayınevi sahibi / imza yetkilisi
			<input placeholder="Ad SOYAD" bind:value={info.sahip} />
		</label>
		<label>
			Bandrolü teslim alacak kişi
			<input placeholder="Ad SOYAD" bind:value={info.teslimAlacak} />
		</label>
		<label class="wide">
			Yayınevi adresi
			<input bind:value={info.adres} />
		</label>
		<div class="wide stamp">
			<label>
				Kaşe ve imza görseli <span class="hint">isteğe bağlı; yoksa belgede yeri boş kalır</span>
				<input type="file" accept="image/jpeg,image/png,image/webp" onchange={pickStamp} />
			</label>
			{#if info.kase}
				<img src={info.kase} alt="Kaşe ve imza" />
				<button class="link" type="button" onclick={() => (info.kase = '')}>Görseli kaldır</button>
			{/if}
		</div>
	</div>
	{#if error}<p class="status error" role="alert">{error}</p>{/if}
</details>

<style>
	details {
		margin-bottom: 24px;
		padding-bottom: 20px;
		border-bottom: 1px solid var(--line);
	}
	summary {
		cursor: pointer;
		font-family: var(--sans);
		font-size: 0.92rem;
		font-weight: 600;
		color: var(--lacivert);
	}
	details[open] summary {
		margin-bottom: 8px;
	}
	.fields {
		margin-top: 16px;
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 16px 20px;
	}
	.wide {
		grid-column: 1 / -1;
	}
	.stamp {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 20px;
		font-family: var(--sans);
		font-size: 0.8rem;
	}
	.stamp img {
		max-height: 72px;
		background: #fff;
		border: 1px solid var(--line);
	}
	.status {
		margin-top: 16px;
	}
	@media (max-width: 760px) {
		.fields {
			grid-template-columns: 1fr;
		}
	}
</style>
