# Contributing to Typer Escape Artist

Thanks for your interest in contributing! This project intentionally uses **zero runtime npm dependencies** so anyone can clone, test, and run it in seconds.

## Development Workflow

1. Fork & clone the repository.
2. Run a local static server: `npm run serve` (or `npx serve .`) and open `http://localhost:8080`.
3. Run tests before submitting a PR:
   ```bash
   npm test
   npm run build
   ```

## Ideas for Contributions

- **New silly monster quips & typing prompts**: Edit `src/data/levels.js`.
- **New themes or heroes**: Add sprite definitions in `src/sprites.js` and `src/data/heroes.js`.
- **Accessibility & mobile UX improvements**: Keep all asset paths relative (`./...`) so GitHub Pages subpath hosting works seamlessly.

All contributions are licensed under the [Apache License 2.0](./LICENSE).
