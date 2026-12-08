# Vite mail example for Bolio UI

A [Vite](https://vite.dev) application with React and TypeScript that builds an inbox with Bolio UI: a navbar with search, a sidebar of folders with an unread count, a message list with checkboxes, a reading pane, and an action bar for the selected messages.

## Getting started

```bash
yarn
yarn dev
```

What to look at:

- `src/App.tsx` lays the page out with `AppShell`, `Navbar` and `Sidebar`. The sidebar collapses on small screens.
- Select messages to open the `ActionBar`. It marks them as read, archives or deletes them in one step.
- `src/data.ts` has the sample messages.

See the [Vite guide](https://bolio-ui.com/docs/guide/bolio-ui-plus-vite) to set up Bolio UI in your own project.
