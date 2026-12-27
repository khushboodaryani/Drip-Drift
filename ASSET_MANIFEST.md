# Artwork and audio manifest

The playable room uses the existing penthouse plate and the same local Snow and Rain meshes used for fittings and fights. The Phaser surface uses a 1280 × 720 coordinate system. The transparent character buffer is 440 × 880 on high and 260 × 520 on low. Motion comes from joint transforms in `three/motion.ts`, with no additional sprite frames or new third-party assets. Denim and wheel finishes modify existing materials. The illustration sheets remain catalog and portrait art. No soundtrack is bundled.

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

## Illustrated presentation

Original ImageGen artwork is bundled locally. No remote requests are required.

| File | Size | Layout |
|---|---|---|
| cast.png | 1254 × 1254 | Two transparent full figures, Kai left and Nova right |
| collections.png | 1254 × 1254 | Four equal outfit columns, Kai above Nova, matching inventory order |
| faces.png | 1774 × 887 | Four equal columns for calm, startled, focused and smiling portraits, Kai above Nova |
| penthouse.png, salon.png, roof.png | 1672 × 941 each | Lounge, garage and arena plates |

The illustrated looks represent collections. Skin, hair, shoes and accessory choices are shown on the interactive rigs. The sprites do not reproduce all individual combinations.

## Additional art requirements

Use the same cast.png as the identity reference for these production prompts. Keep transparent gutters within every cell, no labels, no shadows, straight alpha and sRGB.

- faces-motion.png, 4096 × 2048, eight columns by four rows. Prompt: “Paint matching close-up fashion portraits, centered pupils at 50% width and 42% height. Kai in rows one and two, Nova in rows three and four. First row for each character: neutral, half blink, closed eyelids, happy, confident, excited, nervous, surprised. Second row: frustrated, determined, exhausted, victorious, disappointed, hurt without gore, angry, relieved. Match skin tone, camera, hair and warm studio key exactly.”
- combat-kai.png and combat-nova.png, 4096 × 4096 each. Prompt: “Illustrate the referenced adult character in black leather streetwear facing right, side view. Eight equal columns of sequential frames per action. Rows show idle, advance, punch, high kick, guard, dodge, recoil, victory. Both feet inside frame, standing foot baseline 94% height, root at horizontal center. Preserve clear hand and foot silhouettes.” Integrate by sampling the existing Phaser action timers, mirror the rival and retain the current collision rules.
