# Design: Shadoword desktop

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the
file is the rule.

## System

- Genre: modern-minimal
- Shape: app screen. A dictation book on a desk: the sidebar and title bar are the desk, the work
  area is paper, and panels are sheets lying on it.
- Theme: Furrow, with its tangerine replaced by the brand's scarlet
- Axes: light/grotesk-sans/warm, posture: committed
- Signature: the dictation page. Its ink plate turns scarlet and fills with lit cells while the
  microphone is open.

## Rules

- **Scarlet is the microphone.** Only the record key, the live plate, the input meter, the caret and
  the runtime card's recording state use it. Ink marks selection, focus and every other primary
  action, so a focused field never looks like a failed one.
- **States are told by shape, then colour.** Disc: ready. Diamond: needs a look. Triangle: down.
  Turning ring: working. The word beside the glyph is required.
- **One sheet deep.** A panel holds ruled rows, never another card.
- Red Hat Display 600 for headings, Red Hat Text 400 and 500 for everything else. Red Hat Mono is for
  paths, model and token ids, shortcuts and number fields. Nothing is set below 12px.
- Labels are sentence case and untracked. No eyebrows, no strings joined with middle dots.
- Settings rows put the label left and a control of `--control-width` right.

## Tokens

[`src/routes/tokens.css`](src/routes/tokens.css) is the source of truth, for light and dark. The mode
follows the operating system; there is no switch in the app. The roles:

- Surfaces: `desk`, `paper`, `paper-2` (sheet), `paper-3` (well, selected row), `grid`
- Inks: `ink`, `ink-2`, `muted` (also field edges), `rule`, `edge`
- Microphone: `accent`, `accent-ink`, `live`, `live-cell`; `brand` belongs to the mark
- Plate: `plate`, `plate-ink`, `plate-muted`
- State: `success`, `warning`, `error`, `error-soft`
- Radii: 4px chips, 6px controls, 10px sheets, 14px the dictation page

`src/routes/layout.css` adds the utilities `row-title`, `row-note`, `hint`, `notebook-grid` and
`writing-lines`, and maps the names shadcn-svelte generates onto these roles.

## Controls

- Primary: ink fill, 6px, 36px high (32px `sm`)
- Secondary: sheet fill with a hairline edge, same radius and heights
- Record: scarlet fill, turning ink with a stop glyph while recording. One per window.
- Destructive: error text on an outline; the filled form appears only in a confirmation

## Motion

- Character: still. Colour changes over 120 to 220ms and the live cell field are all there is.
  Only colour, `transform` and `opacity` move, and reduced motion ends everything at once.

## Exports

`tokens.css` in this project, already in Tailwind v4 `@theme` form.
