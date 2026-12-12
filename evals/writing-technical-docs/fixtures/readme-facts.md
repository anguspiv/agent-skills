Facts for the README of `@angusp/busylib-mini`, a small TypeScript client for the BUSY Bar local HTTP API. The README currently is just the package name. Write the full README.

- install: `pnpm add @angusp/busylib-mini` (also npm/yarn). Node >= 20, or any browser with fetch.
- usage: `import { Bar } from '@angusp/busylib-mini'; const bar = new Bar({ host: '10.0.4.20' }); await bar.text('In a meeting');`
- host defaults: USB connection is 10.0.4.20, emulator is 127.0.0.1:8640. Over Wi-Fi you need the IP from the bar's settings screen.
- auth: local API over USB needs no token. Over Wi-Fi the bar requires a token: `new Bar({ host, token })`, token from the bar's Settings > Access screen.
- methods: text(message, {color?, scroll?}), clear(), brightness(0-100), status() -> {firmware, battery?, name}
- errors: throws BarError with .status (HTTP status) and .code ('unauthorized' | 'unreachable' | 'bad_request').
- Firmware 1.4+ required; status() works on older but text() options don't.
- not affiliated with busy.app. MIT license.
- tests: `pnpm test`. Contributions: open an issue first.
