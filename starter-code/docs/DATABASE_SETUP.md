# Database setup

This app uses **PostgreSQL** with **Prisma**. Follow the steps below to set up the database.

## Prerequisites

- **Docker** or **Podman** (for the script), **or** a local PostgreSQL 14+ installation
- **Node.js** 18+ (already required for the app)

---

## Option A: Using the project script (Docker/Podman)

### 1. Create `.env`

From the `starter-code` directory:

```bash
cd starter-code
cp .env.example .env
```

Edit `.env` if you need a different port or database name. The script reads the **port** and **database name** from this URL to start the container and bind the correct port. The container name will be `{database_name}-postgres` (e.g. `invoice-app-postgres`).

Example (default port 5432, database `invoice-app`):

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/invoice-app"
```

If port 5432 is already in use, use another port (e.g. `5433` or `5434`) in the URL; the script will bind the container to that host port.

### 2. Start the database container

From `starter-code` (so the script can read `.env`):

```bash
./start-database.sh
```

- Uses Docker or Podman to start a PostgreSQL container.
- If the script asks to replace the default password, you can answer `y`; it will update `.env` for you.
- **Windows:** use WSL and run the same command there, or use Option B with a local/remote Postgres.

### 3. Apply the schema and seed

Still in `starter-code`:

```bash
# One command: create tables and load sample invoices from data.json
npm run db:setup
```

Or step by step:

```bash
npm run db:push   # Create tables from prisma/schema.prisma
npm run db:seed   # (Optional) Load sample invoices from data.json
```

### 4. Run the app

```bash
npm run dev
```

Open the app and go to the invoices page; it should connect to the DB.

---

## Option B: Existing PostgreSQL (no Docker)

### 1. Create a database

In your PostgreSQL server (e.g. with `psql` or a GUI):

```sql
CREATE DATABASE "invoice-app";
```

(Or use any name, e.g. `invoice-app`, and put it in `DATABASE_URL` below.)

### 2. Create `.env` in `starter-code`

```bash
cd starter-code
cp .env.example .env
```

Set `DATABASE_URL` to your server (user, password, host, port, DB name):

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/invoice-app"
```

Examples:

- Local default user:  
  `postgresql://postgres:yourpassword@localhost:5432/invoice-app`
- Custom host/port:  
  `postgresql://myuser:mypass@192.168.1.10:5432/invoice-app`

### 3. Apply schema and seed

From `starter-code`:

```bash
npm run db:push
npm run db:seed   # optional
```

### 4. Run the app

```bash
npm run dev
```

---

## Useful commands

| Command | Description |
|--------|--------------|
| `npm run db:setup` | Push schema and run seed in one go (recommended after first DB start) |
| `npm run db:push` | Sync schema to DB (no migrations) |
| `npm run db:seed` | Load sample invoices from `data.json` |
| `npm run db:studio` | Open Prisma Studio (DB UI) |
| `npm run db:generate` | Create migration + regenerate client |
| `npm run db:migrate` | Apply migrations (e.g. in production) |
| `npm run db:start` | Start the app in Docker (`docker compose up -d`) |
| `npm run db:stop` | Stop Docker Compose services |
| `npm run db:reset` | Stop, remove volumes, and start again (Docker Compose app only) |

**Note:** For a **local development database**, use `./start-database.sh` (Option A). The `db:start` / `db:stop` / `db:reset` scripts control the **Docker Compose app server** (see `README.Docker.md`), not the Postgres container started by `start-database.sh`.

---

## Troubleshooting

- **“Database is not available” / “denied access” / P1010**  
  - Postgres must be running.  
  - `DATABASE_URL` in `starter-code/.env` must match the database you’re connecting to.  
  - If you use `./start-database.sh`: the container was created with the **user, password, and DB name** that were in `.env` when you first ran it. If you later changed `.env` (e.g. password or DB name), the running container still has the old credentials. Either:
    - Put the **original** user/password/database from when you created the container back into `.env`, or  
    - Recreate the container with the current `.env`: stop and remove the container (name is `{dbname}-postgres`, e.g. `invoice-app-postgres`), then run `./start-database.sh` again, then `npm run db:setup`.  
      Example: `docker stop invoice-app-postgres 2>/dev/null; docker rm invoice-app-postgres 2>/dev/null`  
  - Restart `npm run dev` after changing `.env`.

- **Port already in use**  
  - Change the port in `DATABASE_URL` (e.g. `localhost:5433` or `localhost:5434`). The script uses the port from the URL, so no other config change is needed. Restart the dev server after editing `.env`.

- **Schema out of sync**  
  - Run `npm run db:push` again (or apply migrations with `npm run db:migrate` if you use them).

- **Seed fails**  
  - Ensure `data.json` exists in `starter-code` and `npm run db:push` has been run first.
