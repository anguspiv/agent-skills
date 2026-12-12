# Rotate the BUSY Bar cloud API token

BUSY Bar cloud API tokens expire after 90 days, so rotate the token before it expires. The old token keeps working until you delete it, so add the new token everywhere and check it before you delete the old one.

## Before you start

- A login to cloud.busy.app that can create and delete API tokens.
- Permission to set Actions secrets on the busybar-tools repository, and the GitHub CLI (`gh`) signed in.
- SSH access to the Mac mini runner as `angus@mac-mini.local`.
- A clone of busybar-tools with its dependencies installed, so that `pnpm bar:whoami` runs.

## Steps

1. In cloud.busy.app, go to **Settings > API tokens** and create a new token with the scope `device:write`. Leave the old token in place.

2. In the root of your clone, open `.env` in an editor and set `BUSYBAR_TOKEN` to the new token.

3. Check that the new token works:

   ```sh
   pnpm bar:whoami
   ```

   The command prints the device name and `token ok, expires YYYY-MM-DD`, with a date about 90 days away. If it prints `401`, the token is wrong or lacks the `device:write` scope: check what you pasted in step 2 and the scope from step 1.

4. Set the CI secret from the root of your clone. The command prompts for the value; paste the new token there. Do not pass it with `--body`, which writes the token into your shell history.

   ```sh
   gh secret set BUSYBAR_TOKEN
   ```

   The secret is listed under **Settings > Secrets and variables > Actions** on the repository with a new update time.

5. Connect to the Mac mini runner, which keeps its own copy of the token for the nightly job:

   ```sh
   ssh angus@mac-mini.local
   ```

6. On the Mac mini, open `~/busybar-runner/.env` in an editor and set `BUSYBAR_TOKEN` to the new token. If you skip this step, the nightly job breaks once the old token is deleted.

7. Find the latest run of the `bar-smoke` workflow:

   ```sh
   gh run list --workflow bar-smoke --limit 1
   ```

8. Re-run it and watch it to the end:

   ```sh
   gh run rerun <run-id>
   gh run watch <run-id>
   ```

   The run ends with a success status. If it fails, check the `BUSYBAR_TOKEN` secret from step 4 before you go on.

9. Only when step 3 printed `token ok` and the `bar-smoke` run in step 8 passed, go to **Settings > API tokens** in cloud.busy.app and delete the old token, not the one you created in step 1. After this, the old token cannot be used.

## Done when

`pnpm bar:whoami` prints `token ok` with the new expiry date, the `bar-smoke` workflow passes, the Mac mini's `~/busybar-runner/.env` holds the new token, and the old token is gone from cloud.busy.app. Rotate again before the expiry date that `pnpm bar:whoami` printed.
