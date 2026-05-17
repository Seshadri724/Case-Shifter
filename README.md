# Case Shifter Protocol

A no-AI, privacy-first text operations website for case conversion, cleanup, encoding, JSON formatting, and repeatable local pipelines.

## Product Promise

- No AI integration
- No accounts
- No text upload
- No backend required
- No external font requests
- Local presets stored in the browser
- Offline-ready PWA shell

## Current Capabilities

- Case tools: uppercase, lowercase, title case, sentence case
- Developer tools: camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, dot.case
- Web tools: URL slug, HTML escape, HTML unescape
- Cleanup tools: trim, normalize spaces, remove empty lines
- Line tools: dedupe, sort, reverse
- Encoding tools: URL encode/decode, Base64 encode/decode
- Data tools: JSON format and JSON minify
- Pipeline builder for repeatable transform chains
- Local preset save/load/delete

## Quick Start

```bash
npm install
npm run dev
```

Visit `http://localhost:5173`.

## Production Build

```bash
npm run build
npm run preview
```

## Deploy

This app is static after build. Deploy the generated `dist/` folder to:

- Vercel
- Netlify
- Cloudflare Pages
- GitHub Pages
- Any static host
- Docker/Nginx using the included Dockerfile

Docker:

```bash
docker build -t case-shifter-protocol .
docker run -p 8080:80 case-shifter-protocol
```

Docker Compose:

```bash
docker-compose up --build
```

## Architecture

```text
React UI
  -> local transform engine
  -> pipeline runner
  -> local preset storage
  -> PWA offline shell
```

The app intentionally avoids server-side processing. User text stays in the current browser session unless the user copies it somewhere else.

## Next Scale Layers

- Extract the transform engine into a package
- Add import/export for presets
- Add browser extension
- Add VS Code extension
- Add command palette
- Add transform test suite
- Add shareable protocol links that do not include private text

## License

MIT
