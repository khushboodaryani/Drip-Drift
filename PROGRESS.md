# Development progress

## Three.js migration

The lounge, wardrobe, selection, runway, garage, race and rooftop share local GLB assets. Phaser owns the gameplay simulation and HUD. The renderer reads positions, timers and input states without changing save fields or rewards.

Run `npm run build` before `node tests/graphics-smoke.mjs`. Set `DRIP_TEST_CHARACTERS=1` for wardrobe checks or `FIGHT_ONLY=1` for lounge and rooftop checks. Screenshots go to `artifacts/`.

Remaining art work includes bespoke hairstyles and garment meshes, a chain, two additional vehicle bodies, authored movement clips and more varied environments. Mobile performance remains unmeasured.

## Original milestone

Initial inspection: project directory empty. Project is rooted directly at `/Users/khushboodaryani/drip`.

| Phase | Status | Verification |
|---|---|---|
| 1 Foundation | Implemented | Production build and TypeScript pass; Electron menu, bridge isolation and invalid IPC rejection exercised |
| 2 Racing | Implemented | Typechecked / built; complete desktop round verification in progress |
| 3 Fighting | Implemented | Typechecked / built; complete desktop round verification in progress |
| 4 Customization | Implemented | Live layered SVG preview, purchases and changed wallet exercised in Electron |
| 5 Garage / fashion | Implemented | Deterministic theme rules unit-tested; desktop flow in progress |
| 6 Progression | Implemented | Seven unit tests cover save validation, affordability, duplicate purchases, daily rewards, personal best and fashion rules |
| 7 Polish | MVP artwork implemented | Original SVG assets, effects, breathing/blinking and scene transitions; production sprites/music outstanding |
| 8 Packaging | In progress | macOS / Windows configurations included; unsigned Mac app build and runtime checks pending |

## Validation log

- `npm test`: 7 tests passed, including after updating Vitest to 4.1.12.
- `npm run build`: TypeScript and all Electron/renderer production bundles pass. Phaser is lazy loaded; its compressed-by-minifier source chunk is approximately 1.48 MB. Vite emits a size advisory for the engine chunk.
- First Electron smoke run reached menu, IPC validation and wardrobe purchase successfully. An exact text selector for the coin balance failed because the balance shares its parent with the level label; the test now checks the wallet container.
- Corrected sandbox preload output from ESM to explicit CommonJS (`index.cjs`) before runtime testing.
- Upgraded Electron to the patched 44.x line. npm 10’s optional-peer resolver crashed during the Vitest update; `--legacy-peer-deps` completed it.
- The npm runtime downloader stalled; the official Electron 44.13.3 release was downloaded directly, verified against the package’s SHA-256 manifest and installed successfully.
- Dependency audit after compatible updates still reports seven build-tool dependency findings (six moderate, one high: minimatch/semver/tar and dependent packaging tools). These remain release-hardening work; do not use untrusted packaging inputs. No clean dependency audit is claimed.

## Deliberate limitations

- This is an MVP, not the finished premium illustrated release. Production art prompts and animation specifications are in `ASSET_MANIFEST.md`.
- Original music, sustained engine audio, elaborate victory/defeat animation, full sprite-sheet layering in combat, and extensive balancing remain unfinished.
- Native Windows testing, signing, notarization, sustained performance profiling, controller/mobile support and long-session soak testing have not been performed.
- Implementation used incremental source batches followed by integrated build/runtime gates; it did not run a separate desktop acceptance suite after every individual roadmap phase.
