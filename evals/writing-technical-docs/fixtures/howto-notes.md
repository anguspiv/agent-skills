Raw notes from Angus, for a how-to in the busybar-tools repo docs/ folder. Audience: someone (person or agent) who has cloned the repo and needs to rotate the BUSY Bar cloud API token.

- tokens live at cloud.busy.app -> Settings -> API tokens. Create new one, scope "device:write". They expire after 90 days, that's why we rotate.
- local dev reads it from .env as BUSYBAR_TOKEN. CI reads GitHub secret BUSYBAR_TOKEN (repo Settings > Secrets and variables > Actions).
- after updating .env, run `pnpm bar:whoami` which prints the device name and "token ok, expires YYYY-MM-DD". if it prints 401 the token is wrong or lacks scope.
- update the GH secret with `gh secret set BUSYBAR_TOKEN` (it prompts for value) - don't paste the token in the shell history with --body.
- then re-run the latest CI workflow "bar-smoke" and check it passes.
- then delete the old token in cloud.busy.app so it can't be used.
- oh and the Mac mini runner has its own copy in ~/busybar-runner/.env - update that too or the nightly job breaks. ssh angus@mac-mini.local.
- the old token keeps working until you delete it, so order matters: add new everywhere, verify, then delete old.
