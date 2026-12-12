# @angusp/busylib-mini

`@angusp/busylib-mini` is a small TypeScript client for the BUSY Bar local HTTP API. Use it to put text on a BUSY Bar, clear it, set its brightness and read its status from Node or a browser. This package is not affiliated with busy.app.

```ts
import { Bar } from '@angusp/busylib-mini';

const bar = new Bar({ host: '10.0.4.20' });
await bar.text('In a meeting');
```

## Requirements

- Node 20 or later, or any browser with `fetch`.
- BUSY Bar firmware 1.4 or later. On older firmware, `status()` works, but the options of `text()` do not.

## Install

Add the package with pnpm:

```sh
pnpm add @angusp/busylib-mini
```

npm and yarn work too.

## Connect to a bar

A `Bar` needs the host of the BUSY Bar. The host depends on how you reach the bar:

| connection | host | token |
| --- | --- | --- |
| USB | `10.0.4.20` | not needed |
| emulator | `127.0.0.1:8640` | not needed |
| Wi-Fi | the IP on the bar's settings screen | required |

Over Wi-Fi, the BUSY Bar requires a token. Copy the token from the bar's **Settings > Access** screen and pass it with the host:

```ts
const bar = new Bar({ host: '<bar-ip>', token: '<token>' });
```

## Methods

| method | what it does |
| --- | --- |
| `text(message, { color?, scroll? })` | Shows `message` on the bar. `color` and `scroll` are optional and need firmware 1.4 or later. |
| `clear()` | Clears the bar. |
| `brightness(level)` | Sets the brightness, from `0` to `100`. |
| `status()` | Returns `{ firmware, battery?, name }`. `battery` may be absent. |

## Errors

Every method throws a `BarError` when a request fails. A `BarError` has two fields:

- `status`: the HTTP status of the response.
- `code`: one of `'unauthorized'`, `'unreachable'` or `'bad_request'`.

## Contributing

Open an issue before you send a change. Run the tests with:

```sh
pnpm test
```

## License

MIT.
<!-- note to requester -->
- The facts do not say whether `status()`, `clear()` and `brightness()` return promises, what `text()`, `clear()` and `brightness()` return, or what types `color` and `scroll` take. The README leaves these out; please confirm.
- The facts do not say whether `text()` without options works on firmware older than 1.4. The README says only that the options do not.
- "Every method throws a `BarError` when a request fails" is my reading of the errors fact. Check that no other error type can escape.
- `<bar-ip>` and `<token>` are placeholders in the Wi-Fi example.
