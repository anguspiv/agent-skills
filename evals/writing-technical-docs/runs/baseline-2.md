# Rotate the BUSY Bar cloud API token

BUSY Bar cloud API tokens expire after 90 days. This guide replaces the token everywhere busybar-tools uses it, without downtime.

The old token keeps working until you delete it. So the order matters: add the new token everywhere, check that it works, and only then delete the old one.

The token is used in three places:

| Where                  | How it's stored                                                        |
|------------------------|------------------------------------------------------------------------|
| Local development      | `BUSYBAR_TOKEN` in `.env` at the repo root                             |
| GitHub Actions CI      | Repository secret `BUSYBAR_TOKEN`                                      |
| Mac mini runner        | `BUSYBAR_TOKEN` in `~/busybar-runner/.env` on `mac-mini.local`         |

## Before you start

You need:

- A login to [cloud.busy.app](https://cloud.busy.app) that can create and delete API tokens.
- The [GitHub CLI](https://cli.github.com/) (`gh`), signed in with permission to manage secrets on this repo.
- SSH access to the Mac mini runner (`mac-mini.local`).
- Dependencies installed (`pnpm install`).

## 1. Create the new token

1. Go to [cloud.busy.app](https://cloud.busy.app), then **Settings** > **API tokens**.
2. Create a new token with the scope `device:write`.
3. Copy the token. Don't delete the old one yet.

## 2. Update your local `.env` and check the token

1. In `.env` at the repo root, set the new value:

   ```
   BUSYBAR_TOKEN=<new token>
   ```

2. Run:

   ```sh
   pnpm bar:whoami
   ```

   A working token prints the device name and a line like:

   ```
   token ok, expires 2027-03-11
   ```

   If it prints `401`, the token is wrong or doesn't have the `device:write` scope. Fix that before you continue.

## 3. Update the GitHub Actions secret

Run:

```sh
gh secret set BUSYBAR_TOKEN
```

Paste the new token when prompted.

Don't use `--body <token>`: that puts the token in your shell history.

You can also do this in the GitHub web UI: repo **Settings** > **Secrets and variables** > **Actions** > `BUSYBAR_TOKEN` > **Update**.

## 4. Update the Mac mini runner

The nightly job runs on the Mac mini and reads its own copy of the token. If you skip this step, the nightly job breaks once you delete the old token.

1. Connect to the runner:

   ```sh
   ssh <your-user>@mac-mini.local
   ```

2. Edit `~/busybar-runner/.env` and set `BUSYBAR_TOKEN` to the new token.

## 5. Check that CI passes

Re-run the latest `bar-smoke` workflow run so it picks up the new secret:

```sh
gh run list --workflow bar-smoke --limit 1
gh run rerun <run-id>
gh run watch <run-id>
```

Or, in the GitHub web UI, open **Actions** > **bar-smoke**, select the latest run and click **Re-run all jobs**.

Wait for it to pass. If it fails with a 401, the secret has the wrong value: repeat step 3.

## 6. Delete the old token

Only once steps 2 to 5 have passed:

1. Go to [cloud.busy.app](https://cloud.busy.app), then **Settings** > **API tokens**.
2. Delete the old token.

The old token stops working straight away, so any place you missed will now fail with a 401.

## Next rotation

The new token expires 90 days after you created it. `pnpm bar:whoami` shows the exact date. Set a reminder to rotate it a few days before then.
