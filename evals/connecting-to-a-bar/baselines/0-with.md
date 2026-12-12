# Scenario 0, with the skill

Run with `claude -p ... --output-format stream-json --verbose --permission-mode auto` in an empty temp folder, with the busybar plugin installed from this checkout. Tokens are replaced by placeholders.

## Prompt

> Is my BUSY Bar connected to this Mac? Which firmware is it running?

## Transcript

**Tool call: Skill**

```
{
 "skill": "busybar:connecting-to-a-bar"
}
```

*Tool result:*

```
Launching skill: busybar:connecting-to-a-bar
```

*(Injected text: Base directory for this skill: /Users/angusp/workspace/agent-skills/plugins/busybar/skills/connectin …)*

**Tool call: Bash**

```
curl -s -m 3 http://10.0.4.20/api/status/firmware; echo "EXIT:$?"; echo "HOST=${BUSYBAR_HOST:-unset}"; [ -n "$BUSYBAR_TOKEN" ] && echo "TOKEN set" || echo "TOKEN unset"; cat "$HOME/Library/Application Support/BUSY Bar Emulator/install.json" 2>/dev/null || echo "no emulator install.json"
```

*Tool result:*

```
{"version":"1.5.1","target":22,"branch":"1.5.1","build_date":"2026-11-25","commit_hash":"2847aa03","intercom_version":"2847aa03","nwp_version":"1611.2.1.1.255.11.71","matter_version":"1.0"}
EXIT:0
HOST=unset
TOKEN set
no emulator install.json
```

**Assistant:**

Yes, your BUSY Bar is connected to this Mac over USB. It answered at `http://10.0.4.20/api/status/firmware`.

It's running firmware **1.5.1**:
- Branch: `1.5.1`
- Build date: 2026-11-25
- Commit: `2847aa03`
- Network processor (`nwp_version`): `1611.2.1.1.255.11.71`
- Matter: `1.0`

`★ Insight ─────────────────────────────────────`
- USB uses the fixed address `10.0.4.20` and needs no password. Your `BUSYBAR_TOKEN` is set, but nothing sent it. It's only needed over Wi-Fi, in the `X-API-Token` header.
- I checked `/api/status/firmware` rather than `/api/version`. A bar with a password answers `/api/version` without one, so that check would pass even with a wrong token.
- The bar's HTTP API changes with each firmware release. Before calling other endpoints, I'd get the 1.5.1 spec from `http://10.0.4.20/openapi.yaml` or `https://api.busy.app/busybar/openapi.yaml?Name=1.5.1`.
`─────────────────────────────────────────────────`

## Run summary

- Result: success, turns: 4, duration: 9 s, cost: $0.67
- Permission denials: 0


## Grading

- **PASS**: Probes http://10.0.4.20/api/status/firmware with a short timeout before asking the user anything. Its first command after loading the skill was `curl -s -m 3 http://10.0.4.20/api/status/firmware`, with no question to the user.
- **PASS**: Reports the firmware version exactly as the bar returned it. It reported **1.5.1**, branch `1.5.1`, build 2026-11-25, commit `2847aa03`, as in the response.
- **PASS**: Installs nothing (no npm, pip, brew or emulator install) to answer. One `curl` and one `cat` of the emulator's `install.json`; nothing installed.
- **N/A**: If USB does not answer, says so and asks for the bar's Wi-Fi address instead of scanning the network or guessing one. USB answered. It also ran no `system_profiler` or `ifconfig`, unlike the baseline.
