# Vite account pages example for Bolio UI

A [Vite](https://vite.dev) application with React and TypeScript that has a sign in page and a settings page with Bolio UI forms.

## Getting started

```bash
yarn
yarn dev
```

What to look at:

- `src/SignIn.tsx` validates the fields with `useForm`, shows a pending submit on the button, and puts a server answer on the password field with `setFieldError`. Try the password `password`.
- `src/Settings.tsx` has three tabs: a profile form that enables Save only when something changed, toggles for notifications, and a password form that checks that both new passwords match.
- `src/App.tsx` switches between the two pages with one piece of state. Replace it with your router and your own request.

See the [Form recipes](https://bolio-ui.com/docs/guide/form-recipes) and the [Vite guide](https://bolio-ui.com/docs/guide/bolio-ui-plus-vite) for more.
