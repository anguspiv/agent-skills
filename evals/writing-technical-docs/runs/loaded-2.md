# Rotate the BUSY Bar cloud API token

This how-to replaces the BUSY Bar cloud API token in all three places that use it: your local `.env`, the GitHub secret for CI, and the Mac mini runner. Tokens expire after 90 days, so rotate before the old one expires. Add the new token everywhere and verify it before you delete the old one; the old token keeps working until you delete it.

## Before you start

- A login to cloud.busy.app that can create and delete API tokens.
- A clone of the busybar-tools repository with `pnpm` installed.
- The GitHub CLI `gh`, signed in with access to the repository's Actions secrets.
- SSH access to the Mac mini runner as `angus@mac-mini.local`.

## Create the new token

1. In cloud.busy.app, open **Settings > API tokens** and create a new token with the scope `device:write`. Copy the token value. Leave the old token in place for now.

## Update local development

2. Open `.env` at the root of your clone in an editor and set `BUSYBAR_TOKEN` to the new token value.

3. Check that the new token works:

   ```sh
   pnpm bar:whoami
   ```

   Success prints the device name and `token ok, expires YYYY-MM-DD`. If the output is `401`, the token is wrong or lacks the `device:write` scope. Check the value in `.env` and the token's scope in cloud.busy.app before you go on.

## Update CI

4. Set the GitHub secret `BUSYBAR_TOKEN`. Run the command without `--body`, so the token stays out of your shell history:

   ```sh
   gh secret set BUSYBAR_TOKEN
   ```

   `gh` prompts for the value. Paste the new token. The secret is listed under **Settings > Secrets and variables > Actions** in the repository.

5. Find the latest run of the `bar-smoke` workflow:

   ```sh
   gh run list --workflow bar-smoke --limit 1
   ```

   The output shows one run and its ID.

6. Re-run that run so it uses the new secret:

   ```sh
   gh run rerun <run-id>
   ```

   Success is a passing `bar-smoke` run in the repository's **Actions** tab. If it fails, check the value of the `BUSYBAR_TOKEN` secret before you go on.

## Update the Mac mini runner

The Mac mini runner keeps its own copy of the token. If you skip it, the nightly job breaks once the old token is deleted.

7. Connect to the Mac mini runner:

   ```sh
   ssh angus@mac-mini.local
   ```

8. Open `~/busybar-runner/.env` in an editor and set `BUSYBAR_TOKEN` to the new token value.

## Delete the old token

9. Delete the old token only after step 3 printed `token ok`, the `bar-smoke` run in step 6 passed, and the Mac mini runner's `.env` holds the new token. In cloud.busy.app, open **Settings > API tokens** and delete the old token, so it can no longer be used.

## Done when

`pnpm bar:whoami` prints `token ok` with the new expiry date, `bar-smoke` passes, the Mac mini runner's `~/busybar-runner/.env` holds the new token, and the old token is gone from **Settings > API tokens**. Rotate again before the new token's 90 days run out.
