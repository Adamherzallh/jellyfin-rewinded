import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { PageServerLoad } from "./$types";
import { parseRewindFeatureConfig } from "$lib/rewindFeatureConfig";

export const load: PageServerLoad = async () => {
  const configPath = resolve(process.cwd(), "rewind-features.json");
  const contents = await readFile(configPath, "utf8");
  let config: unknown;
  try {
    config = JSON.parse(contents);
  } catch (error) {
    throw new Error("rewind-features.json must contain valid JSON.", {
      cause: error,
    });
  }

  return { rewindFeatureConfig: parseRewindFeatureConfig(config) };
};
