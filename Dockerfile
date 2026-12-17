FROM node:22-alpine AS frontend
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY app ./app
COPY public ./public
COPY next.config.ts tsconfig.json next-env.d.ts ./
RUN npm run build

FROM rust:1.92-alpine AS server
RUN apk add --no-cache musl-dev
WORKDIR /src
COPY server ./
RUN cargo build --release

FROM alpine:3.23
RUN adduser -D -H app
COPY --from=frontend /app/out /site
COPY --from=server /src/target/release/homelab-server /usr/local/bin/homelab-server
USER app
EXPOSE 3000
CMD ["homelab-server"]
