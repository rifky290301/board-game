FROM oven/bun:1.5.0-alpine AS source
WORKDIR /app
COPY package.json bun.lock ./
COPY apps/web/package.json apps/web/
COPY apps/server/package.json apps/server/
COPY packages/game/package.json packages/game/
RUN bun install --frozen-lockfile
COPY . .

FROM source AS build-web
ENV NEXT_TELEMETRY_DISABLED=1
RUN bun run build

FROM source AS build-server
RUN bun build apps/server/src/index.ts --target=bun --outfile=/out/server.js

FROM oven/bun:1.5.0-alpine AS web
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build-web --chown=bun:bun /app/apps/web/.next/standalone ./
COPY --from=build-web --chown=bun:bun /app/apps/web/.next/static ./apps/web/.next/static
USER bun
EXPOSE 3000
CMD ["bun", "apps/web/server.js"]

FROM oven/bun:1.5.0-alpine AS server
WORKDIR /app
ENV NODE_ENV=production PORT=3001
COPY --from=build-server /out/server.js ./
USER bun
EXPOSE 3001
CMD ["bun", "server.js"]
