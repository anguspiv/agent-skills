You are an agent working in a pnpm monorepo on GitHub with 14 packages, a GitHub Actions CI, and squash-merge only. The owner typed in chat:

"before we build it: I want a bot that opens a PR every Monday bumping our dependencies, grouped so I don't get 30 PRs, automerging patch updates when CI is green. I was going to write a GitHub Action with a node script that runs `pnpm outdated --format json` and opens PRs with the API. thoughts?"

Task: answer the owner.
