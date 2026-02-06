# Agent Guidelines for Invoice App

This document provides guidelines for AI agents working on this codebase.

## Project Overview

This is a fullstack invoice management application built with:
- **T3 Stack**: Next.js 14+ (App Router), tRPC, Prisma
- **Architecture**: Screaming Architecture (frontend) + DDD (backend)
- **Methodology**: Test-Driven Development (TDD)
- **UI**: shadcn/ui + Tailwind CSS

## Architecture Overview

### Frontend: Screaming Architecture
Code is organized by **business domains** (modules), not technical layers:
- `src/modules/invoices/` - Everything related to invoices
- `src/modules/_shared/` - Shared functionality
- `src/modules/_core/` - Core interfaces

Each module contains:
- `domain/` - Pure business logic (no React/framework deps)
- `presentation/` - React components and hooks

### Backend: Domain-Driven Design
- `src/server/domain/` - Core business logic (framework-agnostic)
- `src/server/api/` - tRPC routers (application layer)
- `src/server/db.ts` - Prisma client (infrastructure)

## Key Principles

### 1. Dependency Direction
```
Infrastructure <- Domain -> Presentation
```
- Domain layer has NO dependencies on infrastructure or presentation
- Infrastructure implements domain interfaces
- Presentation consumes domain entities

### 2. Result Type Pattern
Use `Result<T, E>` for operations that can fail:
```typescript
import { Result, ok, err } from "~/server/domain/_core/result";

function createInvoice(data: CreateInvoiceData): Result<Invoice, DomainError> {
  if (!isValid(data)) {
    return err(new ValidationError("Invalid invoice data"));
  }
  return ok(new Invoice(...));
}
```

### 3. No Business Logic in Components/Routers
```typescript
// ❌ Bad: Business logic in component
function InvoiceForm() {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  // ...
}

// ✅ Good: Business logic in domain service
function InvoiceForm() {
  const invoice = new Invoice(...);
  const total = invoice.calculateTotal(); // Domain method
}
```

### 4. Repository Pattern
```typescript
// Domain interface (no Prisma types)
export interface InvoiceRepository {
  findById(id: InvoiceId): Promise<Result<Invoice, NotFoundError>>;
}

// Infrastructure implementation (uses Prisma)
export class PrismaInvoiceRepository implements InvoiceRepository {
  async findById(id: InvoiceId): Promise<Result<Invoice, NotFoundError>> {
    // Prisma implementation
  }
}
```

## File Organization

### Creating a New Feature

1. **Domain Layer First** (TDD)
   ```typescript
   // src/server/domain/invoice/entities/invoice.entity.ts
   export class Invoice {
     // Business logic here
   }
   ```

2. **Value Objects**
   ```typescript
   // src/server/domain/invoice/value-objects/invoice-id.vo.ts
   export class InvoiceId {
     // Type-safe ID
   }
   ```

3. **Repository Interface**
   ```typescript
   // src/server/domain/invoice/repositories/invoice.repository.interface.ts
   export interface InvoiceRepository {
     // Methods
   }
   ```

4. **Prisma Implementation**
   ```typescript
   // src/server/infrastructure/repositories/invoice.prisma.repository.ts
   export class PrismaInvoiceRepository implements InvoiceRepository {
     // Prisma implementation
   }
   ```

5. **tRPC Router**
   ```typescript
   // src/server/api/routers/invoice.ts
   export const invoiceRouter = createTRPCRouter({
     create: publicProcedure
       .input(createInvoiceSchema)
       .mutation(async ({ input, ctx }) => {
         // Delegate to domain service
       }),
   });
   ```

6. **Frontend Module**
   ```typescript
   // src/modules/invoices/domain/entities/invoice.ts
   export class Invoice {
     // Frontend domain entity
   }

   // src/modules/invoices/presentation/components/InvoiceList.tsx
   export function InvoiceList() {
     // React component using tRPC hooks
   }
   ```

## Testing Strategy

### TDD Workflow
1. **Red**: Write failing test
2. **Green**: Implement minimum code to pass
3. **Refactor**: Improve while keeping tests green

### Test Structure
```
tests/
├── unit/
│   ├── server/domain/        # Domain unit tests
│   └── modules/domain/       # Frontend domain tests
├── integration/
│   └── api/                  # tRPC router tests
└── e2e/
    └── invoices.spec.ts      # Playwright E2E tests
```

### Example Test
```typescript
// tests/unit/server/domain/invoice/entities/invoice.entity.test.ts
import { describe, it, expect } from "vitest";
import { Invoice } from "~/server/domain/invoice/entities/invoice.entity";

describe("Invoice", () => {
  it("should calculate total correctly", () => {
    const invoice = new Invoice({
      items: [
        { quantity: 2, price: 10 },
        { quantity: 3, price: 5 },
      ],
    });
    expect(invoice.calculateTotal()).toBe(35);
  });
});
```

## Common Tasks

### Adding a New Domain Entity
1. Create entity class in `src/server/domain/{domain}/entities/`
2. Add value objects if needed
3. Write tests first (TDD)
4. Implement business logic
5. Create repository interface
6. Implement Prisma repository

### Adding a New tRPC Endpoint
1. Define Zod schema for input
2. Create procedure in router
3. Delegate to domain service
4. Use Result type for error handling
5. Write integration test

### Adding a New UI Component
1. Create component in `src/modules/{module}/presentation/components/`
2. Use tRPC hooks for data fetching
3. Consume domain entities (not DTOs directly)
4. Write component tests

## Commit Message Guidelines

### Critical Rule
**Every commit message must clearly indicate what the commit does.** The commit history should be readable and self-documenting. Someone reading `git log` should understand what happened without reading the code.

### Format
```
type(scope): clear description

Optional detailed body explaining context, why, and how.
```

### Commit Types
- `feat`: New feature
- `fix`: Bug fix
- `refactor`: Code refactoring (no behavior change)
- `test`: Adding or updating tests
- `docs`: Documentation changes
- `chore`: Maintenance tasks (deps, config, etc.)
- `style`: Code style changes (formatting, etc.)
- `perf`: Performance improvements

### Scope Examples
- `invoice` - Invoice domain/feature
- `domain` - Domain layer changes
- `api` - API/tRPC changes
- `ui` - UI component changes
- `infra` - Infrastructure changes
- `config` - Configuration changes

### Description Best Practices

**✅ DO:**
- Write clear, descriptive messages: `feat(invoice): add create invoice use case with validation`
- Use imperative mood: "add feature" not "added feature"
- Keep first line under 72 characters
- Add body for complex changes explaining context
- Explain WHAT and WHY, not just WHAT

**❌ DON'T:**
- Use vague messages: "update", "fix stuff", "changes"
- Reference issues/PRs without context
- Write messages requiring diff reading to understand
- Use past tense: "added feature" (use "add feature")

### Examples

**Good:**
```
feat(invoice): add create invoice use case with validation

Implements the create invoice functionality with:
- Domain validation for all required fields
- Invoice ID generation service
- tRPC endpoint with Zod schema validation
- Error handling using Result type pattern
```

```
fix(domain): correct invoice ID generation to ensure uniqueness

The previous implementation could generate duplicate IDs.
Now uses repository to check existence before returning ID.
Adds retry logic with max attempts to prevent infinite loops.
```

**Bad:**
```
fix: stuff
update invoice
WIP
fix bug
changes
feat: invoice
refactor: code
```

### Commit History Quality Checklist
- [ ] Commit message clearly describes what changed
- [ ] Commit is atomic (one logical change)
- [ ] Related changes are grouped together
- [ ] Commit history tells a coherent story
- [ ] No "WIP" or temporary commit messages
- [ ] Complex changes have explanatory body

## Quality Gates

Before submitting code:
- [ ] All tests pass
- [ ] TypeScript compiles without errors
- [ ] No `any` types (unless justified)
- [ ] Domain layer has no framework dependencies
- [ ] Business logic is in domain layer
- [ ] Error handling uses Result type
- [ ] Code follows Screaming Architecture
- [ ] Commit message clearly indicates what it does
- [ ] Commit message follows conventional commits format

## Resources

- [T3 Stack Docs](https://create.t3.gg/)
- [tRPC Docs](https://trpc.io/)
- [Prisma Docs](https://www.prisma.io/docs)
- [Screaming Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Domain-Driven Design](https://martinfowler.com/bliki/DomainDrivenDesign.html)
