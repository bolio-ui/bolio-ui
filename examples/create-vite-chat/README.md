# Vite chat example for Bolio UI

A [Vite](https://vite.dev) application with React and TypeScript that builds an AI chat with Bolio UI: a list of past conversations, a model selector, prompt suggestions, replies with reasoning, tool calls, sources and an approval step, and a prompt input that can stop a reply.

## Getting started

```bash
yarn
yarn dev
```

What to look at:

- `src/App.tsx` simulates the assistant. A reply shows `TextShimmer` while it thinks, then types itself into the conversation. Swap `send` for a call to your own API.
- `ChatConversation` follows new messages as they arrive and shows a button to jump back down after you scroll up.
- `src/data.ts` has the models, the suggestions and the sample conversations.

See the [Vite guide](https://bolio-ui.com/docs/guide/bolio-ui-plus-vite) to set up Bolio UI in your own project.
