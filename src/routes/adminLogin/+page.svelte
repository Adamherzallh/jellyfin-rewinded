<script lang="ts">
  import { goto } from "$app/navigation";
  import JellyfinRewindLogo from "$lib/components/JellyfinRewindLogo.svelte";
  import { onMount } from "svelte";

  onMount(() => {
    goto("/login");
  });
</script>

<div class="mx-auto flex max-w-xl flex-col items-center gap-6 p-6 text-center">
  <JellyfinRewindLogo />
  <p>Sign in with your Jellyfin account. An administrator account is not required.</p>
</div>
