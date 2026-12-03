import type { FullRewindReport, LightRewindReport, RewindReport } from "$lib/types";
import { importRewindReport } from "$lib/utility/oldReportDelta";

async function getErrorMessage(response: Response, fallback: string) {
  const result: unknown = await response.json().catch(() => undefined);
  if (
    result && typeof result === "object" && "error" in result &&
    typeof result.error === "string"
  ) {
    return result.error;
  }
  return `${fallback} (${response.status}).`;
}

export async function saveRewindReport(
  report: RewindReport["jellyfinRewindReport"],
  authorization: string,
) {
  const response = await fetch("/api/rewind-reports", {
    method: "PUT",
    headers: {
      Authorization: authorization,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(report),
  });
  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "Saving the report failed"));
  }
}

export async function loadPreviousRewindReport(
  reportYear: number,
  authorization: string,
): Promise<FullRewindReport | LightRewindReport | undefined> {
  const response = await fetch(
    `/api/rewind-reports?year=${encodeURIComponent(reportYear)}`,
    { headers: { Authorization: authorization } },
  );
  if (response.status === 404) return undefined;
  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response, "Loading the saved report failed"),
    );
  }
  return await importRewindReport(await response.blob());
}
