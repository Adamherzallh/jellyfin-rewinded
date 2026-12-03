import { json, type RequestHandler } from "@sveltejs/kit";
import {
  fetchAsJellyfinServer,
  getAuthenticatedUser,
  JellyfinProxyError,
} from "$lib/server/jellyfin";
import { PLAYBACK_REPORTING_PLUGIN_ID } from "$lib/jellyfin/constants";

interface PluginInfo {
  Id?: string;
  Name?: string;
  Version?: number;
  Status?: string;
}

export const GET: RequestHandler = async ({ request }) => {
  try {
    const user = await getAuthenticatedUser(
      request.headers.get("authorization"),
    );
    const pluginsResponse = await fetchAsJellyfinServer("Plugins");
    if (!pluginsResponse.ok) {
      throw new JellyfinProxyError(
        `Could not list Jellyfin plugins (${pluginsResponse.status}).`,
        502,
      );
    }

    const plugins: unknown = await pluginsResponse.json();
    if (!Array.isArray(plugins)) {
      throw new JellyfinProxyError(
        "Jellyfin returned an invalid plugin list.",
        502,
      );
    }

    const playbackPlugin = (plugins as PluginInfo[]).find((plugin) => {
      const id = plugin.Id?.replace(/[^a-f\d]/gi, "").toLowerCase();
      return id === PLAYBACK_REPORTING_PLUGIN_ID ||
        plugin.Name?.trim().toLowerCase() === "playback reporting";
    });

    let setup;
    if (!playbackPlugin) {
      setup = {
        installed: false,
        restartRequired: false,
        disabled: false,
      };
    } else if (playbackPlugin.Status === "Restart") {
      setup = {
        installed: true,
        version: playbackPlugin.Version,
        id: playbackPlugin.Id,
        restartRequired: true,
        disabled: false,
      };
    } else if (playbackPlugin.Status === "Disabled") {
      setup = {
        installed: true,
        version: playbackPlugin.Version,
        id: playbackPlugin.Id,
        restartRequired: false,
        disabled: true,
      };
    } else {
      const settingsResponse = await fetchAsJellyfinServer(
        "System/Configuration/playback_reporting",
      );
      if (!settingsResponse.ok) {
        throw new JellyfinProxyError(
          `Could not read Playback Reporting settings (${settingsResponse.status}).`,
          502,
        );
      }

      const settings: unknown = await settingsResponse.json();
      if (!settings || typeof settings !== "object") {
        throw new JellyfinProxyError(
          "Jellyfin returned invalid Playback Reporting settings.",
          502,
        );
      }

      let ignoredUsers: Array<{ id: string; name: string }> = [];
      const ignoredUsersResponse = await fetchAsJellyfinServer(
        "user_usage_stats/user_list",
      );
      if (ignoredUsersResponse.ok) {
        const users: unknown = await ignoredUsersResponse.json();
        if (Array.isArray(users)) {
          ignoredUsers = users.filter((ignoredUser) =>
            ignoredUser &&
            typeof ignoredUser === "object" &&
            "id" in ignoredUser &&
            ignoredUser.id === user.id &&
            "in_list" in ignoredUser &&
            ignoredUser.in_list === true &&
            "name" in ignoredUser &&
            typeof ignoredUser.name === "string"
          ).map((ignoredUser) => ({
            id: user.id,
            name: ignoredUser.name,
          }));
        }
      }

      setup = {
        installed: true,
        version: playbackPlugin.Version,
        id: playbackPlugin.Id,
        restartRequired: false,
        disabled: false,
        settings: {
          raw: settings,
          retentionInterval: Number(
            "MaxDataAge" in settings ? settings.MaxDataAge : undefined,
          ),
        },
        ignoredUsers,
      };
    }

    const offlinePlaybackAvailable = await checkOfflinePlaybackAvailable();
    return json({ setup, offlinePlaybackAvailable });
  } catch (error) {
    const status = error instanceof JellyfinProxyError ? error.status : 502;
    const message = error instanceof Error
      ? error.message
      : "Playback Reporting setup check failed.";
    console.error("[Playback Reporting] Setup check failed", error);
    return json({ error: message }, { status });
  }
};

async function checkOfflinePlaybackAvailable() {
  const devicesResponse = await fetchAsJellyfinServer("Devices");
  if (!devicesResponse.ok) return false;

  const devices: unknown = await devicesResponse.json();
  if (!devices || typeof devices !== "object" || !("Items" in devices) ||
    !Array.isArray(devices.Items)) {
    return false;
  }

  return devices.Items.some((device) => {
    if (!device || typeof device !== "object" || !("AppName" in device) ||
      device.AppName !== "Finamp" || !("AppVersion" in device) ||
      typeof device.AppVersion !== "string") {
      return false;
    }
    const match = device.AppVersion.match(/^(\d+)\.(\d+)\.(\d+)$/);
    return !!match &&
      (Number(match[1]) > 0 || Number(match[2]) >= 9);
  });
}
