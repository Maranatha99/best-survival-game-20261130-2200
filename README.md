# NUSA BARA — Bertahan 7 Malam

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/Maranatha99/best-survival-game-20261130-2200/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/Maranatha99/best-survival-game-20261130-2200/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

Entry for make.fun bounty **best-survival-game-20261130-2200** ("Make the best survival game", $100 in USDC, 50 places paid). Use the referral code `s11m3687` on make.fun.

**NUSA BARA — Bertahan 7 Malam** is an original survival game on a remote tropical island. By day you gather wood, stone, fruit and fiber under a bright sun; by night the grey wolves come out of the forest, and only your campfire keeps them at bay. Craft 6 recipes, face 3 named beasts, weather 4 kinds of sky, and survive until the dawn of day 8.

## What is in the game

- **Day/night cycle** — 100 seconds per day: bright day, orange dusk, dark night lit only by firelight and your torch.
- **Gather** — chop coconut palms for wood, break rocks for stone, pick berry bushes for fruit and fiber.
- **Craft (6 recipes)** — Api Unggun (campfire), Tombak (spear), Obor (torch), Pondok (shelter), Perban (bandage), Jebakan (trap).
- **Threats (3 beasts)** — Serigala Kelabu hunts in packs at night and fears fire; Babi Hutan charges by day; Ular Belang hides in the grass and bites.
- **Weather** — from night 3 onward, dusk storms bring rain, hungry wolves and thirsty fires.
- **Survival** — health and hunger bars, eat fruit and meat, sleep in your shelter to skip a night, win by surviving 7 nights.

## How to play

Serve the game locally and open it in desktop Chrome:

```sh
node serve.ts
# open http://localhost:8080
```

- **Move** — WASD or arrow keys. **Gather / use** — E (or click a resource). **Attack** — Space (needs a spear). **Crafting** — C, then click a recipe or press 1–6. **Eat fruit** — F. **Eat meat** — G.
- Keep the campfire fed with wood (E near the fire). Sleep in the pondok at night (E near it) to skip the night and heal.
- The engine is written from scratch in plain JavaScript and canvas — no library and no network request. All sounds are synthesized with WebAudio.
