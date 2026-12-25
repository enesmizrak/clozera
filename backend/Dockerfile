# Development image. Build from the repository root: the API uses the shared workspace package.
FROM node:26.15-alpine

WORKDIR /app
RUN npm install --global pnpm@12.30.1

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY packages/emails/package.json packages/emails/
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN --mount=type=cache,target=/root/.local/share/pnpm/store pnpm --filter . --filter @clozera/backend... install --frozen-lockfile

COPY tooling ./tooling
COPY packages/shared ./packages/shared
COPY packages/emails ./packages/emails
COPY backend ./backend
RUN pnpm --filter @clozera/emails run build

WORKDIR /app/backend
EXPOSE 3000

CMD ["node", "--watch", "src/server.ts"]
