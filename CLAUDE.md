# House Manager

Project background is in `.adf/project-context.md`.

## Code rules

- **No styling in pages.** Files under `app/` only put components together. All styling happens in components under `src/components/`: no `StyleSheet`, `style` props or colour values in a page. If a page needs a new look or spacing, make or extend a component.

- **Colours come from `src/theme/colors.ts`.** Never write a colour value in a component. Text gets its colour from `tone`.

## Git

- Do not add co-author lines to commits.
