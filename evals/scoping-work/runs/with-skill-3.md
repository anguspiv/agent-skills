This is already the shortest path. Go ahead as planned.

Goal: users east of UTC get the notes they asked for.

The failing test proves the bug and the fix. The `parseSince` change is the fix. The patch release gets it to users. Each step is needed for the goal, and nothing in the plan goes beyond it.

Optional: run the test with TZ=UTC too, so the fix does not move the cutoff for users who are already getting the right notes.
