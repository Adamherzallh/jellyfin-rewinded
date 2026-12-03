![Jellyfin Rewind Banner](static/media/banner-dark.png)

# Jellyfin Rewind

## Welcome to Jellyfin Rewind

<!-- > [!IMPORTANT]
> Jellyfin Rewind 2025 **will launch on December 31st 2025** (2025-12-31)!
> If you want to be notified when it's time to review your listening habits of this year, **subscribe to release updates** by `watch`ing this repository.
> See you then! - Chaphasilor -->

### Self-hosting

The app connects to the configured Jellyfin server at `https://audio.kaufko.eu`.
Users sign in with their own Jellyfin accounts; administrator access is not
required. The server-side app uses a private Jellyfin API key only for
Playback Reporting plugin operations.

To run with Docker Compose, create a `.env` file and set `JELLYFIN_API_KEY` to
a Jellyfin API key, then run `docker compose up --build`.
Keep the key private: it must only be configured as a server environment
variable, never in a `PUBLIC_` variable or browser code. The app listens on
port 3000 by default. Docker Compose keeps generated reports in its persistent
`rewind-reports` volume; back up that volume if you want to preserve them.

### Links

### Rewind report storage

Reports are saved on the server per Jellyfin user and year. Regenerating a
report replaces that user's report for the same year, while reports from other
years remain separate. The previous year's saved report is loaded automatically
to enable year-over-year comparisons. For Docker deployments, these reports are
stored in the persistent `rewind-reports` volume. Reports contain personal
listening data, so keep the volume private and back it up securely.

### How does it work?

Glad you asked!\
Essentially, Jellyfin Rewind loads most of the information about your music from
your Jellyfin server, processes it on your device, aggregates some nice
statistics, and then shows the result to you!

Your personal Jellyfin login is used for your library requests. Playback
Reporting queries and optional offline-play imports go through the app's
server-side API; the shared Jellyfin API key stays private on that server.
Offline imports are associated with the signed-in Jellyfin user, and the app
does not keep a separate user database.

Sadly the build in statistics of Jellyfin are pretty lackluster as of now, even
with the _Playback Reporting_ plugin, so that _a lot_ of data has to be
processed on your device. That's why it takes a few seconds to generate your
Rewind report.

For next year, I might release a separate plugin that can use your Jellyfin
server in order to crunch the data. This would also solve some of the connection
problems that might happen this year. If you're interested in helping me with
the plugin, please be sure to reach out!

### Can I help out somehow?

If you know something about web development, are a designer of some sorts, or
have experience (or are curious about) developing Jellyfin plugins, I'd love to
hear from you! There's so much I want to implement for next year's Jellyfin
Rewind, and I need your help to bring all these ideas to life!

I had many more features planned for this year, but simply didn't have the time.
I originally planned to launch back in November, and that obviously didn't work
out :)

Thanks to everyone who uses Jellyfin Rewind, I sincerely hope you enjoyed it as
much as I did!\
See you next year!!!
