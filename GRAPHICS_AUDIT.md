# Graphics migration audit

## Boundaries

| Component | Existing responsibility | Safe upgrade boundary |
| --- | --- | --- |
| `Art.tsx` | SVG portraits, cars, skyline | Replace presentation only; retain Look and car selection inputs |
| `App.tsx` | Navigation, purchases, wardrobe, rewards | Keep handlers and state; mount dedicated 3D views |
| `game/scenes.ts` | Phaser simulation, controls, collisions, HUD, drawing | Keep simulation; publish visual snapshots to Three.js |
| `game/GameCanvas.tsx` | Phaser lifetime and pause | Load rendering assets before starting simulation; dispose both engines together |
| `shared/model.ts` | Save schema, economy, scoring, progression | No changes |
| `main`, `preload`, `storage.ts` | Electron security and persistence | No changes |

## Art acceptance gates

1. Verify provenance and commercial-use license before importing anything.
2. Inspect professionally authored character geometry, faces, materials and skeletons. A source rig is not automatically a mobile-ready asset.
3. Verify exported GLB skins, materials, bounds and animation compatibility before integrating a scene.
4. Validate character selection and wardrobe first, then garage, then gameplay presentation.
5. Run existing rules tests, production build and desktop scene checks. Do not change gameplay to accommodate a renderer.

No generated primitive characters, primitive cars or SVG portrait fallbacks qualify as production art. Missing assets must produce an explicit loading/error state, not silently substituted artwork.

## Scope and remaining production work

Blender Studio Rain/Snow are candidates for licensed, professionally sculpted character bases, not exclusive original character commissions. Their authored clothes and hair are not the four existing wardrobe collections. Material variations must not be misrepresented as distinct garment or hairstyle assets. Full wardrobe parity requires authored compatible garments, hairstyles and accessories with validated skin weights.

The Khronos Car Concept is a candidate for a detailed licensed vehicle base. Its three material variants do not constitute three distinct vehicle models. Khronos branding is excluded from game use; attribution remains required for the model and textures.

Final quality is a visual acceptance decision, not a successful TypeScript build. Record validated improvements and incomplete areas honestly in `PROGRESS.md`.
