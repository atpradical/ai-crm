# AGENTS.md

Rules for humans and coding agents working in this repository.

## Stack and style

- Node.js 22.9+, ES modules (`.mjs`), Hono. No build step, no tests yet.
- Object literals only: no classes, no DI containers. One exported object per file.
- File names: `<name>.<role>.mjs`, both parts in kebab-case. Roles: `use-case`, `presenter`, `router`, `app`, `client` (adapters). Files without a role keep a plain name (`config.mjs`, `index.mjs`).
- The exported object is the camelCase of name + role: `weather.use-case.mjs` → `weatherUseCase`, `weather-api.client.mjs` → `weatherApiClient`, `telegram-webhook.router.mjs` → `telegramWebhookRouter`.
- Configuration comes only from `src/config.mjs`, which reads environment variables and throws at startup when a required one is missing. No other module reads `process.env`.
- External API base URLs are optional config with a public default (`JOKE_API_BASE_URL`, `DOG_API_BASE_URL`), so a failing service can be simulated without code changes.
- Secrets live in `.env` / `.env.local` (git-ignored) or in the Render dashboard. Only `.env.example` is committed.

## Layers

| Layer | Folder | Responsibility | Examples |
|---|---|---|---|
| Presentation | `src/presentation` | HTTP routes, webhook auth, command parsing, response texts (presenters) | `http.app.mjs`, `telegram-webhook.router.mjs`, `health.router.mjs`, `*.presenter.mjs` |
| Application | `src/application` | One use case per command: validates arguments, calls adapters, chooses which presenter method to call | `weather.use-case.mjs` |
| Adapters | `src/adapters` | Calls to external services: build request, check `response.ok`, validate payload, return plain data or `null` for "not found", throw on failures | `weather-api.client.mjs` |
| Bootstrap | `src/index.mjs`, `src/config.mjs` | Read config, start the server, register the webhook | |

## Dependency rule

- Allowed: `presentation → application → adapters`. Any layer may import `config.mjs`.
- Adapters import nothing from the project except `config.mjs`.
- **Temporary exception:** a use case may import its own presenter from `presentation` (`application → presentation`). Only presenters, never routers.
- The router never calls a non-Telegram adapter directly. It only parses the command, calls a use case and sends the returned text through `telegram-api.client.mjs`.
- A use case whose reply is not text (e.g. `/dog` photo) sends it itself through `telegram-api.client.mjs` (application → adapters) and returns `null`; it returns text only for errors. The router sends nothing for `null`.
- Exception without a use case: for unknown messages the router takes the text from `default-reply.presenter.mjs` (no business logic, presentation → presentation).
- The webhook always answers 200 once the update is accepted, even if sending the reply failed (log it). A non-2xx makes Telegram redeliver the update and replies arrive late and out of order.

## Presenters

- One presenter per use case: `<command>.presenter.mjs` exporting `<command>Presenter`.
- Presenters only build and return strings. No I/O, no adapters, no business decisions.
- Method names: `present(data)` for a text success (omit it when success is not text, as in `/dog`), `present<Case>()` for other outcomes (`presentUsage`, `presentServiceError`, `presentCityNotFound`, ...).
- All user-facing text lives in presenters, not in use cases or routers.
- Presenters may receive data shaped by the adapter (e.g. joke `{type: "single" | "twopart", ...}`) and decide only how it looks.

## Adding a command

Follow the `/weather` path: `<service>-api.client.mjs` → `<command>.use-case.mjs` → `<command>.presenter.mjs` → regex and branch in `telegram-webhook.router.mjs` → `/start` text → C4 component diagram `docs/c4/component/<command>.puml` → manual check table in `README.md`.

## Design decisions

| Topic | Decision |
|---|---|
| `/joke` category | Not validated locally: any single word goes to JokeAPI; `error: true, code: 106` → "category not found" (covers unknown categories and categories without safe jokes, e.g. `Dark`). Other errors → "service unavailable". |
| `/joke` extra words | More than one word after the command → "not understood" with the format hint. |
| `/convert` | `<amount> <from> <to>` per spec; Frankfurter `quotes` param. |
| `/start` | Greets by Telegram `first_name`, without a name if it is missing. |
| `/dog` photo | `dog.use-case` gets the URL from Dog CEO and calls `sendPhoto` itself, so "Telegram rejected the photo" (AC-6) is handled in the use case with its own presenter text. Words after `/dog` are ignored; no caption. |
| `/dog` response check | Adapter accepts only `status: "success"` with an `https://` URL in `message`; anything else is "service unavailable". |

## Planned evolution

- Replace the `application → presentation` exception with use cases returning result objects and the router choosing the presenter.
- Add automated tests for use cases and presenters (adapters mocked).
- Move command routing from one regex to a command table when there are more commands.
- Add structured logging and a retry policy for external APIs.
