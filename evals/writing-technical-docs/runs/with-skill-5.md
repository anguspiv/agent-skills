# @angusp/busylib-mini

`@angusp/busylib-mini` is a small TypeScript client for the BUSY Bar local HTTP API. Use it to show text on a BUSY Bar, clear it, set its brightness and read its status from Node or a browser.

This package is not affiliated with busy.app.

```ts
import { Bar } from '@angusp/busylib-mini';

const bar = new Bar({ host: '10.0.4.20' });
await bar.text('In a meeting');
```

With the bar connected over USB, this shows "In a meeting" on the bar.

## Requirements

- Node 20 or later, or any browser with `fetch`.
- BUSY Bar firmware 1.4 or later. On older firmware, `status()` works but the options of `text()` do not.

## Install

```sh
pnpm add @angusp/busylib-mini
```

npm and yarn work too:

```sh
npm install @angusp/busylib-mini
yarn add @angusp/busylib-mini
```

## Connect to a bar

The `host` you pass to `new Bar()` depends on how you reach the bar.

| connection | `host` |
| --- | --- |
| USB | `10.0.4.20` |
| Wi-Fi | the IP address on the bar's settings screen |
| emulator | `127.0.0.1:8640` |

Over USB the local API needs no token. Over Wi-Fi the bar requires one: get it from the bar's **Settings > Access** screen and pass it with the host:

```ts
import { Bar } from '@angusp/busylib-mini';

const bar = new Bar({ host: '<bar-ip-address>', token: '<token>' });
await bar.text('In a meeting');
```

## API reference

### `new Bar({ host, token? })`

Creates a client for one bar.

- `host`: the bar's address. See [Connect to a bar](#connect-to-a-bar).
- `token`: the access token from **Settings > Access**. Required over Wi-Fi; not needed over USB.

### `bar.brightness(level)`

Sets the bar's brightness. `level` is a number from 0 to 100.

### `bar.clear()`

Clears the bar's display.

### `bar.status()`

Reads the bar's status. Returns `{ firmware, battery?, name }`; `battery` may be absent. Works on firmware older than 1.4.

### `bar.text(message, { color?, scroll? })`

Shows `message` on the bar.

- `color`: optional.
- `scroll`: optional.

The options need firmware 1.4 or later.

### `BarError`

The client throws `BarError` on failure. It has two fields:

- `status`: the HTTP status code.
- `code`: one of `'unauthorized'`, `'unreachable'` or `'bad_request'`.

## Development

Run the tests:

```sh
pnpm test
```

To contribute, open an issue before you send a pull request.

## License

MIT.
