# Artwork and audio manifest

The renderer loads local art from `src/renderer/public/assets`. Redistribution credits and license links ship in `CREDITS.txt`.

| Asset | Implementation | Status / provenance |
|---|---|---|
| Kai and Nova | snow.glb, rain.glb | Blender Studio rigs adapted for runtime posing. Wardrobe uses material variants and limited mesh changes. |
| Vehicles | concept-car.glb | One adapted concept car shared by the three selections. Distinct body designs pending. |
| Environment | Poly Haven | Shanghai Bund, Neon Photostudio, marble, asphalt and modular apartment façades. |
| Accessories | Poly Haven | Round spectacles and digital wrist watch. Chain pending. |
| Application emblem | `src/renderer/public/icon.svg` | Original D/lightning emblem, 256×256; desktop smoke script renders `build/icon.png` at 1024×1024. |
| Sound effects | `src/renderer/src/audio.ts` | Original Web Audio oscillator effects. Interface, pickup, engine start, boost, impact and result cues; no sampled recordings. |
| Typeface | System stack | Avenir Next / Segoe UI and Georgia where installed; no bundled commercial font files. |
| Music | Not installed | Music slider disabled. |

Conversion tools live in `scripts/`. Keep source archives outside the shipped game. The character converter targets the Rain 3.3 and Snow 4.2 source directories and expects one subdirectory per archive with its original texture folder. Use Blender background mode with automatic script execution disabled.
