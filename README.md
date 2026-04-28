# Privacy Peek Extension

Chrome extension for showing Privacy Peek analysis at decision-making moments while browsing.

## Stack

- Plasmo
- React
- TypeScript
- Chrome Manifest V3

## Features

- Reads the active tab domain and looks up an existing Privacy Peek score.
- Shows the overall privacy score, reasoning, category scores, and dashboard link.
- Starts a new analysis through `POST /api/analyze` when a site has no score.
- Polls `GET /api/job` until the analysis completes, then reloads the score.
- Detects login/sign-up and privacy/terms pages with a content script and badge.
- Stores only extension settings locally; no browsing history or personal user data is collected.

## Setup

```bash
pnpm install
cp .env.example .env
```

Set `PLASMO_PUBLIC_API_BASE_URL` to the Convex HTTP deployment URL, for example:

```bash
PLASMO_PUBLIC_API_BASE_URL=https://your-convex-deployment.convex.site
PLASMO_PUBLIC_DASHBOARD_URL=https://privacypeek.vercel.app
```

You can also set these values from the extension options page after loading the extension.

## Development

```bash
pnpm dev
```

Load the generated development extension from `build/chrome-mv3-dev` in Chrome.

## Production Build

```bash
pnpm build
pnpm package
```

The packaged extension ZIP is generated under `build/`.
