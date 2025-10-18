# stock-track-dashboard

Scaffolded from REDAME.md. Minimal runnable React + Vite + TypeScript project.

Run locally:

```bash
# install deps
npm install

# dev server
npm run dev
```

What's included:
- Vite + React + TypeScript
- Minimal layout and dashboard page
- Redux store skeleton
- MUI theme and layout component
- Dockerfile + nginx config + docker-compose for production serving

Run locally (development):

```bash
# install deps
npm install

# dev server
npm run dev
```

Build for production and serve with Docker:

```bash
# build image
docker build -t stock-track-dashboard:latest .

# run container
docker run -p 5173:80 stock-track-dashboard:latest
```

Or using docker-compose:

```bash
docker-compose up --build
```

Run inside Docker for local development (hot-reload):

```bash
# starts a node container that runs Vite and mounts your source
docker-compose up dev
```

This `dev` service mounts the project into the container and exposes port 5173. It connects to your host backend at `http://host.docker.internal:8000` by default (see `nginx/nginx.conf` for the production proxy).

Notes:
- The nginx config proxies `/api` to `host.docker.internal:8000/api` for a local backend running on the host.
- To use a backend inside Docker, add an `api` service in `docker-compose.yml` and adjust the proxy target.

Next steps:
- Add API services, charts, RTK slices, and WebSocket hooks as needed

Runtime configuration
---------------------
We ship a small `public/config.json` that is copied into the built `dist/` and served by nginx. By default it contains:

```
{
	"API_BASE_URL": "/api"
}
```

To change the API host at container runtime without rebuilding the frontend image, mount or replace `/usr/share/nginx/html/config.json` in the nginx container. Example (docker-compose override):

```yaml
	frontend:
		volumes:
			- ./runtime-config/config.json:/usr/share/nginx/html/config.json:ro
```

This lets you point the SPA at a different backend URL without rebuilding.
