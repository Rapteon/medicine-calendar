# Medicine Calendar

A small React app that generates a printable monthly calendar for tracking
medicines. Add each medicine once — when it's taken relative to food and at
which meals (breakfast, lunch, dinner) — pick a month, and the app produces
a grid with one row per day and a column per meal, listing what to take at
each meal (in intake order, with the before/with/after timing shown).

## Using it

1. Add medicines in the single Medicines form: give the name, pick its
   timing (before/with/after food; for before/after, how long — immediately,
   15/30/45/60/90/120 minutes, or a custom number of minutes, e.g. "30 min
   before food"), and tick the meals at which it is taken. Medicines are
   listed grouped by timing. In the calendar, each meal cell lists what to
   take at that meal in intake order; meals a medicine isn't taken at simply
   don't list it.
2. Use **Edit** on a medicine to rename it, change its timing, or change its
   meals — it then moves to the matching group in the list. **Delete**
   removes it (along with its tick marks).
3. Pick the year and month with the dropdowns, or step with the
   Previous / Current / Next month buttons.
4. Click a medicine in the calendar to tick it off as taken (click again to
   untick). Today is highlighted.
5. Click **Print** to print the calendar. Only the calendar is printed —
   the controls are hidden, the month title and medicine schedule appear at
   the top, column headings repeat on every page, and the whole month fits
   on a single A4 landscape sheet — printed in its own medicine-by-day tick
   grid layout (rather than the screen layout) so it stays readable.

Use the Dark/Light switch in the header to toggle between themes; the choice
is remembered, and printing always uses a clean black-on-white layout.

Medicines, tick marks, and the selected month are stored in your browser's
`localStorage`, so they are still there when you come back. Nothing leaves
your device. Clearing site data resets everything.

## Developing

```sh
npm install
npm run dev     # start the dev server
npm run build   # typecheck and build for production
npm run preview # preview the production build
npm run lint    # lint with oxlint
```

Screen styling lives in the component CSS files imported by `src/index.css`;
print-specific rules are kept separate in `src/print.css`.
