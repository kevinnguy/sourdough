# Sourdough

A baker's percentage calculator built with [Exact](https://github.com/expo/exact). Total flour is 100%; every other ingredient is a percent of it. Change the total flour and every ingredient gram rescales; change an ingredient's percent or gram and the other converts. Values are remembered across launches.

## What it does

- **Total flour** is the base (100%). A slider and text field set it in grams; −10/+10 buttons step it by 10 g, and Reset restores the defaults.
- **Total dough** shows the sum of every part with a stacked composition bar and legend.
- **Ingredients** — whole wheat flour, water, starter, salt — each show a percent of total flour and a gram weight, plus a read-only Remaining flour row (the flour that is not whole wheat).
- Editing a percent recomputes the grams; editing grams recomputes the percent. Invalid input keeps the last valid value.
- A slider scrubs total flour and every ingredient gram rescales proportionally from its held percent.
- Values persist across launches (`persist` state).

## App architecture

Five files, following Exact's "write the web, ship the platform" model:

| File | Role |
|---|---|
| `app.contract` | The view **and** the baker-ratio logic. Declares `fn gramOf` / `fn pctOf`, all persisted `state` for each ingredient's percent and gram text, the `derive`d remaining flour and total dough, and the `setTotal` / `stepTotal` / `reset` / `commit*` / `edit*` actions that convert between percent and grams, rescale every ingredient when total flour changes, and keep the last valid value on invalid input. CSS layout and HTML-ish names (`main`, `header`, `scroll`, `section`, `row`, `text`, `input`), platform roles (`aria-label`, `role="heading"`). The dark brand comes from `app.forma` tokens (`var(--color-…)`), not literals in the contract. |
| `app.forma` | The brand: the dark palette as fixed-scheme tokens (page `#12100E`, card `#1C1916`, accent `#E8A951`, focus ring `#F5C57E`) and the `font-display` / `font-body` stacks. |
| `assets/fonts/` | The brand fonts as bundled static TTFs, declared by `font` in `app.contract`: Bricolage Grotesque 500/700 and Figtree 400/500/600, instanced from the Google Fonts variable fonts (Bricolage at opsz 96, its default). No webfont link is needed. |
| `app.ts` | The data module. Empty here — all data lives in the view's persisted state, so there are no external sources and `grants = ''`. |
| `app.json` | The manifest: name `Sourdough`, bundle id `io.teamflag.sourdough`, hosts `web`, `ios`, `macos`. |

### How the math works

`gramOf(pct, total)` and `pctOf(gram, total)` are declared at the top of `app.contract`, one decimal place each:

```
gramOf(pct, total) = round(pct / 100 * total * 10) / 10
pctOf(gram, total) = round(gram / total * 100 * 10) / 10
```

### Platforms

- **Web** — `bun exact.mjs web` (dev loop, rebuilds on save) or `bun exact.mjs test web` / `bun exact.mjs verify web`.
- **iOS simulator** — `bun exact.mjs setup --check --platform ios` (from the Exact checkout, names what's missing), then `bun exact.mjs ios --run`.
- **macOS** — `bun exact.mjs mac --run`.

## Commands (from this directory)

```
bun exact.mjs web                  # dev server, URL printed
bun exact.mjs test web             # run app.test.contract (12 tests)
bun exact.mjs verify web           # build + tests + screen checks at two sizes and largest text
bun exact.mjs contract build app.contract --json --errors-only  # type check, [] = clean
bun exact.mjs ios --run            # iOS simulator (after `setup --check --platform ios`)
bun exact.mjs mac --run            # Mac windowed app
```

## Notes

- The redesign kept the shipped logic as-is: flour defaults to 400 g, the slider runs 0–1500 g in steps of 10, and percents and grams round to one decimal on commit. The design's 460 g default was not adopted; its 460/500 g figures are covered by tests as arithmetic checks.
- The design's `#F5C57E` focus ring is not expressed: Exact refuses `:focus-visible` state parts on native controls (inputs and buttons keep the platform's focus indication, `lower-state-target`). The token stays in `app.forma` for a later use on a box of the app's own.
- Type sizes are fixed pixels by design (the brand's 64/32/20/18/16/15/14/13 px scale); `verify web` lists them as 28 `fixed-type` findings. They are intentional — the largest-text check passes with nothing spilling — so they are not recorded in `app.json`'s `verify.accept`, which would need a testId on every labelled run.
- Replaces a previous Expo/React Native + Next.js hybrid. All `android/`, `ios/*.xcodeproj`, `src/`, `metro.config.js`, `next.config.js`, `package-lock.json`, etc. were removed.
- The app is consumed from the Exact checkout at `/Users/kevinnguy/kevinnguy/exact` (`.exact/checkout` symlink). `bun exact.mjs` resolves it automatically.
- Bun 1.4.5+ and Rust 1.100.1 are required (`~/.bun/bin` and `~/.cargo/bin` on PATH).
