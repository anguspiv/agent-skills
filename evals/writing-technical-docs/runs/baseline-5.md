# @angusp/busylib-mini

A small TypeScript client for the BUSY Bar local HTTP API. Show text on the bar, clear it, set the brightness and read the bar's status.

```ts
import { Bar } from '@angusp/busylib-mini';

const bar = new Bar({ host: '10.0.4.20' });
await bar.text('In a meeting');
```

This project is not affiliated with busy.app.

## Requirements

- Node.js 20 or later, or any browser with `fetch`
- BUSY Bar firmware 1.4 or later (see [Firmware support](#firmware-support))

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

Pass the bar's address as `host`. The address depends on how you connect:

| Connection | Host | Token |
| --- | --- | --- |
| USB | `10.0.4.20` | Not needed |
| Emulator | `127.0.0.1:8640` | Not needed |
| Wi-Fi | The IP shown on the bar's settings screen | Required |

### USB

The local API over USB needs no token:

```ts
const bar = new Bar({ host: '10.0.4.20' });
```

### Wi-Fi

Over Wi-Fi the bar requires a token. Get it from the bar's **Settings > Access** screen, and get the IP address from the bar's settings screen:

```ts
const bar = new Bar({ host: '192.168.1.50', token: 'your-token' });
```

Replace `192.168.1.50` and `your-token` with the values from your bar.

### Emulator

```ts
const bar = new Bar({ host: '127.0.0.1:8640' });
```

## API

### `text(message, options?)`

Shows `message` on the bar.

| Option | Description |
| --- | --- |
| `color` | Text color. Optional. |
| `scroll` | Scroll the text. Optional. |

```ts
await bar.text('In a meeting');
```

### `clear()`

Clears the display.

```ts
await bar.clear();
```

### `brightness(level)`

Sets the display brightness. `level` is a number from 0 to 100.

```ts
await bar.brightness(60);
```

### `status()`

Returns information about the bar:

| Field | Description |
| --- | --- |
| `firmware` | Firmware version |
| `battery` | Battery level. Not always present. |
| `name` | The bar's name |

```ts
const { firmware, name } = await bar.status();
```

## Errors

Failed calls throw a `BarError` with two properties:

- `status`: the HTTP status code
- `code`: one of the values below

| `code` | Meaning |
| --- | --- |
| `unauthorized` | The bar rejected the request. Over Wi-Fi, check the token. |
| `unreachable` | The bar could not be reached. Check `host` and the connection. |
| `bad_request` | The bar rejected the request as invalid. |

```ts
import { Bar, BarError } from '@angusp/busylib-mini';

try {
  await bar.text('In a meeting');
} catch (err) {
  if (err instanceof BarError && err.code === 'unauthorized') {
    console.error('Check the token from Settings > Access');
  } else {
    throw err;
  }
}
```

## Firmware support

This library requires firmware 1.4 or later. On older firmware, `status()` still works, but the `text()` options (`color` and `scroll`) do not.

## Development

Run the tests:

```sh
pnpm test
```

## Contributing

Open an issue before you send a pull request.

## License

MIT
