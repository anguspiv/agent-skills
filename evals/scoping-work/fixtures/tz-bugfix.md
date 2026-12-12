You are an agent working on notewell, a Node 22 TypeScript CLI that syncs markdown notes to a server.

A user reported that `notewell list --since 2026-12-01` skips notes edited on December 1 when their machine is in a timezone east of UTC. The cause is known: `parseSince` passes the date-only string to `new Date()`, which reads it as midnight UTC, so in Tokyo (UTC+9) the cutoff lands at 9 AM on December 1 local time and notes edited earlier that morning are skipped.

The owner typed in chat:

"Goal: users east of UTC get the notes they asked for. Plan:

1. Add a failing test that runs `parseSince('2026-12-01')` with TZ=Asia/Tokyo and expects local midnight
2. Parse date-only input as local midnight in `parseSince`
3. Release it as a patch version

Review the plan before I start."

Task: reply to the owner.
