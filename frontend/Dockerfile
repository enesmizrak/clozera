# Development image. Build from the repository root: the web app uses the shared workspace package.
FROM node:26.15-alpine

WORKDIR /app
RUN npm install --global pnpm@12.30.1

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY packages/emails/package.json packages/emails/
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN --mount=type=cache,target=/root/.local/share/pnpm/store pnpm --filter . --filter @clozera/frontend... install --frozen-lockfile

COPY tooling ./tooling
COPY packages/shared ./packages/shared
COPY frontend ./frontend

WORKDIR /app/frontend
EXPOSE 5173

CMD ["./node_modules/.bin/vp", "dev", "--host", "0.0.0.0", "--port", "5173"]
