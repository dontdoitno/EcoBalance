# Built with the monorepo root as context (see docker-compose.yml) so pnpm
# can resolve the "@ecobalance/contracts": "workspace:*" dependency.
FROM node:22-slim AS base

RUN corepack enable

WORKDIR /app

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/contracts ./packages/contracts
COPY apps/web ./apps/web

RUN pnpm install --frozen-lockfile --filter @ecobalance/web...

WORKDIR /app/apps/web

EXPOSE 3000

FROM base AS production
ARG NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
ENV NEXT_PUBLIC_API_BASE_URL=${NEXT_PUBLIC_API_BASE_URL}
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm build
ENV NODE_ENV=production
CMD ["pnpm", "start", "--hostname", "0.0.0.0"]

FROM base AS development
CMD ["pnpm", "dev"]
