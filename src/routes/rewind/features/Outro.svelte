<script lang="ts">
  import type { FeatureProps } from "$lib/types";
  import {
    rewindReport,
    rewindReportSaveError,
    year,
  } from "$lib/globals";
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { reset } from "$lib/jellyfin/queries/local/processing/functions";
  import JellyfinRewindLogo from "$lib/components/JellyfinRewindLogo.svelte";
  import Modal from "$lib/components/Modal.svelte";
  import jellyfin from "$lib/jellyfin";
  import { saveRewindReport } from "$lib/utility/rewindReportStorage";

  const { informationSource, rankingMetric, extraFeatures }: FeatureProps =
    $props();

  let retryingSave = $state(false);

  async function retrySave() {
    retryingSave = true;
    try {
      await saveRewindReport(
        $rewindReport.jellyfinRewindReport,
        jellyfin.header ?? "",
      );
      rewindReportSaveError.set(undefined);
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : "Could not save your Rewind report on the server.";
      console.error("Could not save the Rewind report:", error);
      rewindReportSaveError.set(message);
    } finally {
      retryingSave = false;
    }
  }
  function close(logout: boolean = false) {
    if (logout) {
      jellyfin.terminateSession();
    }
    reset().then(() => {
      goto("/welcome");
    });
  }

  export function onEnter() {
  }
  export function onExit() {
  }

  let closeModalOpen = $state(false);

  onMount(() => {});
</script>

<div class="p-4 pt-10">
  <h2
    class="text-[1.65rem] leading-8 text-center mt-4 font-semibold text-gray-100"
  >
    That was
  </h2>

  <div class="mt-4 w-full flex flex-col items-center">
    <JellyfinRewindLogo />
  </div>

  <div
    class="flex flex-col gap-3 text-lg font-medium leading-6 text-gray-400 mt-8 w-5/6 mx-auto"
  >
    <p class="">
      Thank you so much for checking it out, I hope you had fun and saw some
      interesting stats!
    </p>
    <p class="">Your report is saved automatically.</p>
  </div>
  {#if $rewindReportSaveError}
    <div class="warning mt-4 mx-auto w-5/6 text-center">
      <p>Could not save your report to the server: {$rewindReportSaveError}</p>
      <button
        class="px-4 py-2 mt-3 rounded-xl bg-[#00A4DC] text-white font-semibold disabled:opacity-50"
        onclick={retrySave}
        disabled={retryingSave}
      >
        {retryingSave ? "Saving..." : "Retry saving report"}
      </button>
    </div>
  {:else}
    <p class="mt-4 text-center text-sm text-gray-400">
      Your {$rewindReport.jellyfinRewindReport.year} report is stored separately
      and will be available for next year's Rewind.
    </p>
  {/if}

  <div
    class="flex flex-col gap-4 text-lg font-medium leading-6 text-gray-500 text-gray-400 mt-3 w-5/6 mx-auto text-center"
  >
    <p class="">
      and it will be used to show you more insights next year.
    </p>
    <p class="">
      We'd love to hear your feedback on <a
        class="text-[#00A4DC] hover:text-[#0085B2]"
        href="https://github.com/Chaphasilor/jellyfin-rewind/issues"
        target="_blank"
        onclick={(event) => event.stopPropagation()}
      >GitHub</a>!<br />Feel free to leave suggestions or report bugs :)
    </p>
    <p>
      See you next year!<br>
      <span class="italic right-0 bottom-0">
        - Chaphasilor, Floschy, 1hitsong, and all other contributors
      </span>
    </p>
  </div>
</div>

<Modal open={closeModalOpen}>
  <h1>Thanks for checking out the {year} rewind!</h1>
  {#if $rewindReportSaveError}
    <p>Your report still needs to be saved to the server.</p>
    <button onclick={retrySave} disabled={retryingSave}>
      {retryingSave ? "Saving..." : "Retry saving report"}
    </button>
  {:else}
    <p>Your {year} Rewind report is safely stored on the server.</p>
  {/if}
  <br>
  <br>
  <br>
  <button onclick={() => closeModalOpen = false}>Dont Close</button>
  <br>
  <br>
  <button onclick={() => close()}>Close</button>
  <button onclick={() => close(true)}>Close & Logout</button>
</Modal>
