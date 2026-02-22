# AXL Forge - Technical Documentation & Guidelines

This document serves as the primary reference for agents and developers working on the AXL Forge e-commerce project. It outlines the architecture, technology stack, and best practices.

## 🏗️ Project Architecture

The project follows a **Clean Architecture** approach adapted for Next.js, promoting separation of concerns and maintainability.

### Layered Structure (src/)
- **`/app`**: Next.js App Router (Pages, Layouts, APIs). Handles routing and UI composition.
- **`/actions`**: Next.js Server Actions. Encapsulates mutations and revalidates data.
- **`/services`**: Business Logic Layer. Orchestrates repositories and applies business rules.
- **`/repositories`**: Data Access Layer. Direct communication with Prisma/Database.
- **`/components`**: Reusable UI components.
    - `/ui`: Atomic Shadcn components.
    - `/{feature}`: Feature-specific complex components.
- **`/lib`**: Shared utilities, configurations (Prisma client, Clerk config).
- **`/hooks`**: Custom React hooks.
- **`/types`**: Global TypeScript definitions and Prisma-generated types.

## 🛠️ Technology Stack

- **Framework**: Next.js 15+ (App Router, Server Components).
- **Language**: TypeScript (Strict mode).
- **Auth**: Clerk (Middleware protection + Webhook sync).
- **Database**: Neon DB (Serverless PostgreSQL).
- **ORM**: Prisma (with custom output to `@/generated/prisma`).
- **Styling**: Tailwind CSS 4.0 + Shadcn UI.
- **Forms**: React Hook Form + Zod validation.
- **Linting/Formatting**: Biome (Replacing ESLint/Prettier).

## 📋 Coding Standards & Best Practices

### 1. Type Safety
- Always use generated Prisma types for database entities.
- Avoid `any`. Use `Zod` for runtime validation, especially in Server Actions and API routes.

### 2. Server Components vs. Client Components
- **Default to Server Components**: Fetch data directly in Server Components using Services.
- **Client Components**: Use only for interactivity (forms, modals, stateful UI). Keep them as leaf nodes when possible.

### 3. Data Access Pattern
- **Never** call Prisma directly from a Component or Action. 
- **Flow**: Component -> Server Action -> Service -> Repository -> Prisma.
- This ensures logic is reusable and testable.

### 4. Naming Conventions
- **Components**: PascalCase (e.g., `ProductCard.tsx`).
- **Files/Folders**: kebab-case (e.g., `user-repository.ts`).
- **Server Actions**: Verb-based camelCase (e.g., `updateUserProfile`).

### 5. Error Handling
- Use `try/catch` blocks in Server Actions.
- Return a consistent object: `{ success: boolean, data?: T, error?: string }`.
- Use `sonner` for user-facing toast notifications.

## 🚀 Key Features Implementation

### User Sync (Clerk + Webhooks)
Users are managed in Clerk. A webhook (`/api/webhooks/clerk`) listens for `user.created` and `user.updated` events to sync data with the local `User` table.

### Address Management
Addresses are linked to the `User` model. Management is done via `AddressService` and `AddressRepository` to ensure ownership validation before any mutation.

---

*Last Updated: February 22, 2026*
