<script>
	/**
	 * An A4 page: a live preview on screen, and the only thing left on paper
	 * when the page is printed or saved as PDF. Mark everything else on the
	 * page with class="no-print".
	 */
	let { children } = $props();
</script>

<div class="scroller">
	<article class="sheet" aria-label="Belge önizlemesi">
		{@render children()}
	</article>
</div>

<style>
	.scroller {
		overflow-x: auto;
		margin-top: 28px;
		padding-bottom: 12px;
	}
	/* always ink on white, whatever the site theme */
	.sheet {
		width: 210mm;
		min-height: 297mm;
		margin: 0 auto;
		padding: 20mm 20mm 15mm;
		background: #fff;
		color: #000;
		color-scheme: light;
		border: 1px solid var(--line);
		font-family: Calibri, Carlito, 'Segoe UI', Arial, sans-serif;
		font-size: 11.5pt;
		line-height: 1.35;
	}
	/* zero specificity, so each document's own spacing wins */
	:global(:where(.sheet p)) {
		margin: 0;
	}

	/* No page margin, so browsers have nowhere to print the URL and date; the
	   sheet's own padding is the margin, repeated on every page by "clone". */
	@page belge {
		size: A4;
		margin: 0;
	}
	@media print {
		:global(body:has(.sheet)) {
			background: #fff;
		}
		:global(body:has(.sheet) :is(header.site, footer.site, .no-print)) {
			display: none;
		}
		:global(body:has(.sheet) :is(.admin, .admin > .wrap)) {
			max-width: none;
			margin: 0;
			padding: 0;
		}
		.scroller {
			overflow: visible;
			margin: 0;
			padding: 0;
		}
		.sheet {
			page: belge;
			print-color-adjust: exact;
			width: auto;
			min-height: 0;
			border: 0;
			-webkit-box-decoration-break: clone;
			box-decoration-break: clone;
		}
	}
</style>
