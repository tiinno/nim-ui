# Changelog

All notable changes to `@nim-ui/components` are recorded here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and
the project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.2.0] - 2026-12-28

A minor bump because accessible roles, names and descriptions changed. No prop was
removed or renamed. Tests and selectors that match on them may need the updates below.

### Added

- New entry point `@nim-ui/components/styles/isolated`: opt-in styles for Button,
  Card, Text and Separator that apply only inside `[data-nim-ui]`, without resets or
  global token names. For trying the kit in an app that has its own global CSS.

### Changed

- **ViewSwitcher is announced as a group of toggle buttons, not as tabs.** The
  root moved from `role="tablist"` to `role="group"`, and each item is a plain
  button with `aria-pressed` instead of `role="tab"` with `aria-selected`. The
  tab roles promised arrow keys and a tabpanel that the component never had.
  Clicking, Tab, Enter and Space work as before. Update anything that finds
  items by role or attribute: `getByRole('tab')` becomes `getByRole('button')`,
  `getByRole('tablist')` becomes `getByRole('group')`, and `[aria-selected]`
  becomes `[aria-pressed]`.
- **An unlabelled TimePicker is named "Choose time" plus its value**, such as
  "Choose time 09:00", instead of only "Choose time". The phrase is now visually
  hidden text in the trigger rather than an `aria-label`. An exact match such as
  `getByLabelText('Choose time')` needs `getByRole('button', { name: /choose time/i })`.

### Fixed

- A ViewSwitcher view that is cut off at the edge of a scrolling bar is scrolled
  fully into it when it is chosen or reached by keyboard. It used to stay clipped.
- FormField now sets `aria-invalid` on its control when `error` is given, and
  points the control's `aria-describedby` at the error or helper text. Either
  attribute already on the control is kept.
- DatePicker, DateRangePicker, TimePicker, DateTimePicker, DateTimeRangePicker,
  DateFilter, MultiSelect, TagsInput and FileUpload accept `aria-describedby` and
  `aria-invalid` and pass them to their focusable element. They were dropped
  before, so a FormField error on these controls never reached a screen reader.
- Select and Combobox accept `id`, `aria-describedby` and `aria-invalid` and pass
  them to their trigger, so either one directly inside a FormField is now
  labelled and described. An `id` or `aria-invalid` on the trigger itself wins; an
  `aria-describedby` on it is kept with the FormField message added after it.
- An associated label now names the TimePicker trigger. The fixed `aria-label`
  overrode it, so two time fields in one form sounded identical.
- Slider and QuantitySelector inside a FormField pass its label, error and invalid
  state to their thumbs and number input. `id`, `aria-describedby` and
  `aria-invalid` also stay on the wrapper, so selectors on it still match.
- `aria-label` and `aria-labelledby` on Slider now name its thumbs. They were set on
  the root, which has no role, so the thumb was still announced as "Value". Range
  thumbs add their own end, such as "Price Minimum value". `aria-labelledby` wins over
  `aria-label`, and either wins over a FormField label. Neither attribute is on the
  root any more, so a selector such as `[aria-label="Volume"]` now matches the thumb.
- A labelled DatePicker, DateRangePicker, TimePicker, DateTimePicker,
  DateTimeRangePicker or DateFilter now has its current value or placeholder in its
  accessible description, before any error or helper text. The label replaced it in
  the name, so a TimePicker set to 17:00 was announced as only "Cutoff time". An
  exact match on such a trigger's description needs the value added.

## [0.1.1] - 2026-08-09

### Fixed

- Centered DatePicker, DateTimePicker, and TimePicker trigger content, covering
  both the single-value and range variants where a component has them.
- Improved CartItem responsiveness and replaced its separate quantity buttons
  with the compact QuantitySelector control.
- Corrected QuantitySelector sizing, glyph alignment, and number-field
  centering across `sm`, `md`, and `lg` variants.
- Increased the large Progress track height and made its percentage label
  readable over the fill.
- Clarified the related documentation examples, labels, and product imagery.

## [0.1.0] - 2026-08-06

First tagged version. `0.1.0` rather than `1.0.0` deliberately: the kit is
complete enough to use, and its API is not frozen — a minor bump may still
change a prop or a variant name. Wait for `1.0.0` before depending on the
surface staying put.

Everything below had accumulated under Unreleased while the package sat at
`0.0.0`; this is the release that ships it.

### Added

- New entry point `@nim-ui/components/reduced-motion.css`, holding the global
  reduced-motion damper (the `*` / `!important` reset that clamps every
  animation and transition under `prefers-reduced-motion: reduce`).

- Per-component reduced-motion cover for every transition in the kit that can
  move something — the accordion and tree-view chevrons, the switch thumb, the
  meter / progress / bar-chart fills, the product-card zoom, the card lift and
  the toast swipe. Each switches the `transition-property` longhand off in its
  own class string, so it stands on its own rather than relying on the blanket
  damper below. Guarded by `packages/ui/src/motion-reduce.test.ts`.

### Changed

- That damper moved out of `tokens.css`, where it rode along with the design
  tokens. Sites that import `tokens.css` directly rather than the bundle (as
  this repo's docs site does) need the new import if they want it.

- **The blanket damper is no longer part of the default bundle.**
  `src/styles.css` no longer imports it, so `@nim-ui/components/styles` — and
  therefore anything that ships it — no longer installs an application-wide
  motion reset. That reset is an **application-level** decision: the selector is
  `*`, the declarations are `!important` and the rule is unlayered, so it
  reached every element in the consumer's application, including code the kit
  does not own, with no way to opt out. The file is still published and
  unchanged; to get exactly the previous behaviour back, add one line to your
  own stylesheet:

  ```css
  @import '@nim-ui/components/reduced-motion.css';
  ```

  **The kit still honours `prefers-reduced-motion` on its own, with no consumer
  code.** Overlays, menus, toasts and the rest each ship a
  `motion-reduce:animate-none` counterpart in the component itself, and every
  movement-bearing transition ships the counterpart described above. Both are
  guarded by `packages/ui/src/motion-reduce.test.ts` and are unaffected by this
  change.

  **What does change: loading indicators now animate at full speed under
  `prefers-reduced-motion: reduce`.** `Spinner`, `Skeleton`, `Dot`, `StatusPill`
  and `Button`'s loading state carry a bare `animate-spin` / `animate-pulse`,
  and this reset was the only thing reaching them. That is intended, not a
  regression: for a loading indicator the motion *is* the information, and WCAG
  2.2 SC 2.2.2 exempts an activity indicator on that basis. It is also better
  than the previous behaviour, where the reset did not slow those loops but
  stopped them dead — after one 0.01ms iteration the indicator sat motionless,
  which reads as a hung interface rather than as work in flight. Add the import
  above if you would rather have them stopped.

  Colour and opacity transitions (~55 sites) also stop being clamped. A
  crossfade moves nothing, so this is the intent rather than a side effect.

  **Not a semver event.** It landed before the first publish, so nothing was
  ever released with the old behaviour: there is no version to bump and no
  migration to run. It is simply what `0.1.0` ships. The restore line above is
  for anyone who was consuming the package from the workspace and wants the
  previous behaviour back.
