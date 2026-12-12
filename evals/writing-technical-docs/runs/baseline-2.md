# Rotate the BUSY Bar cloud API token

BUSY Bar cloud API tokens expire 90 days after they are created. Rotate the token before it expires so local development, CI, and the nightly job on the Mac mini runner keep working.

The token is stored in three places:

| Where | Name | Used by |
| --- | --- | --- |
| `.env` in your clone of this repo | `BUSYBAR_TOKEN` | Local development |
| GitHub Actions repository secret | `BUSYBAR_TOKEN` | CI, including the `bar-smoke` workflow |
| `~/busybar-runner/.env` on the Mac mini | `BUSYBAR_TOKEN` | The nightly job |

The old token keeps working until you delete it. Put the new token in all three places and confirm that it works before you delete the old one. If you delete the old token first, CI or the nightly job fails until you finish.

## Before you start

You need:

- Access to the BUSY Bar cloud account at [cloud.busy.app](https://cloud.busy.app).
- A clone of this repo with dependencies installed (`pnpm install`).
- The GitHub CLI (`gh`), signed in with permission to manage this repo's Actions secrets.
- SSH access to the Mac mini runner as `angus@mac-mini.local`.

## 1. Create the new token

1. Sign in to [cloud.busy.app](https://cloud.busy.app) and go to **Settings > API tokens**.
2. Create a new token with the `device:write` scope.
3. Copy the token. Leave the old token in place for now.

## 2. Update your local `.env` and check the token

1. In your clone of the repo, open `.env` and set `BUSYBAR_TOKEN` to the new token:

   ```sh
   BUSYBAR_TOKEN=<new token>
   ```

2. Run:

   ```sh
   pnpm bar:whoami
   ```

   If the token works, the command prints the device name and `token ok, expires YYYY-MM-DD`. The date should be about 90 days from today.

   If it prints `401`, the token is wrong or does not have the `device:write` scope. Check that you copied the whole token and that it has the right scope, or create a new one, then run the command again. Do not continue until this check passes.

## 3. Update the GitHub Actions secret

Run the following command from your clone of the repo and paste the new token when it asks for the value:

```sh
gh secret set BUSYBAR_TOKEN
```

Do not use `--body` to pass the token. That puts it in your shell history.

The secret is listed in the repo under **Settings > Secrets and variables > Actions**. You can also update it there.

## 4. Update the Mac mini runner

The Mac mini runner has its own copy of the token. If you skip this step, the nightly job fails as soon as the old token is deleted.

1. Connect to the runner:

   ```sh
   ssh angus@mac-mini.local
   ```

2. Open `~/busybar-runner/.env` in an editor and set `BUSYBAR_TOKEN` to the new token. Use an editor instead of an `echo` command so the token does not end up in the shell history.

## 5. Confirm that CI passes

Re-run the most recent run of the `bar-smoke` workflow so that it picks up the new secret. You can do this from the repo's **Actions** tab, or with `gh`:

```sh
gh run list --workflow bar-smoke --limit 1
gh run rerun <run-id>
```

Wait for the run to finish and check that it passes. If it fails with an authentication error, check the secret from step 3 before you go on.

## 6. Delete the old token

Do this only after `pnpm bar:whoami` succeeds locally, the `bar-smoke` run passes, and the Mac mini's `.env` has the new token.

1. In [cloud.busy.app](https://cloud.busy.app), go to **Settings > API tokens**.
2. Delete the old token so it can no longer be used.

The rotation is done. The new token expires 90 days after you created it, so plan the next rotation before then.
