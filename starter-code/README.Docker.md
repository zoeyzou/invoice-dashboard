### Building and running your application

1. **Set up the database** (the app needs PostgreSQL). From `starter-code`:
   - Copy `.env.example` to `.env` and set `DATABASE_URL` (see [docs/DATABASE_SETUP.md](docs/DATABASE_SETUP.md)).
   - Run `./start-database.sh` to start Postgres, then `npm run db:setup` to apply the schema and seed.

2. **Build and run the app in Docker:**

   ```bash
   docker compose up --build
   ```

   The app loads `.env` via `env_file`, so `DATABASE_URL` must point to a reachable Postgres instance. If Postgres runs on your host (e.g. via `./start-database.sh`), use `host.docker.internal` in the URL when running compose:
   `DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@host.docker.internal:5432/invoicing" docker compose up --build`

3. **Open the app:** http://localhost:3000

### Deploying your application to the cloud

First, build your image, e.g.: `docker build -t myapp .`.
If your cloud uses a different CPU architecture than your development
machine (e.g., you are on a Mac M1 and your cloud provider is amd64),
you'll want to build the image for that platform, e.g.:
`docker build --platform=linux/amd64 -t myapp .`.

Then, push it to your registry, e.g. `docker push myregistry.com/myapp`.

Consult Docker's [getting started](https://docs.docker.com/go/get-started-sharing/)
docs for more detail on building and pushing.

### References

- [Docker's Node.js guide](https://docs.docker.com/language/nodejs/)
- [Database setup](docs/DATABASE_SETUP.md) — PostgreSQL and `DATABASE_URL`