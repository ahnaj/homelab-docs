# Homelab

Personal homelab documentation with a Next.js static frontend and a small Rust server.

## Local development

```bash
npm install
npm run dev
```

## Production image

```bash
docker build -t homelab-docs .
docker run --rm -p 3000:3000 homelab-docs
```
