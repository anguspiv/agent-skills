# Rotate the BUSY Bar cloud API token

BUSY Bar cloud API tokens expire after 90 days, so the token in this repository must be replaced before then. The old token keeps working until you delete it, so add the new token in all three places and check it before you delete the old one.

## Before you start

- A login to `cloud.busy.app` that can create and delete API tokens.
- A clone of `busybar-tools` with `pnpm` installed.
- The GitHub CLI `gh`, signed in to an account that can set Actions secrets on this repository.
- SSH access to the Mac mini runner as `angus@mac-mini.local`.

## Where the token lives

The BUSY Bar cloud API token is read from three places. Each must get the new token.

| Reader | Location |
| --- | --- |
| Local development | `BUSYBAR_TOKEN` in `.env` at the root of the clone |
| CI | GitHub Actions secret `BUSYBAR_TOKEN` (repository **Settings > Secrets and variables > Actions**) |
| Mac mini runner, for the nightly job | `BUSYBAR_TOKEN` in `~/busybar-runner/.env` on `mac-mini.local` |

## Steps

1. In `cloud.busy.app`, open **Settings > API tokens** and create a new token with the scope `device:write`. Copy the token. Leave the old token in place.

2. Open `.env` in the root of your clone in an editor and set `BUSYBAR_TOKEN` to the new token.

3. Check the new token from the root of your clone.

   ```sh
   pnpm bar:whoami
   ```

   Success prints the device name and `token ok, expires YYYY-MM-DD`. Note the expiry date. If it prints `401`, the token is wrong or lacks the `device:write` scope: check the value in `.env` and the scope in `cloud.busy.app`, then run the check again.

4. Set the GitHub Actions secret. `gh secret set` prompts for the value; paste the new token there. Do not pass it with `--body`, which leaves the token in your shell history.

   ```sh
   gh secret set BUSYBAR_TOKEN
   ```

5. Connect to the Mac mini runner.

   ```sh
   ssh angus@mac-mini.local
   ```

6. On the Mac mini, open `~/busybar-runner/.env` in an editor and set `BUSYBAR_TOKEN` to the new token. If you skip this step, the nightly job breaks once the old token is deleted.

7. Find the latest run of the `bar-smoke` workflow and note its ID.

   ```sh
   gh run list --workflow bar-smoke --limit 1
   ```

8. Re-run that `bar-smoke` run with the new secret.

   ```sh
   gh run rerun <run-id>
   ```

   The run must pass. If it fails, check the `BUSYBAR_TOKEN` secret from step 4 before going on.

9. Delete the old token. Do this only when all of these are true: `pnpm bar:whoami` prints `token ok`, the `bar-smoke` run passed, and the Mac mini's `~/busybar-runner/.env` holds the new token. In `cloud.busy.app`, open **Settings > API tokens** and delete the old token. Deleting it means nobody can use it, and it cannot be undone.

## Done when

The old token no longer appears in `cloud.busy.app` under **Settings > API tokens**, `pnpm bar:whoami` prints `token ok`, and the `bar-smoke` run passed. Rotate the token again before the expiry date that `pnpm bar:whoami` printed.

<!-- note to requester -->

- I added `gh run list --workflow bar-smoke --limit 1` and `gh run rerun <run-id>` for re-running `bar-smoke`; the notes only say to re-run it. Swap in the Actions page steps if you prefer.
- The notes give no way to check the Mac mini's token before deleting the old one, so step 9 only asks that the file was updated. Is there a command to run there, such as `pnpm bar:whoami` in `~/busybar-runner`?
- I assumed `.env` sits at the root of the clone and that `pnpm bar:whoami` runs from there.
- The notes don't say whether the old token can be deleted from the same **Settings > API tokens** page; I assumed it can.
