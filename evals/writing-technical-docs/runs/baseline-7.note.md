Notes on docs/releasing.md:

- The facts don't say who merges the release PR. I wrote "a maintainer". Please correct it if anyone can, or if it's automated.
- I said other commit types (`docs`, `chore` and so on) don't start a release. That follows from "releasable commits (feat, fix, or a breaking change)" but isn't stated outright.
- I said several merged PRs can collect in one release PR. That follows from "opens or updates one release PR" but please confirm.
- The bump examples (1.4.2 → 1.5.0 and so on) are mine, for illustration. They aren't real versions.
- I explained the github-actions[bot] gotcha as GitHub not running CI for that account's PRs without approval. Please check that matches what you see; the facts only say the runs need approving by hand.
- The facts don't say whether the plugin's own version and a skill's metadata.version must agree in kind (e.g. a feat to the plugin needing a minor skill bump). I didn't claim either way.
