# Invoice App

A fullstack invoice management application built with the [T3 Stack](https://create.t3.gg/): Next.js 15 (App Router), tRPC, Prisma, Tailwind CSS, and shadcn/ui.

## Tech Stack

- [Next.js](https://nextjs.org) — React framework with App Router
- [tRPC](https://trpc.io) — End-to-end typesafe APIs
- [Prisma](https://prisma.io) — Database ORM
- [Tailwind CSS](https://tailwindcss.com) — Styling
- [shadcn/ui](https://ui.shadcn.com) — UI components

## Architecture

The project uses a **domain-driven, feature-first** structure. Code is organized by business domains rather than technical layers.

### Folder Structure

```
src/
├── app/              # Next.js routes (pages, layouts, API route)
├── domains/          # Business domains
│   └── invoice/      # Invoice domain (self-contained)
│       ├── api/      # tRPC router + schemas
│       ├── domain/   # Entities, value objects, services, repository interfaces
│       ├── infrastructure/  # Prisma repository implementation
│       └── ui/       # React components, hooks, view-model types
└── shared/           # Cross-cutting concerns
    ├── api/          # tRPC setup, root router, client
    ├── db/           # Prisma client
    ├── domain/       # Result type, errors
    ├── lib/          # Utilities
    ├── styles/       # Global CSS
    ├── test/         # Vitest setup
    └── ui/           # Shared components (nav, theme, primitives)
```

### Dependency Rules

- **app** — Imports from `domains/*` and `shared/*` only.
- **domains** — Imports from `shared/*` only. No cross-domain imports.
- **shared** — No dependencies on domains.

Tests are colocated with source files (`*.test.ts`, `*.e2e.spec.ts`).

## Getting Started

### Database (PostgreSQL)

This project uses PostgreSQL with Prisma. To set up the database locally, see **[docs/DATABASE_SETUP.md](docs/DATABASE_SETUP.md)**.

Quick start from `starter-code`:

1. Copy `.env.example` to `.env`
2. Run `./start-database.sh`
3. Run `npm run db:setup`
4. Run `npm run dev`

### Scripts

- `npm run dev` — Start development server
- `npm run build` — Build for production
- `npm run test` — Run unit tests (Vitest)
- `npm run test:e2e` — Run E2E tests (Playwright)

## Deploy

Follow deployment guides for [Vercel](https://create.t3.gg/en/deployment/vercel), [Netlify](https://create.t3.gg/en/deployment/netlify), and [Docker](https://create.t3.gg/en/deployment/docker). For Docker, see [README.Docker.md](README.Docker.md).
