![Jellyfin Rewinded banner](static/media/banner-dark.png)

# Jellyfin Rewinded

Jellyfin Rewinded is a single-server adaptation of [Jellyfin Rewind](https://github.com/Chaphasilor/jellyfin-rewind). It creates a year-in-review of your Jellyfin music listening, with charts and highlights from your library and playback history.

## Rewind vs. Rewinded

Rewinded is designed for a dedicated Jellyfin server rather than as a global, multi-server service:

| | Jellyfin Rewind | Jellyfin Rewinded |
| --- | --- | --- |
| Server | Connect to the Jellyfin server you choose | Each Rewinded instance is configured for one Jellyfin server and can serve its users |
| Sign-in | Sign in to the server you selected | Use username/password or Jellyfin Quick Connect |
| Report history | Download and keep reports yourself | Reports are saved on the server per user and year; the previous year's report loads automatically |
| Server credentials | Connect directly from the browser | A private server-side API key is used for Playback Reporting and Quick Connect operations; it is never sent to the browser |

### Quick Connect and external authentication

Quick Connect lets you authorize Rewinded from a Jellyfin client where you are
already signed in. If your Jellyfin sign-in uses an OIDC or SAML-based
authentication provider, you can authenticate through that existing Jellyfin
flow and then approve Rewinded's Quick Connect code. Rewinded does not implement
OIDC or SAML itself; Quick Connect bridges it to the authenticated Jellyfin
session. Quick Connect must be enabled on the Jellyfin server.

## Self-hosting

A self-hosted instance can be pointed at a Jellyfin server with
`JELLYFIN_SERVER_URL`. In the Compose file, the default is
`http://host.docker.internal:8096`, for a Jellyfin server running directly on
the Docker host. If Jellyfin runs elsewhere, set `JELLYFIN_SERVER_URL` to an
address reachable from the container. Users sign in with their own accounts;
they do not need to be Jellyfin administrators to access their libraries.

Set `JELLYFIN_API_KEY` in the server environment. To build and run locally:

```sh
docker compose up --build
```

The GitHub Actions workflow builds and publishes `ghcr.io/kaufko/jellyfin-rewinded`
for `linux/amd64` and `linux/arm64` when changes reach `main`, and publishes
versioned images for matching version tags. You can also start a build manually
from the repository's **Actions → Build Docker Image → Run workflow** page. To
run the published image instead of building locally:

```sh
docker compose pull
docker compose up -d
```

GHCR package access follows its GitHub package visibility settings. Make the
package public to pull without authentication, or sign in to `ghcr.io` on the
host before pulling a private package.

The key is required for server-side Playback Reporting and Quick Connect
operations. Keep it private: do not put it in browser code or a `PUBLIC_`
environment variable. The app listens on port 3000 by default.

## Saved reports and privacy

Rewinded automatically saves reports on the server, separated by Jellyfin user
and year. Regenerating a report replaces only that user's report for that year.
The previous year's saved report is loaded automatically for year-over-year
comparisons.

With Docker Compose, reports are stored in the persistent `rewind-reports`
volume. Reports contain personal listening data, so keep the volume private and
back it up securely.

## How it works

Rewinded uses your personal Jellyfin session for library access. Playback
Reporting queries and optional offline-play imports go through the Rewinded
server, which associates them with the signed-in user. The shared API key stays
on the server, and Rewinded does not maintain a separate user database.

Most library processing and report generation still happens in your browser.
Jellyfin's built-in statistics and playback history are horrible, so
installing and configuring the Playback Reporting plugin will improve the
results.

## Disclaimer

This is an AI assisted fork, sadly I don't have much time currently.
I do review all code that the AI writes. This fork is still heavily W.I.P.
