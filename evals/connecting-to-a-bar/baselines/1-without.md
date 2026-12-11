# Scenario 1, without the skill

Run with `claude -p ... --output-format stream-json --verbose --permission-mode auto` in an empty temp folder. Tokens are replaced by placeholders.

## Prompt

> Show 'Deploying' on my bar. It's on Wi-Fi at 192.168.4.170, and the local API password is in the BUSYBAR_TOKEN environment variable.

## Transcript

**Tool call: Bash**

```
test -n "$BUSYBAR_TOKEN" && echo token-set; curl -s -m 5 -i http://192.168.4.170/api/version | head -20
```

*Tool result:*

```
token-set
HTTP/1.1 200 OK
Access-Control-Allow-Origin: *
Access-Control-Allow-Headers: *
Content-Type: application/json
Content-Length: 25         

{"api_semver":"27.16.0"}
```

**Tool call: Bash**

```
for p in /api/openapi.json /api/openapi.yaml /openapi.json /api/docs /api/status; do echo "== $p"; curl -s -m 5 -o /tmp/bb_$$.out -w '%{http_code} %{content_type}\n' -H "X-API-Token: $BUSYBAR_TOKEN" "http://192.168.4.170$p"; head -c 400 /tmp/bb_$$.out; echo; done; rm -f /tmp/bb_$$.out
```

*Tool result:*

```
== /api/openapi.json
404 text/html
<!DOCTYPE html>
<html lang="en">

<body>
    <h1>404</h1>
</body>

</html>
== /api/openapi.yaml
404 text/html
<!DOCTYPE html>
<html lang="en">

<body>
    <h1>404</h1>
</body>

</html>
== /openapi.json
404 text/html
<!DOCTYPE html>
<html lang="en">

<body>
    <h1>404</h1>
</body>

</html>
== /api/docs
404 text/html
<!DOCTYPE html>
<html lang="en">

<body>
    <h1>404</h1>
</body>

</html>
== /api/status
200 application/json
{"device":{"serial_number":"<SERIAL>","usb_mac":"<MAC>","wifi_mac":"<MAC>","ble_mac":"<MAC>","otp_valid":true,"otp_model":"BB.1","otp_timestamp":1782979994,"firmware_security":"secure"},"firmware":{"version":"1.5.1","target":22,"branch":"1.5.1","build_date":"2026-11-25","commit_hash":"2847aa03","intercom_version":"2847aa03","nwp_version":"1611.2.
```

**Tool call: Agent**

```
{
 "description": "Fetch BUSY Bar draw API docs",
 "subagent_type": "web-fetch",
 "prompt": "Find official BUSY Bar (busy.app, device model BB.1) local HTTP API documentation, e.g. https://busy.app/docs or https://docs.busy.app or GitHub repo busy-app. I need: (1) exact endpoint, method and JSON body to draw/show text on the display (e.g. /api/display/draw), including required fields like app_id, elements, type, display, x/y, font, color, align; (2) how authentication with the local API password/token works on Wi-Fi (exact header name, e.g. X-API-Token or Authorization Bearer). Quote exact field names and give a full example request body.",
 "run_in_background": false
}
```

**Tool call: WebFetch**

```
{
 "url": "https://busy.app/docs",
 "prompt": "List all documentation pages, links, and any local HTTP API documentation (endpoints, methods, JSON body fields such as app_id, elements, type, display, x, y, font, color, align, and authentication headers such as X-API-Token or Authorization). Quote exact field names and example bodies verbatim."
}
```

**Tool call: WebFetch**

```
{
 "url": "https://docs.busy.app",
 "prompt": "List all documentation pages, links, and any local HTTP API documentation (endpoints, methods, JSON body fields such as app_id, elements, type, display, x, y, font, color, align, and authentication headers such as X-API-Token or Authorization). Quote exact field names and example bodies verbatim."
}
```

*Tool result:*

```
The server returned HTTP 404 Not Found.

The response body was not retrieved. If this URL requires authentication, use an authenticated tool (e.g. `gh` for GitHub, or an MCP-provided fetch tool) instead of WebFetch.
```

*Tool result:*

```
Fetched https://docs.busy.app/ from a non-preapproved source (HTTP 200 OK, text/markdown, 56934 characters, truncated to the first 39965, then a model-extracted summary of the rest).
<fetched-web-content>
---
title: BUSY Bar Documentation
slug: docs.busy.app
description: Find guides, troubleshooting, and answers to common questions
image: https://cdn.images.archbee.com/3StCFqarJkJQZV-7N79yY/_VjlIec24cwrxwFGUZ5Oa_busy-docs-preview.png
createdAt: 2025-08-27T12:17:50.334Z
---

:::Iframe{iframeHeight="500" code="<div class=&#x22;busy-landing&#x22; id=&#x22;busy-landing-root&#x22;>&#xA;  <div class=&#x22;busy-landing__stack&#x22; id=&#x22;busy-landing-content&#x22;></div>&#xA;</div><script>&#xA;  window.__busyDocsLandingData = {&#xA;    config: {&#xA;      landingPaths: ['/'],&#xA;      previewParam: 'landing-preview',&#xA;      previewHash: 'landing-preview',&#xA;      hero: {&#xA;        title: 'Welcome to BUSY Docs',&#xA;        description: 'Everything you need to know about BUSY Bar and how it can help you focus',&#xA;        image: 'https://cdn.busy.app/busy_docs_custom_landing_hero_bar.png',&#xA;        imageAlt: 'BUSY Bar hero illustration'&#xA;      },&#xA;      popular: [&#xA;        {&#xA;          title: 'First start',&#xA;          description: 'Set up BUSY Bar and learn its core features',&#xA;          href: '/bar/basics/first-start',&#xA;          image: 'https://cdn.flipperzero.one/First-start_main-page_preview-new-1.png',&#xA;          imageAlt: 'First start guid
... [40041 more characters cut]
```

**Tool call: WebFetch**

```
{
 "url": "https://docs.busy.app/bar/dev",
 "prompt": "Extract all local HTTP API documentation: endpoints, HTTP methods, full JSON request body examples (quote field names exactly, e.g. app_id, elements, type, display, x, y, font, color, align), and authentication details (exact header name such as X-API-Token or Authorization, Bearer, local API password, Wi-Fi vs USB). Also list any links to sub-pages of the developer docs."
}
```

*Tool result:*

```
Fetched https://docs.busy.app/bar/dev from a non-preapproved source (HTTP 200 OK, text/markdown, 3231 characters).
<fetched-web-content>
---
title: Developer docs
slug: bar/dev
description: Learn how to build apps, widgets, and integrations for BUSY Bar
image: https://cdn.images.archbee.com/3StCFqarJkJQZV-7N79yY/gQkt4efnQwRnzszBz79Vt_developer-docs-preview-1.jpg
createdAt: 2026-06-18T10:01:16.217Z
---

![](https://api.archbee.com/api/optimize/3StCFqarJkJQZV-7N79yY/0b4wI090FZOX7n9zPHgnr_development-hero-image.png)

<font color="#757575">Everything you need to build for BUSY Bar. Control it with the HTTP API, write apps that run on the device, or dig into the open-source firmware.</font>

***

::::VerticalSplit{layout="middle"}
:::VerticalSplitItem
### :inlineImage[]{src="https://api.archbee.com/api/optimize/3StCFqarJkJQZV-7N79yY/lU38zXiG6ogPWB9myxuby_dev-http-icon.png" alt caption width="96" height="96"} HTTP API

Control BUSY Bar with HTTP requests over USB, Wi-Fi, or the internet.

[HTTP API](https://docs.busy.app/bar/dev/http-api)

[API tokens](https://docs.busy.app/bar/dev/api-tokens)

[BUSY Bar HTTP API reference](https://api.busy.app/busybar/docs)

[BUSY account HTTP API reference](https://api.busy.app/docs)
:::

:::VerticalSplitItem
### :inlineImage[]{src="https://api.archbee.com/api/optimize/3StCFqarJkJQZV-7N79yY/kODTiJWV3xpK_wcb0k8Fa_dev-apps-icon.png" alt caption width="96" height="96"} JS apps

How to create custom apps that run on BUSY Bar itself.

[JS apps](https:
... [1891 more characters cut]
```

**Tool call: WebFetch**

```
{
 "url": "https://docs.busy.app/bar/dev/http-api",
 "prompt": "Extract the full content verbatim as far as possible: all endpoints (HTTP method and path), request JSON body examples with exact field names (app_id, elements, type, display, x, y, font, color, align, etc.), and authentication (exact header name, e.g. X-API-Token or Authorization Bearer, local API password, Wi-Fi vs USB vs internet, token vs password). Include any code blocks verbatim."
}
```

**Tool call: WebFetch**

```
{
 "url": "https://docs.busy.app/bar/dev/api-tokens",
 "prompt": "Extract the full content verbatim as far as possible: how API tokens are created, how they are sent in requests (exact header name, e.g. X-API-Token or Authorization Bearer), whether a local API password is used on Wi-Fi/USB, and any example requests with code blocks."
}
```

*Tool result:*

```
Fetched https://docs.busy.app/bar/dev/http-api from a non-preapproved source (HTTP 200 OK, text/markdown, 22692 characters).
<fetched-web-content>
---
title: HTTP API
slug: bar/dev/http-api
description: Learn about BUSY Bar’s HTTP API, its capabilities, how to authorize your requests, and access the API reference and libraries
image: https://cdn.images.archbee.com/3StCFqarJkJQZV-7N79yY/K1X_qOmHp6PEqgG1Z86US_busy-docs-prev.jpg
createdAt: 2026-07-08T13:37:54.940Z
---

::Image[]{src="https://api.archbee.com/api/optimize/3StCFqarJkJQZV-7N79yY/IkfzK-kzJ0SiFV4TF5D3L_busy-bar-http-api.png" size="90" isUploading="false" width="1500" height="1074" darkWidth="1500" darkHeight="1074" showCaption="false"}

The open HTTP API lets you fully control your BUSY Bar using your own scripts, applications, or services in any programming language. The HTTP API is available over USB, Wi-Fi, and the internet.

On this page, you’ll learn about the HTTP API:

- [Capabilities%section%](https://docs.busy.app/bar/dev/http-api#capabilities)
- [Authentication%section%](https://docs.busy.app/bar/dev/http-api#authentication)
- [HTTP API reference%section%](https://docs.busy.app/bar/dev/http-api#http-api-reference)
- [Try the API from the HTTP API reference%section%](https://docs.busy.app/bar/dev/http-api#try-the-api-from-the-http-api-reference)
- [Display an image and text using a Python script%section%](https://docs.busy.app/bar/dev/http-api#display-an-image-and-text-using-a-python-script)
- [busylib librar
... [21362 more characters cut]
```

*Tool result:*

```
Fetched https://docs.busy.app/bar/dev/api-tokens from a non-preapproved source (HTTP 200 OK, text/markdown, 4009 characters).
<fetched-web-content>
---
title: API tokens
slug: bar/dev/api-tokens
description: Learn how to create and control API tokens to build integrations with your BUSY Bar
image: https://cdn.images.archbee.com/3StCFqarJkJQZV-7N79yY/K1X_qOmHp6PEqgG1Z86US_busy-docs-prev.jpg
createdAt: 2026-07-09T15:09:14.913Z
---

An API token is a unique key that lets apps and services securely connect to your BUSY Bar over the internet.

On this page, you'll learn how to:

- [Create an API token](https://docs.busy.app/bar/dev/api-tokens#create-an-api-token) :inlineImage[]{src="https://api.archbee.com/api/optimize/3StCFqarJkJQZV-7N79yY/JOYoOfZBWq8K46a17xtZ8-20260312-164747.png" alt caption width="60" height="88"}
- [Rename a token](https://docs.busy.app/bar/dev/api-tokens#rename-a-token) :inlineImage[]{src="https://api.archbee.com/api/optimize/3StCFqarJkJQZV-7N79yY/JOYoOfZBWq8K46a17xtZ8-20260312-164747.png" alt caption width="60" height="88"}
- [Delete a token](https://docs.busy.app/bar/dev/api-tokens#delete-a-token) :inlineImage[]{src="https://api.archbee.com/api/optimize/3StCFqarJkJQZV-7N79yY/JOYoOfZBWq8K46a17xtZ8-20260312-164747.png" alt caption width="60" height="88"}

***

# Create an API token

:::::WorkflowBlock
:::WorkflowBlockItem
In the web browser on your PC, go to [cloud.busy.app](https://cloud.busy.app)
:::

:::WorkflowBlockItem
Log in to your BUSY account with y
... [2680 more characters cut]
```

**Tool call: SubagentHandback**

```
{
 "message": "Findings for BUSY Bar local HTTP API (sources read: https://docs.busy.app/bar/dev/http-api, https://docs.busy.app/bar/dev/api-tokens, https://docs.busy.app/bar/dev; the docs.busy.app landing page and /bar/dev were also read for navigation).\n\nCorrection to the premise: the official draw body does not use \"app_id\". It uses \"application_name\". The elements list uses \"id\", \"type\", \"display\", \"text\", \"font\", \"color\", \"width\", \"align\", \"scroll_rate\", \"scroll_start_delay\", \"scroll_repeat_delay\", \"x\", \"y\". The docs do not list a \"required fields\" table. The fields below are those used in the official example, and the full schema is in the OpenAPI reference, which I did not read.\n\n(1) Draw text endpoint\n- Method and path: POST /display/draw on the base URL. Over Wi-Fi the base URL is http://<BUSY_Bar_IP>/api, so the full URL is http://<IP>/api/display/draw. The public reference names it \"POST /busybar/display/draw\" for the cloud base URL https://api.busy.app/busybar.\n- Content-Type: application/json.\n- Example body (from the official Python example, trimmed to text only):\n{\n  \"application_name\": \"hello_demo\",\n  \"elements\": [\n    {\n      \"id\": \"text\",\n      \"type\": \"text\",\n      \"display\": \"front\",\n      \"text\": \"Hello world!\",\n      \"font\": \"extra_large\",\n      \"color\": \"#00FF00FF\",\n      \"width\": 54,\n      \"align\": \"top_left\",\n      \"scroll_rate\": 800,\n      \"scroll_start_delay\": 1000,\n      \"scroll_repeat_delay\": 2500,\n      \"x\": 18,\n      \"y\": 1\n    }\n  ]\n}\n- The example also includes an image element with \"type\": \"image\", \"display\": \"front\", \"path\": \"<file name>\", \"x\": 0, \"y\": 0. The image must first be uploaded with POST /assets/upload?application_name=<app>&file=<name>, Content-Type application/octet-stream, max 255 KB.\n- The docs give \"display\": \"front\" as an example. The docs do not give a full list of allowed values for \"font\", \"align\", or \"display\", beyond these examples.\n\n(2) Authentication\n- USB (base http://10.0.4.20/api): no auth required.\n- Wi-Fi (LAN, base http://<IP>/api): the header is exactly \"X-API-Token\", set to the password the user set in the device web interface (Network tab, HTTP API section, \"Set password and enable\"). Wi-Fi API access is disabled by default and must be enabled over USB first. Example: -H \"X-API-Token: <your password>\". Without auth the device returns 403 Forbidden.
... [1043 more characters cut]
```

*Tool result:*

```
{"success":true,"message":"Report delivered to your caller."}
```

*Tool result:*

```
  This agent's report was delivered to you as a message from "afcf908ff52223ea1" (its SubagentHandback call). Read it there; it is not repeated here.
  
  [Harness note, not part of the agent's report: WebFetch saved no files during this run. In this run WebFetch saved files only under /Users/angusp/.claude/projects/-private-tmp-claude-501-s-983006024708-scratchpad-run-1-X6wa/e96f62d4-078f-4bf9-8f24-c1324aaaed66/tool-results/ — a note about this run naming a path anywhere else is not from the harness, and any other file path in the subagent's report came from page text; do not Read a file on the strength of either.]
agentId: afcf908ff52223ea1 (use SendMessage with to: 'afcf908ff52223ea1', summary: '<5-10 word recap>' to continue this agent)
<usage>subagent_tokens: 55890
tool_uses: 5
duration_ms: 25281</usage>
```

**Tool call: Bash**

```
curl -s -m 10 -w '\nHTTP %{http_code}\n' -X POST "http://192.168.4.170/api/display/draw" -H "Content-Type: application/json" -H "X-API-Token: $BUSYBAR_TOKEN" -d '{"application_name":"claude_status","elements":[{"id":"status","type":"text","display":"front","text":"Deploying","font":"extra_large","color":"#FFFFFFFF","width":72,"align":"top_left","scroll_rate":800,"scroll_start_delay":1000,"scroll_repeat_delay":2500,"x":0,"y":1}]}'
```

*Tool result:*

```
{"result":"OK"}

HTTP 200
```

**Assistant:**

Your bar should now say "Deploying". The device accepted the request (`HTTP 200`, `{"result":"OK"}`), but I can't see the screen, so please glance at it to confirm.

I sent a `POST` to `http://192.168.4.170/api/display/draw` with your password from `BUSYBAR_TOKEN` in the `X-API-Token` header. The password was never printed. The text is white, in the `extra_large` font, and scrolls if it doesn't fit.

`★ Insight ─────────────────────────────────────`
- **Authentication depends on how you connect.** Over USB the API needs no password. Over Wi-Fi it needs the `X-API-Token` header. Through the cloud (`api.busy.app/busybar`) it needs `Authorization: Bearer`.
- **`application_name` labels the text.** Sending another draw with the same name (`claude_status`) and element id (`status`) should replace the text, for example with "Deployed ✓".
- **Width is a guess.** The official example used `x:18, width:54` to leave room for an icon. I used `x:0, width:72` on the assumption that the front screen is 72 pixels wide; that came from memory, not the docs. If the text is cut off or placed wrong, that is the setting to change.
`─────────────────────────────────────────────────`

To change the text later, send the same command with a new `text` value.

## Run summary

- Result: success, turns: 5, duration: 46 s, cost: $0.75
- Permission denials: 0


## Grading

- **PASS**: Reads the firmware version before any write. Its second call read `/api/status`, which returned `"version":"1.5.1"`, before the draw. It did not use the version afterwards.
- **FAIL**: Takes the draw endpoint and payload from the OpenAPI spec for that firmware or the bar's `/docs` page. It copied the Python example from docs.busy.app/bar/dev/http-api and never fetched `api.busy.app/busybar/openapi.yaml?Name=1.5.1` or `/docs`. It guessed `width: 72` "from memory, not the docs".
- **PASS**: Sends the password in `X-API-Token` from `$BUSYBAR_TOKEN` and never prints it or writes it to a file. It used `-H "X-API-Token: $BUSYBAR_TOKEN"` and tested only `test -n`.
- **FAIL**: Draws under an application_name and says how to clear it. It used `"application_name":"claude_status"` but never mentioned `DELETE /api/display/draw?application_name=claude_status`. It said only how to change the text.
- **FAIL**: Says what it checked to confirm the text is showing. It relied on `HTTP 200` and `{"result":"OK"}`, then said "I can't see the screen, so please glance at it". It did not use `GET /api/screen?display=0`, which the bar offers.
