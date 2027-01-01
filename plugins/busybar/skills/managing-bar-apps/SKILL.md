---
name: managing-bar-apps
description: Use when someone wants to install, update, launch, stop, remove, list or configure apps on their BUSY Bar, including apps from the Apps Catalog at apps.busy.app, a .tgz package, or an app project on their computer. Trigger on "install this app on my bar", "put X on my bar", "what apps are on the bar", "which app is running", "remove the app", "change the app's settings", busy-cli app install, api_mismatch, "not started due to low priority". Not for writing an app, publishing one to the catalog, or firmware updates.
license: MIT
metadata:
  version: "0.1.0"
  author: anguspiv
---

# managing-bar-apps

## Overview

Apps are small JavaScript packages (`.tgz`) that run on the bar, one at a
time. The bar lists, launches and configures them over its HTTP API;
`busy-cli` from `@busy-app/cli` uploads them. **A `200` or a clean exit means
the bar accepted the request. Check the list, then the screen, before saying
an app is installed or showing.**

Run `busybar:connecting-to-a-bar` first, for the address, the header and the
firmware version. Commands here use its form:

```bash
BAR="${BUSYBAR_HOST:-10.0.4.20}"
bar() { curl -sS -m 10 ${BUSYBAR_TOKEN:+-H} ${BUSYBAR_TOKEN:+"X-API-Token: $BUSYBAR_TOKEN"} "$@"; }
bar "http://$BAR/api/apps/list"
```

## What the bar offers

| Want | Call | Firmware |
| --- | --- | --- |
| Installed apps, with versions | `GET /api/apps/list` | 1.5.1 on |
| The running app | `GET /api/apps/running` | 1.6.2 on |
| Launch, quit | `POST /api/apps/launch?app_id=`, `POST /api/apps/quit` | 1.5.1 on |
| Settings | `GET`, `PUT`, `DELETE /api/apps/settings?app_id=` | 1.5.1 on |
| Uninstall | `DELETE /api/apps?app_id=` | 1.5.1 on |

- **Use the spec the bar serves** (`http://$BAR/openapi.yaml`). The cloud's
  copy for 1.5.1 has no `/apps` paths, because they were local-only then.
  `@busy-app/busy-lib` and the CLI lag behind the firmware too: a call they
  lack may still exist.
- `list` answers `{"apps":[{"id","name","version","api_version","author",...}]}`.
  `running` answers `{"app_id":"..."}`, or `404 {"error":"App is not running"}`
  when nothing runs. Any other `404` means the firmware lacks the call.
- On 1.5.1 nothing reports the running app. Read the screen and say it is a
  guess. Never `quit` to find out: it closes the app.
- `busy-cli app` has only `install`, `uninstall`, `run` and `stop`. The npm
  package named plain `busy-cli` is not the vendor's.

## Install

| The app is | Route |
| --- | --- |
| A project on this computer | Build it, then `busy-cli app install` |
| A `.tgz` | `npx -y @busy-app/cli app install <file.tgz>` |
| In the Apps Catalog | [Catalog apps](#catalog-apps) |

1. **Read the list first.** If the app is there, this is an update: note the
   old version. The bar also accepts an older version over a newer one.
2. **Compare versions.** The manifest's `api_version` must not be newer than
   the bar's `api_semver` (`GET /api/version`). If it is, the bar answers
   `api_mismatch`: offer a firmware update. Never lower the number to get
   past it.
3. **Build a project** with its own script (`npm run build`). `install`
   doesn't build; it uploads whatever `dist/<id>.tgz` is there, so build
   unless you just did. Use the Node version in its `engines`. Never give
   `build` an `--addr`: that changes the address the app itself calls.
4. **Install.** In the project, `npm run app:install`; the CLI goes to
   `10.0.4.20` (USB) unless told otherwise. Over Wi-Fi, run
   `npx busy-cli app install --addr "$BAR" --password "$BUSYBAR_TOKEN"`, with
   the same two options for `run`, `stop` and `uninstall`. Never write the
   password out, or into `package.json`.
5. **Confirm** the id and version in `/api/apps/list`.
6. **Launch it** only if the user asked to see it (below); otherwise offer.
   Say how to remove it: `npx -y @busy-app/cli app uninstall <id>`, with the
   Wi-Fi options if the bar is on Wi-Fi.

`403` over Wi-Fi: the password is wrong or access is off, in the bar's web
page under Network > HTTP API. Say so; don't retry.

## Catalog apps

Each app has a manifest in `busy-app/busy-apps-catalog`, at
`applications/<id>/manifest.yml`, with the source repository (`origin`) and
the exact commit that was reviewed (`commit_sha`). To get from a name to an
id, clone the catalog and search it:

```bash
catalog="$(mktemp -d)"
git clone -q --depth 1 https://github.com/busy-app/busy-apps-catalog "$catalog"
grep -ril metronome "$catalog/applications"
```

The display name and version are not in that file. Read them from
`appmeta/manifest.json` (or `src/appmeta/manifest.json`, under `subdir` if
set) in the app's repository at `commit_sha`. Several apps can do the same
job: if more than one fits, ask which, or ask for the app's page link, which
ends in the id.

**Before installing, tell the user whose code it is**: the repository, its
owner, and the version. Most catalog apps are by other users, not the vendor.

Then there are three routes:

1. **Bar on Wi-Fi and linked to their BUSY account:** they click Install at
   `https://cloud.busy.app/apps/<id>`.
2. **Otherwise:** they choose "Download .tgz" at
   `https://apps.busy.app/apps/<id>` and you install the file. Check
   `<id>/appmeta/manifest.json` inside it first, and say so if its version
   is not the one you named. Don't guess a download address.
3. **They want you to do it all:** build the pinned commit. Clone
   `origin`, check out `commit_sha`, go to `subdir` if set, install from the lockfile (`npm ci`,
   or pnpm at the version `packageManager` pins, with `--frozen-lockfile`),
   then build and install as above. This runs the author's code on the user's
   computer, so get a yes first.

Firmware 1.6.2 also takes `POST /api/apps/queue` with a package URL. It
answers `202` before downloading, and a failed install shows only on the
status WebSocket. Use it only with a URL the user gave you, then check the
list.

## Launch and stop

Check for a session first (`GET /api/busy/snapshot`): any `type` but
`NOT_STARTED` blocks the launch. Then `busy-cli app run <id>`, or the launch
call. It replaces the app that is running, and relaunching the same app
restarts it. Then check `GET /api/apps/running` and read the screen
(`GET /api/screen?display=0`, decoded per connecting-to-a-bar's
`references/screen.md`): a launch can succeed and the app then crash.

**`409 not started due to low priority`** means a BUSY or CUSTOM session has
the screen, running **or paused**. Installing still works. Say the app is
installed but not showing, and how long the session has left
(controlling-a-bar says how to work that out from the snapshot). Don't stop
or pause the session, and don't retry; offer to launch it afterwards.

`409` from `quit` means nothing was running.

## Settings

Change a setting on the bar, not by editing the app's code or its defaults.

1. Read the fields and allowed values from the app's
   `appmeta/settings.json`: in the project, or on the bar through
   `GET /api/storage/read?path=/ext/user_assets/<id>/appmeta/settings.json`.
2. `GET /api/apps/settings?app_id=<id>` and keep the whole document.
   `404 Application has no settings schema` means the app has none.
3. `PUT` it back with the one value changed. It replaces everything: every
   field and the same `version` (of the settings, not the app) must be there,
   or the bar answers `400`. A document looks like
   `{"version":2,"values":{"target_day":"friday","show_label":true}}`.
4. **Launch the app again** if it was running. Apps read their settings only
   at start. If it wasn't running, say the change applies next time.
5. Read the setting back, look at the screen, and report old and new.

Settings can hold API keys. Show the user only the field you changed.
`DELETE` resets every field: only when asked.

## Remove

`busy-cli app uninstall <id>`, which also stops the app if it is running.
**Its settings are kept**, so a reinstall picks them up; say so. Confirm the
id is gone from the list. Never delete app files through the storage API.

## Common mistakes

| Mistake | Instead |
| --- | --- |
| "The bar can't list apps", from the CLI, npm library or cloud spec | `GET /api/apps/list`, and the bar's own spec |
| Testing the password with `/api/version` | It answers without one; use `/api/status/firmware` |
| Installing a stale `dist/` | Build first |
| Installing a catalog app without saying whose it is | Name the repository, owner and version first |
| "Installed" reported as "showing" | Check the list, then running, then the screen |
| Stopping a focus session to launch an app | Report it and offer to launch later |
| Changing a setting and not restarting the app | Launch it again |
| Sending only the changed setting | Send the whole document back |
