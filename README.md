# Sourdough

A baker's percentage calculator built with [Exact](https://github.com/expo/exact). Total flour is 100%; every other ingredient is a percent of it. Change the total flour and every ingredient gram rescales; change an ingredient's percent or gram and the other converts. Values are remembered across launches.

## What it does

- **Total flour** is the base (100%). A slider and text field set it in grams.
- **Ingredients** — whole wheat flour, water, starter, salt — each show a percent of total flour and a gram weight.
- Editing a percent recomputes the grams; editing grams recomputes the percent. Invalid input keeps the last valid value.
- A slider scrubs total flour and every ingredient gram rescales proportionally from its held percent.
- Values persist across launches (`persist` state).

## App architecture

Three files, following Exact's "write the web, ship the platform" model:

| File | Role |
|---|---|
| `app.contract` | The view **and** the baker-ratio logic. Declares `fn gramOf` / `fn pctOf` (lines 9–10), all persisted `state` for each ingredient's percent and gram text (lines 14–27), and the `setTotal` / `commit*` / `edit*` actions (lines 30–139) that convert between percent and grams, rescale every ingredient when total flour changes, and keep the last valid value on invalid input. CSS layout and HTML-ish names (`main`, `header`, `scroll`, `section`, `row`, `text`, `input`), platform roles (`aria-label`, `role="heading"`). No colours are written — surfaces and text come from the host, so dark mode is free. |
| `app.ts` | The data module. Empty here — all data lives in the view's persisted state, so there are no external sources and `grants = ''`. |
| `app.json` | The manifest: name `Sourdough`, bundle id `io.teamflag.sourdough`, hosts `web`, `ios`, `macos`. |

### How the math works

`gramOf(pct, total) = round(pct / 100 * total * 10) / 10` — one decimal place.

`pctOf(gram, total) = round(gram / total * 100 * 10) / 10` — one decimal place.

Each ingredient holds its own percent and gram text. `commit*` actions parse, validate (`>= 0`), and write both representations together using a `let` binding so the just-assigned value is read correctly (writes land at action end in Exact).

### Platforms

- **Web** — `bun exact.mjs web` (dev loop, rebuilds on save) or `bun exact.mjs test web` / `bun exact.mjs verify web`.
- **iOS simulator** — `bun exact.mjs setup --check --platform ios` (from the Exact checkout, names what's missing), then `bun exact.mjs ios --run`.
- **macOS** — `bun exact.mjs mac --run`.

## Commands (from this directory)

```
bun exact.mjs web                  # dev server, URL printed
bun exact.mjs test web             # run app.test.contract (6 tests)
bun exact.mjs verify web           # build + tests + screen checks at two sizes and largest text
bun exact.mjs contract build app.contract --json --errors-only  # type check, [] = clean
bun exact.mjs ios --run            # iOS simulator (after `setup --check --platform ios`)
bun exact.mjs mac --run            # Mac windowed app
```

## Notes

- Replaces a previous Expo/React Native + Next.js hybrid. All `android/`, `ios/*.xcodeproj`, `src/`, `metro.config.js`, `next.config.js`, `package-lock.json`, etc. were removed.
- The app is consumed from the Exact checkout at `/Users/kevinnguy/kevinnguy/exact` (`.exact/checkout` symlink). `bun exact.mjs` resolves it automatically.
- Bun 1.4.5+ and Rust 1.100.1 are required (`~/.bun/bin` and `~/.cargo/bin` on PATH).
