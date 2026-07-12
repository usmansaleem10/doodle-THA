# Doodle Chat

A responsive, accessible chat interface built with React + TypeScript that lists messages from all
senders and lets you post new ones, talking to the Doodle Chat API.

## Prerequisites

- Node 20+
- Docker (to run the backend API locally)

## Running the backend

The API lives in a separate repository:
[frontend-challenge-chat-api](https://github.com/DoodleScheduling/frontend-challenge-chat-api).
Clone it and start it with Docker:

```bash
docker compose up
```

It serves `http://localhost:3000` with a Bearer token of `super-secret-doodle-token`.

## Running the frontend

```bash
cp .env.example .env
npm install
npm run dev
```

## Scripts

- `npm run dev` — start the dev server
- `npm run build` — type-check and build for production
- `npm run test` — run the test suite
- `npm run lint` — lint with ESLint
- `npm run format` — format with Prettier

## Architecture

_Documented in the final README._

## Roadmap

_Documented in the final README._
