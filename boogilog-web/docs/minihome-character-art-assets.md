# Minihome character and room art assets

The image generation step is deferred. The UI currently shows explicit artwork-pending states and does not present placeholder geometry as finished character art.

## Required assets

Place reusable assets under `public/images/minihome/`:

| File | Size | Background | Use |
| --- | --- | --- | --- |
| `room-isometric.webp` | 1600 × 960 px | Opaque | Warm, rounded original room illustration; no characters or movable objects baked in |
| `character-campus.png` | 512 × 768 px | Transparent alpha | Standing campus outfit preset |
| `character-creative.png` | 512 × 768 px | Transparent alpha | Standing creative outfit preset |
| `character-stage.png` | 512 × 768 px | Transparent alpha | Standing performance outfit preset |

Keep all three character poses at the same scale, facing direction, and bottom-center foot anchor so they sit on the same room floor point. Use original clothing and details with no copied characters, logos, or text. Export the room as WebP or PNG and characters as transparent PNG.

When the files are ready, wire `room-isometric.webp` into `MiniRoomView`'s background layer and replace the `null` values in `MiniRoomCharacter.tsx`'s `characterAssets` map with the three public paths. Konva should remain limited to interactive room objects.

## Persistence boundary

Character preset, accent palette, and accessory selections are stored per user in this browser's local storage. There is no verified server contract for character customization, so these choices do not sync between devices or browsers and do not send API requests.
