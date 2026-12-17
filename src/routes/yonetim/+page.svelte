<script>
	import { getContext } from 'svelte';
	import { REPO } from '$lib/data/site.js';
	import BookForm from '$lib/admin/BookForm.svelte';
	import SecondhandList from '$lib/admin/SecondhandList.svelte';

	let { data } = $props();

	/** { client }, set by +layout.svelte once signed in */
	const admin = getContext('yonetim');

	let tab = $state('yayin');

	let tempIdsTaken = 0;
	function newTempId() {
		return `temp-${data.nextTempId + tempIdsTaken++}`;
	}
</script>

<svelte:head>
	<title>Yönetim — KLM Yayınları</title>
</svelte:head>

<h1>Kitap ekle</h1>
<p class="hint">
	Her kayıt depoya işlenir ve site birkaç dakika içinde yeniden yayımlanır.
	<a href={`https://github.com/${REPO.owner}/${REPO.name}/actions`} target="_blank" rel="noopener">
		Yayın durumunu izleyin ↗
	</a>
</p>

<div class="tabs" role="tablist">
	<button role="tab" aria-selected={tab === 'yayin'} onclick={() => (tab = 'yayin')}>
		Yayın ekle
	</button>
	<button role="tab" aria-selected={tab === 'ikinci-el'} onclick={() => (tab = 'ikinci-el')}>
		İkinci el kitap ekle
	</button>
	<button role="tab" aria-selected={tab === 'liste'} onclick={() => (tab = 'liste')}>
		Mağazadaki kitaplar
	</button>
</div>

<div class="panel" role="tabpanel">
	{#if tab === 'yayin'}
		<BookForm kind="yayin" client={admin.client} {newTempId} knownIsbns={data.isbns} />
	{:else if tab === 'ikinci-el'}
		<BookForm kind="ikinci-el" client={admin.client} />
	{:else}
		<SecondhandList client={admin.client} titles={data.secondhandTitles} />
	{/if}
</div>

<style>
	.tabs {
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
		margin: 28px 0 0;
		border-bottom: 1px solid var(--line);
	}
	.tabs button {
		font-family: var(--sans);
		font-size: 0.88rem;
		font-weight: 600;
		cursor: pointer;
		background: none;
		color: var(--muted);
		border: 0;
		border-bottom: 2px solid transparent;
		padding: 10px 14px;
		margin-bottom: -1px;
	}
	.tabs button:hover {
		color: var(--ink);
	}
	.tabs button[aria-selected='true'] {
		color: var(--ink);
		border-bottom-color: var(--gold);
	}
	.panel {
		background: var(--surface);
		border: 1px solid var(--line);
		border-top: 0;
		border-radius: 0 0 4px 4px;
		padding: 28px 24px;
	}
</style>
