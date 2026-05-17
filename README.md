# Case Shifter — Text Transformer

A fast, client-side text case transformation tool built with React and Vite.

## Features

- 8 transformation modes: UPPERCASE, lowercase, Title Case, Sentence case, tOGGLE cASE, aLtErNaTiNg, camelCase, snake_case
- Live transform while typing
- Character and word counts
- One-click copy with fallback support
- Use output as new input
- Keyboard accessible and screen-reader friendly

## Quick Start

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

## Deploy Options

### 1. Static Hosting (Vercel / Netlify / Cloudflare Pages)

```bash
npm run build
```

Upload the `dist/` folder to your platform.

### 2. Docker

```bash
docker build -t case-transformer .
docker run -p 8080:80 case-transformer
```

### 3. Docker Compose

```bash
docker-compose up --build
```

Visit `http://localhost:8080`.

## Project Structure

```
case-transformer/
├── index.html
├── package.json
├── vite.config.js
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
├── .gitignore
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── CaseTransformer.jsx
    └── index.css
```

## License

MIT
