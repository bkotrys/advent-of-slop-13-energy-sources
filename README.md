# Everyday energy

[Open the illustrated map](https://bkotrys.github.io/advent-of-slop-13-energy-sources/) · [Advent of AI Slop, Day 13](https://advent-of-slop.quesma.com/day/13/)

Explore how food fuels your cells and how sleep, hydration, movement, daylight and connection affect how energetic you feel. Each illustration opens a short explanation, a practical idea and a link to the science.

The map respects reduced-motion preferences. You can also pause the arrows and stars at any time.

## Sources

- Food and energy. [MedlinePlus on carbohydrates](https://medlineplus.gov/carbohydrates.html) and the [USDA Food and Nutrition Information Center](https://www.nal.usda.gov/programs/fnic).
- Sleep and daylight. [CDC on sleep](https://www.cdc.gov/sleep/about/index.html) and [NIOSH on light and the body clock](https://www.cdc.gov/niosh/work-hour-training-for-nurses/longhours/mod2/19.html).
- Hydration and relationships. CDC guidance on [water](https://www.cdc.gov/healthy-weight-growth/water-healthy-drinks/index.html) and [social connection](https://www.cdc.gov/social-connectedness/improving/index.html).
- Movement and fatigue. NHS advice on [everyday tiredness](https://www.nhs.uk/live-well/sleep-and-tiredness/self-help-tips-to-fight-fatigue/) and [when to seek help](https://www.nhs.uk/symptoms/tiredness-and-fatigue/).
- [Fraunces](https://fontsource.org/fonts/fraunces) and [DM Sans](https://fontsource.org/fonts/dm-sans) are bundled locally. The badge and publishing workflow come from the [Advent template](https://github.com/QuesmaOrg/advent-of-slop-template).

## How it was made

Codex used GPT-6.3 Astra, TypeScript, Vite, CSS and SVG. The built-in ImageGen tool drew the [jumping figure](./public/jumper.webp) and [six topic illustrations](./src/sources.webp). The [sharing image](./public/preview.png) is a 1200 × 630 Chrome screenshot.

Through the local browser tests of the revised map, the Codex session recorded 10,444,810 tokens, including 10,302,208 cached input tokens and 35,502 output tokens.

Run `pnpm install --frozen-lockfile` and `pnpm dev` for local development. Run `pnpm build` to type-check and build. GitHub Actions publishes pushes to `main`.
