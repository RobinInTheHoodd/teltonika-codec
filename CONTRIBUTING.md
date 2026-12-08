# Contributing

Thanks for your interest in improving `teltonika-codec`.

## Getting started

```sh
npm install
```

Requires Node.js >= 20.

## Useful scripts

| Script               | Purpose                                |
| -------------------- | -------------------------------------- |
| `npm run build`      | Build ESM + CJS bundles and type decls |
| `npm run typecheck`  | Type-check without emitting            |
| `npm test`           | Run the test suite once                |
| `npm run test:watch` | Run tests in watch mode                |
| `npm run coverage`   | Run tests with coverage                |
| `npm run lint`       | Lint the codebase                      |
| `npm run format`     | Format with Prettier                   |

## Conventions

- **Commits** follow [Conventional Commits](https://www.conventionalcommits.org/)
  (`feat:`, `fix:`, `docs:`, `test:`, `chore:`, …).
- Keep the library **dependency-free** at runtime.
- The source of truth for behaviour is the **hex vectors from the Teltonika wiki**
  (Data Sending Protocols). Any new codec path must come with vectors under
  `test/vectors/` and a corresponding test.
- Parsing untrusted bytes must stay defensive: validate before allocating, prefer
  typed errors over throwing raw `Error`, and add fuzz coverage for new parsers.

## Pull requests

1. Add or update tests (and vectors where relevant).
2. Ensure `npm run lint`, `npm run typecheck` and `npm test` pass.
3. Add a `## [Unreleased]` entry to `CHANGELOG.md`.
