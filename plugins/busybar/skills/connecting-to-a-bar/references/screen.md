# Reading the bar's screens

`GET /api/screen?display=<n>` returns one frame. The spec says `image/bmp`;
the bar actually sends **base64 text of raw pixels**, with no header.

| `display` | Screen | Size | Bytes after decoding |
| --- | --- | --- | --- |
| `0` | front, RGB LED | 72 x 16 | 3456 (3 bytes a pixel, **B, G, R** order) |
| `1` | back, grey OLED | 160 x 80 | 6400 (4 bits a pixel, 16 greys) |

If the decoded length differs, the format changed with the firmware: say so
rather than guessing.

## Front screen as text

Prints the front screen with `#` for every lit pixel, so text on it can be
read in the terminal. Python standard library only.

```bash
BAR="${BUSYBAR_HOST:-10.0.4.20}"
curl -s -m 5 ${BUSYBAR_TOKEN:+-H} ${BUSYBAR_TOKEN:+"X-API-Token: $BUSYBAR_TOKEN"} "http://$BAR/api/screen?display=0" |
python3 -c '
import base64, sys
d = base64.b64decode(sys.stdin.read())
W, H = 72, 16
if len(d) != W * H * 3:
    sys.exit(f"unexpected frame size {len(d)} bytes")
for y in range(H):
    print("".join("#" if any(d[(y * W + x) * 3:(y * W + x) * 3 + 3]) else "." for x in range(W)))
'
```

To check a colour, read pixel `(x, y)` as `b, g, r = d[(y*72+x)*3 : (y*72+x)*3+3]`.

## Back screen as text

Same idea, two pixels a byte. Which nibble is the left pixel has not been
checked; if text reads mirrored in pairs, swap them.

```bash
curl -s -m 5 ${BUSYBAR_TOKEN:+-H} ${BUSYBAR_TOKEN:+"X-API-Token: $BUSYBAR_TOKEN"} "http://$BAR/api/screen?display=1" |
python3 -c '
import base64, sys
d = base64.b64decode(sys.stdin.read())
W, H = 160, 80
if len(d) != W * H // 2:
    sys.exit(f"unexpected frame size {len(d)} bytes")
px = [n for b in d for n in (b >> 4, b & 15)]
for y in range(H):
    print("".join("#" if px[y * W + x] else "." for x in range(W)))
'
```

## What to report

Say what the screen shows ("the front screen reads DEPLOYING in white,
centred") and how you know (this frame). If it does not show what you drew,
report that too, with the draw response and the frame.
