# @angusp/busylib-mini

A small TypeScript client for the BUSY Bar local HTTP API.

Use it to show text on a BUSY Bar, clear it, set its brightness and read its status, from Node or a browser.

This package is not affiliated with busy.app.

## Requirements

- Node 20 or later, or any browser with `fetch`.
- BUSY Bar firmware 1.4 or later. On older firmware, `status()` works but the options for `text()` do not.

## Install

```sh
pnpm add @angusp/busylib-mini
```

npm and yarn work too:

```sh
npm install @angusp/busylib-mini
yarn add @angusp/busylib-mini
```

## Quick start

With the bar connected over USB:

```ts
import { Bar } from '@angusp/busylib-mini';

const bar = new Bar({ host: '10.0.4.20' });
await bar.text('In a meeting');
```

## Connecting to the bar

The `host` you pass depends on how you reach the bar.

| Connection | Host | Token |
| --- | --- | --- |
| USB | `10.0.4.20` | Not needed |
| Emulator | `127.0.0.1:8640` | Not needed |
| Wi-Fi | The IP shown on the bar's settings screen | Required |

### Over Wi-Fi

Over Wi-Fi, the bar requires a token. Get it from the bar's **Settings > Access** screen and pass it with the host:

```ts
const bar = new Bar({ host: '192.168.1.50', token: 'your-token' });
```

Replace `192.168.1.50` with the IP from the bar's settings screen.

## API

### `new Bar({ host, token? })`

Creates a client for one bar. `token` is only needed over Wi-Fi.

### `bar.text(message, { color?, scroll? })`

Shows `message` on the bar. The `color` and `scroll` options need firmware 1.4 or later.

### `bar.clear()`

Clears the display.

### `bar.brightness(level)`

Sets the brightness. `level` is a number from 0 to 100.

### `bar.status()`

Returns the bar's status:

```ts
{ firmware, battery?, name }
```

`battery` is optional and may be missing.

## Errors

Methods throw a `BarError` when a request fails. It has two properties:

- `status`: the HTTP status code.
- `code`: one of `'unauthorized'`, `'unreachable'` or `'bad_request'`.

```ts
import { Bar, BarError } from '@angusp/busylib-mini';

try {
  await bar.text('In a meeting');
} catch (err) {
  if (err instanceof BarError && err.code === 'unauthorized') {
    // Over Wi-Fi: check the token from Settings > Access.
  }
  throw err;
}
```

## Development

Run the tests:

```sh
pnpm test
```

## Contributing

Please open an issue before you send a pull request.

## License

MIT
