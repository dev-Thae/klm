<script>
	// Admin pages: not linked anywhere and marked noindex. Hiding them is only a
	// courtesy — the real protection is that every change is a GitHub commit
	// that needs the admin's own access token (see $lib/admin/github.js).
	import { onMount, setContext } from 'svelte';
	import { page } from '$app/state';
	import { base } from '$app/paths';
	import { REPO } from '$lib/data/site.js';
	import { createRepoClient, describeError } from '$lib/admin/github.js';
	import { loadToken, saveToken, forgetToken, forgetPublisherInfo } from '$lib/admin/storage.js';

	let { children } = $props();

	const pages = [
		{ href: `${base}/yonetim`, label: 'Kitaplar' },
		{ href: `${base}/yonetim/basvuru-dilekcesi`, label: 'Başvuru dilekçesi' },
		{ href: `${base}/yonetim/izin-belgesi`, label: 'İzin belgesi' },
		{ href: `${base}/yonetim/matbaalar`, label: 'Matbaalar' }
	];

	let tokenInput = $state('');
	let remember = $state(false);
	let checking = $state(false);
	let loginError = $state('');
	/** { client, login } once signed in; the pages below only render then */
	let session = $state.raw(null);

	setContext('yonetim', {
		get client() {
			return session?.client;
		}
	});

	onMount(() => {
		const saved = loadToken();
		if (saved) signIn(saved, { store: false });
	});

	async function signIn(token, { store = true } = {}) {
		checking = true;
		loginError = '';
		try {
			const client = createRepoClient(token);
			const { login, canPush } = await client.verify();
			if (!canPush)
				throw new Error(`${login} hesabının ${REPO.owner}/${REPO.name} deposuna yazma yetkisi yok.`);
			if (store) saveToken(token, remember);
			session = { client, login };
			tokenInput = '';
		} catch (err) {
			// keep a saved token through a network blip; drop it on any real refusal
			if (!(err instanceof TypeError)) forgetToken();
			loginError = describeError(err);
		} finally {
			checking = false;
		}
	}

	function signOut() {
		forgetToken();
		forgetPublisherInfo();
		session = null;
	}
</script>

<svelte:head>
	{#if !session}<title>Yönetim — KLM Yayınları</title>{/if}
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<section class="admin">
	<div class="wrap">
		{#if !session}
			<div class="login">
				<span class="eyebrow">Yönetim</span>
				<h1>Giriş</h1>
				<p class="hint">
					Bu sayfa yalnızca yayınevi yöneticileri içindir. Giriş için <code>{REPO.owner}/{REPO.name}</code>
					deposuna yazma izni olan bir GitHub erişim anahtarı gerekir.
				</p>
				<form
					onsubmit={(e) => {
						e.preventDefault();
						signIn(tokenInput.trim());
					}}
				>
					<label>
						GitHub erişim anahtarı
						<input
							type="password"
							required
							autocomplete="off"
							spellcheck="false"
							placeholder="github_pat_…"
							bind:value={tokenInput}
						/>
					</label>
					<label class="check">
						<input type="checkbox" bind:checked={remember} />
						Bu cihazda hatırla <span class="hint">(yalnızca kişisel cihazlarda)</span>
					</label>
					<button class="btn btn-primary" type="submit" disabled={checking}>
						{checking ? 'Kontrol ediliyor…' : 'Giriş yap'}
					</button>
				</form>
				{#if loginError}<p class="status error" role="alert">{loginError}</p>{/if}

				<details>
					<summary>Anahtar nasıl oluşturulur?</summary>
					<ol>
						<li>
							GitHub'da
							<a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">
								yeni bir fine-grained token
							</a>
							oluşturma sayfasını açın.
						</li>
						<li>
							<strong>Repository access</strong>: “Only select repositories” →
							<code>{REPO.owner}/{REPO.name}</code>.
						</li>
						<li>
							<strong>Repository permissions</strong> → <strong>Contents: Read and write</strong>.
							Başka izin vermeyin.
						</li>
						<li>Bir son kullanma tarihi seçin, anahtarı oluşturun ve buraya yapıştırın.</li>
					</ol>
					<p class="hint">
						Anahtar yalnızca bu tarayıcıda saklanır ve yalnızca GitHub'a gönderilir. Anahtar
						sızarsa GitHub ayarlarından silmeniz yeterlidir.
					</p>
				</details>
			</div>
		{:else}
			<div class="admin-head no-print">
				<nav aria-label="Yönetim">
					{#each pages as item (item.href)}
						<a href={item.href} aria-current={page.url.pathname === item.href ? 'page' : undefined}>
							{item.label}
						</a>
					{/each}
				</nav>
				<p class="who">
					<strong>{session.login}</strong> olarak giriş yapıldı ·
					<button class="link" type="button" onclick={signOut}>Çıkış</button>
				</p>
			</div>
			{@render children()}
		{/if}
	</div>
</section>

<style>
	.admin {
		padding: 56px 0 96px;
	}
	.admin :global(h1) {
		margin: 10px 0 12px;
		font-size: clamp(1.8rem, 3.6vw, 2.4rem);
		font-weight: 500;
	}

	.login {
		max-width: 520px;
	}
	.login form {
		display: flex;
		flex-direction: column;
		gap: 14px;
		margin: 24px 0 16px;
	}
	.login form .btn {
		align-self: flex-start;
	}
	.login details {
		margin-top: 28px;
		font-family: var(--sans);
		font-size: 0.88rem;
	}
	.login summary {
		cursor: pointer;
		font-weight: 600;
		color: var(--lacivert);
	}
	.login ol {
		padding-left: 20px;
		line-height: 1.6;
	}

	.admin-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 12px 24px;
		margin-bottom: 28px;
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
		font-family: var(--sans);
		font-size: 0.88rem;
		font-weight: 600;
	}
	nav a {
		color: var(--muted);
		text-decoration: none;
		padding: 8px 14px;
		border: 1px solid var(--line);
		border-radius: 999px;
	}
	nav a:hover,
	nav a[aria-current='page'] {
		color: var(--ink);
		background: var(--gold-soft);
	}
	nav a[aria-current='page'] {
		border-color: var(--gold);
	}
	.who {
		margin: 0;
		font-family: var(--sans);
		font-size: 0.86rem;
		color: var(--muted);
	}

	/* the form above a document preview */
	.admin :global(.doc-form) {
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: 4px;
		padding: 24px;
		margin-top: 20px;
	}

	/* form controls, shared with every page and component below */
	.admin :global(label) {
		display: flex;
		flex-direction: column;
		gap: 4px;
		font-family: var(--sans);
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--muted);
	}
	.admin :global(label.check) {
		flex-direction: row;
		align-items: center;
		gap: 8px;
	}
	.admin :global(:is(input:not([type='checkbox']):not([type='file']), select, textarea)) {
		font-family: var(--sans);
		font-size: 0.92rem;
		font-weight: 400;
		color: var(--ink);
		background: var(--paper);
		border: 1px solid var(--line);
		border-radius: 3px;
		padding: 8px 10px;
		width: 100%;
	}
	.admin :global(textarea) {
		resize: vertical;
	}
	.admin :global(.hint) {
		margin: 0;
		font-family: var(--sans);
		font-size: 0.8rem;
		font-weight: 400;
		color: var(--muted);
	}
	.admin :global(.link) {
		font: inherit;
		cursor: pointer;
		background: none;
		border: 0;
		padding: 0;
		color: var(--lacivert);
		text-decoration: underline;
	}
	.admin :global(.status) {
		margin: 0;
		font-family: var(--sans);
		font-size: 0.88rem;
		border-radius: 3px;
		padding: 8px 12px;
	}
	.admin :global(.status.done) {
		background: color-mix(in srgb, var(--c-sosyal) 14%, transparent);
		color: var(--ink);
	}
	.admin :global(.status.error) {
		background: color-mix(in srgb, #b3261e 12%, transparent);
		color: var(--ink);
	}
	.admin :global(code) {
		font-size: 0.86em;
	}
</style>
