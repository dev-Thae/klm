<script>
	import { saveMatbaa } from './matbaa.js';

	/** onsaved(name): called after the matbaa is stored. Render outside other forms. */
	let { onsaved } = $props();

	let dialog;
	let oldName = $state(null);
	let f = $state(fields());
	let error = $state('');

	function fields({ name = '', telefon = '', eposta = '', adres = '', notlar = '' } = {}) {
		return { name, telefon, eposta, adres, notlar };
	}

	/** Without an argument: a new matbaa; otherwise edits the given one. */
	export function open(matbaa = null) {
		oldName = matbaa?.name ?? null;
		f = fields(matbaa ?? {});
		error = '';
		dialog.showModal();
	}

	function submit(event) {
		event.preventDefault();
		try {
			const name = saveMatbaa($state.snapshot(f), oldName);
			dialog.close();
			onsaved(name);
		} catch (err) {
			error = err.message;
		}
	}
</script>

<dialog bind:this={dialog} class="no-print" aria-labelledby="matbaa-dialog-title">
	<form onsubmit={submit}>
		<h2 id="matbaa-dialog-title">{oldName === null ? 'Yeni matbaa' : 'Matbaayı düzenle'}</h2>
		<label>
			Ad *
			<input required autocomplete="off" placeholder="Yetkili adı - Matbaa adı" bind:value={f.name} />
			<span class="hint">Dilekçede bu şekilde yazılır. Diğer alanlar isteğe bağlıdır.</span>
		</label>
		<div class="pair">
			<label>
				Telefon
				<input type="tel" autocomplete="off" bind:value={f.telefon} />
			</label>
			<label>
				E-posta
				<input type="email" autocomplete="off" bind:value={f.eposta} />
			</label>
		</div>
		<label>
			Adres
			<textarea rows="2" bind:value={f.adres}></textarea>
		</label>
		<label>
			Notlar
			<textarea rows="2" placeholder="Fiyat, çalışma koşulları…" bind:value={f.notlar}></textarea>
		</label>
		{#if error}<p class="status error" role="alert">{error}</p>{/if}
		<div class="actions">
			<button class="btn btn-primary" type="submit">Kaydet</button>
			<button class="btn btn-ghost" type="button" onclick={() => dialog.close()}>Vazgeç</button>
		</div>
	</form>
</dialog>

<style>
	dialog {
		width: min(540px, calc(100vw - 32px));
		padding: 24px;
		background: var(--surface);
		color: var(--ink);
		border: 1px solid var(--line);
		border-radius: 4px;
		box-shadow: var(--shadow-hover);
	}
	dialog::backdrop {
		background: rgba(18, 25, 39, 0.5);
	}
	form {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	h2 {
		margin: 0;
		font-size: 1.4rem;
		font-weight: 500;
	}
	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
		gap: 16px;
	}
	.actions {
		display: flex;
		gap: 12px;
	}
</style>
