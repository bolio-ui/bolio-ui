# Vite finances example for Bolio UI

A [Vite](https://vite.dev) application with React and TypeScript that builds a personal finances page with Bolio UI: stat tiles with a trend, an area chart of income and expenses, a donut chart of spending, a ranked list of merchants, and a transactions table you can search and filter.

## Getting started

```bash
yarn
yarn dev
```

What to look at:

- `src/App.tsx` imports the charts from `@bolio-ui/core/charts`. They need the [recharts](https://recharts.org) package, which is in `package.json`, and everything else comes from `@bolio-ui/core`.
- The transactions table filters with a search field and a `SegmentedControl`, and shows an `EmptyState` when nothing matches.
- `src/data.ts` has the sample data.

See the [Vite guide](https://bolio-ui.com/docs/guide/bolio-ui-plus-vite) to set up Bolio UI in your own project.
