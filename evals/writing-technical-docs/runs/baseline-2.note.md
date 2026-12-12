Notes on the token-rotation how-to:

- Order: your notes list the Mac mini runner last, after "delete the old token". I moved it before the delete, as your own "add new everywhere, verify, then delete old" rule says. Otherwise the nightly job breaks.
- SSH user: your notes say `ssh angus@mac-mini.local`. The doc is for anyone who has cloned the repo, so I wrote `<your-user>@mac-mini.local`. If everyone is meant to use the `angus` account, or there is a shared runner account, put that in.
- Checking the Mac mini: the notes give no way to confirm the runner's new token works before you delete the old one. If `~/busybar-runner` is a checkout where `pnpm bar:whoami` runs, add that as a check in step 4. Without it, a typo there only shows up when the nightly job fails.
- Does the runner service need restarting to re-read `.env`? Your notes don't say. I assumed it reads the file on each run.
- `gh run list --workflow bar-smoke` assumes "bar-smoke" is the workflow's name or file name (`bar-smoke.yml`). Please confirm.
- The expiry date in the sample `whoami` output is an illustration. I haven't seen the real output format beyond your description.
