# Vite pricing page example for Bolio UI

A [Vite](https://vite.dev) application with React and TypeScript that has a pricing page with three plans, a monthly and yearly switch, and a list of questions.

## Getting started

```bash
yarn
yarn dev
```

What to look at:

- `src/App.tsx` switches the prices with a `SegmentedControl`, marks the recommended plan with a `Badge` and a thicker border from the theme palette, and lists the features with `List` and a check icon from `@bolio-ui/icons`.
- `src/data.ts` has the plans and the questions. Change the numbers there.

See the [Vite guide](https://bolio-ui.com/docs/guide/bolio-ui-plus-vite) to set up Bolio UI in your own project.
