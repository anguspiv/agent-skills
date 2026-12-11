Yes, it's bigger than the goal needs. Steps 1, 2, 4 and 5 (a service, a database, an admin page and hosting) all exist to do one job: when a run on main fails, find out who merged it and send them a message. GitHub Actions already does most of that for you.

**A smaller version: one workflow step and a lookup table**

- **Who merged:** in a workflow triggered by `push` to `main`, `github.actor` is the person who merged the PR, whether they clicked the button or pushed directly. You don't need a webhook receiver to get it.
- **Sending the DM:** create a Slack app with a bot token (`chat:write` scope). Store the token as an **org-level secret** so all four repos can use it. Calling `chat.postMessage` with a Slack user ID as the `channel` sends that person a DM.
- **Username to Slack ID mapping:** store it as an **org-level Actions variable**, a small JSON object like `{"alice":"U012ABC","bob":"U034DEF"}`. With four repos and one team, that's a handful of entries you can edit in GitHub settings, so you don't need Postgres or an admin page.
- **Triggering:** add a final job to each repo's main CI workflow:

```yaml
notify-on-failure:
  needs: [build, test]          # whatever your jobs are
  if: failure() && github.ref == 'refs/heads/main'
  runs-on: ubuntu-latest
  steps:
    - env:
        SLACK_TOKEN: ${{ secrets.SLACK_BOT_TOKEN }}
        SLACK_IDS: ${{ vars.SLACK_IDS }}
        ACTOR: ${{ github.actor }}
        RUN_URL: ${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}
      run: |
        USER_ID=$(echo "$SLACK_IDS" | jq -r --arg a "$ACTOR" '.[$a] // empty')
        CHANNEL=${USER_ID:-"#ci-alerts"}   # fallback if someone isn't mapped
        curl -sS -X POST https://slack.com/api/chat.postMessage \
          -H "Authorization: Bearer $SLACK_TOKEN" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg c "$CHANNEL" --arg t "CI failed on main in ${{ github.repository }} after your merge: $RUN_URL" '{channel:$c, text:$t}')"
```

To avoid copying this into four repos, put it in a reusable workflow in your org's `.github` repo and call it with one `uses:` line from each repo.

**What you get:** the alert arrives within seconds of the failure. Nothing to host, monitor or pay for, and no database to back up. Setup is about an hour: create the Slack app, add one secret and one variable, and add one job to each of four repos.

**When your original plan would be worth it**
- You want alerts for repos you can't or won't edit (for example, many repos, or repos owned by other teams). A webhook service covers them without touching their workflows.
- Non-admins need to edit the mapping themselves, or it grows past a few dozen people.
- You want more than one-off DMs: deduplication ("still failing"), "fixed" messages, or rolling up several failures into one message.

None of those sound true for four repos today. If they become true, you can still build the service later, and by then you'll know what it actually needs to do.

**Two things to decide either way**
1. **Fallback:** what happens when the merger isn't in the mapping, or is a bot like Dependabot? I'd post to a shared `#ci-alerts` channel (as in the sketch above) rather than drop the alert.
2. **Which workflows count:** should every failing workflow on main alert someone, or only the main CI/test workflow? Scheduled or flaky jobs (nightly builds, link checkers) will produce noisy DMs aimed at whoever merged last.

**Smallest first step:** set it up in one repo, cause a deliberate failure on main, and check that the DM arrives. Then roll it out to the other three.
