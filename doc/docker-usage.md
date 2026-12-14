# Local development with Docker

Run Clozera's frontend, backend, Mailpit, and MongoDB services together with Docker
Compose. Run the following commands from the project root, where
`docker-compose.yml` is located.

## Prerequisites

- Docker Desktop or Docker Engine with Docker Compose must be installed and running.
- A `backend/.env` file must exist. If it is missing, copy the example configuration:

  ```bash
  cp backend/.env.example backend/.env
  ```

  Do not overwrite an existing `.env` file. For local development, use
  `FRONTEND_URL=http://localhost:5173` and set `BETTER_AUTH_SECRET` to a random
  string of at least 32 characters (`openssl rand -base64 32`). Compose points the
  backend's MongoDB connection to the `mongodb` service on its internal network.

- Images build from the repository root (`context: .`) because both applications
  depend on the shared `packages/shared` workspace.

- Ports `5173`, `3000`, `27017`, `1025` and `8025` must be available. For example, stop any
  local Vite server before starting the frontend container.

## Patch updates and existing databases

`docker compose up -d` checks for new `mongo:9.0` and `axllent/mailpit:v1.35`
images and recreates affected containers. Docker checks the registry on each run
and reuses layers already present locally. Running containers keep their current
images until you run Compose again. Use `docker compose build --pull` to pick up
patches from `node:26.15-alpine` when rebuilding.

MongoDB 9 uses a separate `mongodb90-data` volume.
See the [upgrade notes](../README.md#docker) before moving existing 8.0 data.

## Starting the services

```bash
docker compose up -d --build
```

This command builds the application images and starts all four services in
the background:

| Service | Address |
| --- | --- |
| Frontend | http://localhost:5173 |
| Backend | http://localhost:3000 |
| MongoDB | localhost:27017 |
| Mailpit inbox | http://localhost:8025 (SMTP on 1025) |

The API container sends every email to Mailpit, so sign-up confirmations and password
reset links appear in its inbox and never reach real addresses. Mailpit does not keep
messages across restarts. Email templates are built into the API image; rebuild it with
`--build` after changing `packages/emails`.

`--build` rebuilds the application images using the current source code and
dependencies. `-d` runs the services in the background, leaving your terminal
available. Compose waits for MongoDB's health check, then the backend's health
check, before starting the frontend.

Open **http://localhost:5173** in your browser. The web container proxies `/api`
to the `api` container (`API_INTERNAL_URL=http://api:3000`), so the browser only talks
to port 5173 and the session cookie is first-party. Use `localhost` consistently.

To check service status and follow logs:

```bash
docker compose ps
docker compose logs -f api frontend
```

Pressing `Ctrl+C` to stop following logs does not stop the services.

To verify that the backend is ready:

```bash
curl http://localhost:3000/health/ready
```

The endpoint returns `{"status":"ready"}` when ready. The database may be
empty on the first run; the startup command does not automatically seed it.

## Stopping the services

```bash
docker compose stop
```

This command stops the frontend, backend, Mailpit, and MongoDB containers. It preserves
the containers and the volume storing MongoDB data, so the data remains available
the next time you start the services.

To start them again, use the same startup command:

```bash
docker compose up -d --build
```

Use `docker compose stop` to stop services during normal development.
`docker compose down -v` also deletes volumes and can cause database data loss.
