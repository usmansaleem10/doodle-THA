# Doodle Chat

A responsive, accessible chat interface built with **React + TypeScript**. It lists messages from
all participants and lets you post new ones, talking to the Doodle Chat REST API. New messages from
other participants arrive via polling.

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

It serves `http://localhost:3000` and expects a Bearer token of `super-secret-doodle-token`.

## Running the frontend

```bash
cp .env.example .env   # sets VITE_API_BASE_URL and VITE_API_TOKEN
npm install
npm run dev
```

Open the printed URL, enter a display name, and start chatting.

## Scripts

| Script                 | Purpose                             |
| ---------------------- | ----------------------------------- |
| `npm run dev`          | Start the dev server                |
| `npm run build`        | Type-check and build for production |
| `npm run test`         | Run the test suite (Vitest)         |
| `npm run lint`         | Lint with ESLint                    |
| `npm run format`       | Format with Prettier                |
| `npm run format:check` | Verify formatting                   |

## Configuration

Both values are read from the environment (never hard-coded):

- `VITE_API_BASE_URL` — API base URL (defaults to `http://localhost:3000`)
- `VITE_API_TOKEN` — Bearer token, sent on every request

The token is read once at startup and attached to every request; there is no login flow.

## Architecture

The app is a thin, layered client. Each layer is independently testable and unaware of the layer
above it:

```
components ──▶ hooks (TanStack Query) ──▶ api client ──▶ fetch ──▶ Doodle API
```

- **`src/api`** — typed API client (`apiFetch` adds the Bearer header and a request timeout),
  `getMessages`/`createMessage`, and defensive error normalization for the backend's three
  different error shapes.
- **`src/hooks`** — `useMessages` (initial load, `after`-polling, load-older), `useSendMessage`
  (optimistic send with rollback and retry), and `useIdentity` (display name in `localStorage`).
- **`src/components`** — presentational UI: `ChatView`, `MessageList`, `MessageItem`,
  `MessageComposer`, `IdentityPrompt`, `Skeleton`, and a shared `Button`.
- **`src/lib`** — small pure helpers: `config`, `time`, `mergeById`, and HTML-entity decoding.

### Single source of truth

The entire visible message list lives in exactly one place: the TanStack Query cache under the
`['messages']` key, ordered oldest → newest. Initial load, polling, load-older, and optimistic
sends all update that one cache through a single `mergeById` helper (dedupe by `_id`, incoming
wins). Polling reads its cursor from the cache and only merges strictly-newer messages, so it can
never clobber an in-flight optimistic send or already-loaded history.

## Design decisions & assumptions

- **Single shared conversation.** The API models one global message stream with a free-text
  `author` — there are no user accounts, rooms, or a "chat" to join. The name prompt exists to
  capture identity (which name to post as, and which messages render as "yours"), not to join a room.
- **Identity is a local display name** persisted in `localStorage`, so it survives refreshes.
- **Real-time via polling.** The API is REST-only, so new messages are fetched on an interval.
  Polling pauses while the tab is hidden.
- **HTML-entity decoding.** The API seeds messages containing entities (e.g. `&#39;`); they are
  decoded to plain text at the API boundary and rendered as React text nodes (auto-escaped).

## Accessibility

- The message list is a labelled `role="log"` with `aria-live="polite"` so new messages are
  announced without stealing focus.
- Full keyboard support: **Enter** sends, **Shift+Enter** inserts a newline; all controls are
  labelled and have visible focus styles.
- The loading skeleton respects `prefers-reduced-motion`.

## Testing

Vitest + React Testing Library, with MSW mocking the two endpoints (no backend needed in CI).
Coverage focuses on the critical paths: API auth/params/error mapping, `mergeById`, the
optimistic-send-vs-poll interaction, composer validation and keyboard send, list states, and an
end-to-end send flow.

```bash
npm run test
```

## Roadmap

- **WebSockets** for true real-time updates — a subscription would replace the polling tick and
  write to the same `mergeById` cache, leaving the rest of the app unchanged.
- **Authentication & user accounts** — real identities instead of a local display name.
- **Multiple rooms / conversations** once the API supports them.
- **List virtualization** for very long histories.
