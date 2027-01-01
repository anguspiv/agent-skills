# Pitfalls

Each line names the firmware or tool version it was seen on and the date.
When a line stops being true, delete it.

## Connecting

- **fw 1.5.1, 2026-12-10:** `/api/version` answers without the password on
  a bar that has one. Probe with `/api/status/firmware`, which is refused
  (`403 {"error":"Forbidden"}`) when the password is wrong.
- **fw 1.5.1, 2026-12-10:** the spec's only security scheme is
  `barApiToken`, "BUSY Cloud BAR-scope API token (Bearer)". That describes
  the cloud route. On the bar itself, send the local password in
  `X-API-Token`.
- **busylib 2026-12:** the cloud serves two APIs on one host. `/busybar`
  takes a bar-scope token, the root takes an account-scope token, and each
  refuses the other's. Mint a bar-scope token at cloud.busy.app with the bar
  linked to the account.
- **busylib 2026-12:** the status WebSocket (`/api/status/ws`) is local only.
  The cloud refuses it.

## Drawing

- **fw 1.5.1, 2026-12-10:** `GET /api/screen` returns base64 raw pixels, not
  the BMP the spec describes. See [screen.md](screen.md).
- **fw 1.6.2, 2027-01-01, seen on a bar:** draw priority runs 1 to 100,
  default 50. A BUSY or CUSTOM session, paused included, refuses every draw
  with `409`, priority 100 included.
- **fw 1.6.2, 2027-01-01, seen on a bar:** a draw from another
  `application_name` needs a strictly higher priority than what is on screen.
  The Clock app counts as 50, so a default draw is refused while it runs and
  51 is accepted.
- **vendor guide 2026-12:** text is printable ASCII only (no degree sign, no
  emoji). The fonts `medium` and `big` from the "Widget with AI" page do not
  exist: take font names from the spec. Centre text with `align`
  (`top_mid`, `center`, `bottom_mid`), not by hand.

## Tools

- **2026-12:** the npm package named plain `busy-cli` is not the vendor's.
  The vendor's CLI is `@busy-app/cli`. Some vendor pages run `npx busy-cli`
  inside a project that already depends on `@busy-app/cli`, where it resolves
  to the local one; outside such a project it fetches the wrong package.
- **@busy-app/busy-lib 0.21.1, 2026-12:** the installed API is
  `device.DisplayDraw`. The GitHub README describes 1.0.0-rc.1
  (`displayDraw`, `BusyBarAppClient`), which a new project does not have.
  Code against what is installed.
- **busylib (PyPI), 2026-12:** install as `busylib` in a virtual
  environment. With no address and a token it runs in cloud mode; with an
  address it talks to the bar.
- **BUSY Bar Emulator, 2026-12:** macOS and Windows only. It is usually not
  on `PATH`: run it by the `cli` path from its `install.json`. Start it with
  `<cli> start`, not `open`.
