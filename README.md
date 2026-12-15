# The energy within

[Watch the animation](https://bkotrys.github.io/advent-of-slop-13-energy-sources/) · [Advent of AI Slop, Day 13](https://advent-of-slop.quesma.com/day/13/)

Follow glucose and oxygen into a human muscle cell. Six scenes show glycolysis, the Krebs cycle, electron transport, ATP synthase and a muscle contraction. The 60-second sequence loops automatically. Select the animation to skip ahead, or use the chapter strip, arrow keys and speed control. Reduced-motion mode starts paused.

In [electron transport](https://bkotrys.github.io/advent-of-slop-13-energy-sources/#transport), turn off oxygen and watch the gradient drain. Switch to [ATP synthase](https://bkotrys.github.io/advent-of-slop-13-energy-sources/#synthase) to see how the motor responds. Particle counts, proportions and rates are illustrative.

## Sources

- Food and oxygen. [NIDDK on digestion](https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works) and [NHLBI on respiration](https://www.nhlbi.nih.gov/health/lungs/respiratory-system).
- Glucose breakdown. OpenStax on [glycolysis](https://openstax.org/books/biology-2e/pages/7-2-glycolysis), [pyruvate and the citric acid cycle](https://openstax.org/books/biology/pages/7-3-oxidation-of-pyruvate-and-the-citric-acid-cycle) and [metabolism without oxygen](https://openstax.org/books/biology-2e/pages/7-5-metabolism-without-oxygen).
- ATP production. [Molecular Biology of the Cell](https://www.ncbi.nlm.nih.gov/books/NBK26882/), [oxidative phosphorylation](https://www.ncbi.nlm.nih.gov/books/NBK9885/) and [RCSB PDB-101 on ATP synthase](https://pdb101.rcsb.org/motm/72).
- Muscle work. [NIGMS on ATP](https://nigms.nih.gov/biobeat/2022/11/science-snippet-atps-amazing-power) and [actin and myosin](https://www.ncbi.nlm.nih.gov/books/NBK9961/).
- [DM Sans](https://fontsource.org/fonts/dm-sans) and [Instrument Serif](https://fontsource.org/fonts/instrument-serif) are bundled locally. The badge and deployment workflow come from the [Advent template](https://github.com/QuesmaOrg/advent-of-slop-template).

## How it was made

Codex used GPT-6.3 Astra, TypeScript, Canvas, SVG and Vite. Built-in ImageGen produced the [body](./src/body.webp), [cell interior](./src/cell.webp) and [mitochondrion](./src/mitochondrion.webp). The particle paths, membrane, turbine and moving filaments are drawn in code. The [sharing image](./public/preview.png) is a 1200 × 630 Chrome screenshot.

Through local development and browser testing, including earlier versions, Codex recorded 28,980,163 tokens, including 28,567,228 cached input tokens and 79,175 output tokens.

Run `pnpm install --frozen-lockfile` and `pnpm dev` for local development. Run `pnpm build` to type-check and build. GitHub Actions publishes pushes to `main`.
