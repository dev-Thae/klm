<script>
	/** A value on a document, or a dotted line to complete by hand when it's empty. */
	let { value, width = '40mm' } = $props();
</script>

{#if value}{value}{:else}<span class="blank" style:width></span>{/if}

<style>
	.blank {
		display: inline-block;
		max-width: 100%;
		height: 1em;
		border-bottom: 1px dotted #000;
	}
</style>
