# DRIP & DRIFT

Style. Speed. Strength.

A compact offline arcade game set above a fictional midnight metropolis. Two equally capable adult protagonists share an interchangeable wardrobe, three original cars and one economy. The visual language is ink, warm ivory, champagne, crimson and restrained violet.

## First playable

- A 55-second race: analog lateral steering, acceleration, braking, traffic, coins, near misses and rechargeable nitro.
- A 40-second rooftop duel: readable windups, movement, punch, kick, block, dodge and a charged special.
- Five deterministic fashion themes: outfit affinity, palette, accessories and styling contribute visible points.
- The Midnight Crown connects fashion → race → duel. Each stage requires a win. A failed stage can be retried without repeating earlier victories during that run. Free play remains independent.
- Velvet and Blaze carry their banter and signature colors into the rivalry. The portrait reacts to collisions and the last remaining life. The rooftop poses reflect exhaustion and attack windup.
- Crown rewards include 250 bonus coins, 100 reputation XP, a champion title and an exclusive paint finish. The optional crown count is compatible with existing version 1 saves.
- Coins buy permanent cosmetics and cars. XP determines level; records and achievements reward replay. No purchases or servers.

## Balance

Start with 400 coins, one outfit, one hairstyle and Crimson GT. Standalone rounds award 50–200 coins. Cosmetics cost 80–240; cars cost 650 and 1000. Daily completion adds 150 coins once per local calendar day. Level increases every 300 XP.

## Presentation

Original layered vector character and vehicle art is deliberately stylized MVP artwork, not the requested finished semi-realistic production illustration. Procedural city lighting and particles provide movement. Generated sound effects are non-musical. Music and production sprite sheets remain polish work.

## Architecture

Electron owns durable storage and a narrowly scoped IPC bridge. The React renderer owns navigation and wardrobe. Phaser owns real-time scenes and input. Shared pure rules validate saves and calculate progression. A browser storage adapter supports engine development without Electron.
