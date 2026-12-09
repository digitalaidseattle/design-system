# Digital Aid Seattle Design System

A code-first component library for the Digital Aid Seattle website, built with MUI v6 (like the site),
designed by prompt with Claude Code and previewed in Storybook.

**Designed and built by [Paige Han](https://github.com/paige-han) for [Digital Aid Seattle](https://www.digitalaidseattle.org).**

## Get started

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run storybook
```

Storybook opens at http://localhost:6006.

Published Storybook: https://paige-han.github.io/Design-system-DAS/

## Where things live

| What | Where |
| --- | --- |
| Design tokens (colors, type, radius, spacing, breakpoints) | `src/tokens/tokens.ts` |
| MUI theme (for the website) | `src/mui/theme.ts` |
| `sx` helpers (`sp`, `rd`, `focusRing`) | `src/mui/sx.ts` |
| Components | `src/components/<Name>/` |
| Rules Claude follows | `CLAUDE.md` |
| `/new-component` command | `.claude/commands/new-component.md` |

## The loop

1. Keep Storybook running in one window.
2. Open Claude Code in this folder and describe what you want.
3. Watch Storybook update, then refine in words.

Prompts to try first:
- "Add a small size to Button: 32px tall with 16px side padding. Add it to the theme and the stories."
- "Build an FAQ section from MUI Accordion with our tokens."
- `/new-component Testimonial card: quote, name and role, with a photo option`

## Credits

- **Design and development:** [Paige Han](https://github.com/paige-han), volunteer designer at Digital Aid Seattle.
  Built from the Digital Aid Seattle Figma style guide (Foundations) and the live website's design,
  using Claude Code.
- **Illustrations** on the website: [Storyset](https://storyset.com) by Freepik.
- **Icons:** [Material Symbols](https://fonts.google.com/icons) (Apache 2.0), plus GitHub and LinkedIn marks.
- **Fonts:** Montserrat and Oswald (SIL Open Font License), via Fontsource.

## License

[MIT](LICENSE) © 2026 Paige Han. Digital Aid Seattle and anyone else may use, change and share it under the MIT terms, keeping this copyright notice. Third-party icons and fonts keep their own licenses (see Credits).
