# Vite CRM example for Bolio UI

A [Vite](https://vite.dev) application with React and TypeScript that builds a sales CRM with Bolio UI: stat tiles with a trend, a pipeline board where deals move between stages, and a contacts grid with sorting, CSV export and bulk actions.

## Getting started

```bash
yarn
yarn dev
```

What to look at:

- `src/App.tsx` keeps the pipeline in `Kanban` columns. Drag a deal to Won to see a toast, or use the keyboard to move it.
- The Contacts tab uses `DataGrid` with `selectable`. Selecting rows opens an `ActionBar`.
- `src/data.ts` has the sample deals and contacts.

See the [Vite guide](https://bolio-ui.com/docs/guide/bolio-ui-plus-vite) to set up Bolio UI in your own project.
