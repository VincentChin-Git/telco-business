# Telco Business

A full-stack eSIM product management system for managing provider products, pricing, destination mappings, and product synchronization.

The system integrates with a third-party eSIM provider and is designed to support product management across multiple sales channels, including Shopee Malaysia and Lazada Malaysia.

## Table of Contents

- [Technology Stack](#technology-stack)
- [Project Overview](#project-overview)
- [Database Structure](#database-structure)
- [Listing Grouping](#listing-grouping)
- [Features](#features)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Running the Application](#running-the-application)
- [Development Tools](#development-tools)
- [Future Enhancements](#future-enhancements)

---

## Technology Stack

### Backend

| Technology | Purpose | Reason |
|---|---|---|
| Node.js 26 | JavaScript runtime | Modern JavaScript runtime with native TypeScript ecosystem support. |
| TypeScript | Programming language | Provides static typing and improves maintainability. |
| Express.js | Backend framework | Lightweight framework for building REST APIs and handling HTTP requests. |
| PostgreSQL | Relational database | Reliable relational database suitable for structured product, pricing, and synchronization data. |
| Prisma ORM | Database ORM | Provides type-safe database queries, schema management, and migrations. |
| Zod | Validation | Provides runtime validation for API requests and responses, with TypeScript type inference. |
| Redis | Caching | Used for provider authentication token caching and reducing unnecessary authentication requests. |

### Frontend

| Technology | Purpose | Reason |
|---|---|---|
| React | UI library | Component-based architecture for building reusable user interfaces. |
| Vite | Build tool | Fast development server and optimized production builds. |
| TypeScript | Programming language | Improves code reliability and maintainability. |
| Ant Design | UI component library | Provides ready-made components for admin interfaces, tables, forms, and modals. |
| Tailwind CSS v4 | Utility-first CSS | Enables consistent styling without maintaining large custom CSS stylesheets. |
| TanStack Query | Server state management | Handles API requests, caching, loading states, and query invalidation. |
| Axios | HTTP client | Provides a centralized HTTP client for communicating with the backend. |
| React Router | Routing | Handles frontend navigation and nested application routes. |

### Shared Packages and Development Tools

| Technology | Purpose | Reason |
|---|---|---|
| pnpm Workspaces | Monorepo management | Manages multiple applications and shared packages within one repository. |
| ESLint | Code linting | Enforces coding standards and identifies potential issues. |
| Prettier | Code formatting | Maintains consistent code formatting. |
| Vitest | Testing | Provides a fast testing environment compatible with Vite and TypeScript. |
| Supertest | API testing | Allows HTTP endpoint testing without manually starting the application. |
| Docker Compose | Local infrastructure | Simplifies running PostgreSQL and Redis locally. |

---

## Project Overview

This project is organized as a pnpm monorepo containing the following packages:

- `apps/api` — Backend REST API.
- `apps/web` — Frontend administration application.
- `packages/shared` — Shared TypeScript types, Zod schemas, and API contracts.

The shared package allows the frontend and backend to use the same validation schemas and response types, reducing inconsistencies between API implementations.

### High-Level Architecture

```text
                    Telco Business
                          |
             +------------+------------+
             |                         |
        Frontend                    Backend
       React + Vite              Node + Express
             |                         |
             |                    +----+----+
             |                    |         |
             |                 Prisma    Provider API
             |                    |         |
             |                PostgreSQL   eSIM Provider
             |                    |
             |                   Redis
             |
             +------ Shared Package
                     TypeScript
                     Zod Schemas
                     API Contracts
```

---

## Database Structure

Shown in ./prisma-uml.png.

The schema is designed to support product management, pricing, destination mappings, and synchronization with the third-party eSIM provider, also supported with audit reporting for product synchronization.

---

## Listing Grouping

Shown in ./listing.xlsx.

Design for grouping:

- Each listing has products with the same destination and product type.
- For DAILY_PACK, unlimited/day or 100GB/day are separated as prices may be fluctuating.
- Platform limitations are hard requirements for grouping.
- Ratio will not exceed 6.5x to allow space for future price adjustments.
- Similar listing will have balanced variations count after fulfilling hard requirements.


---

## Features

### 1. eSIM Product Management

Manages products retrieved from the third-party eSIM provider.

Implemented capabilities:

- Retrieve and display provider products.
- Search products by product code or product name.
- Server-side pagination.
- View individual product details.
- Maintain internal product names, descriptions, and notes.
- Enable or disable products.
- Manage product pricing.

Provider information is treated as the source of truth for provider-owned fields. Internal administrative fields are maintained separately.

### 2. Product Pricing Management

Supports two pricing modes:

**Automatic Pricing**

Selling prices are calculated using:

```text
Selling Price = Provider Cost × Exchange Rate × Markup Multiplier
```

Default configuration:

```text
Provider Currency: USD
Selling Currency: MYR
Exchange Rate: 4.00
Markup Multiplier: 1.5
```

**Manual Pricing**

Administrators can manually specify the selling price.

### 3. Currency Management

Maintains currency conversion rates used for product pricing.

Currency records contain:

- Source currency.
- Target currency.
- Exchange rate.
- Active status.

The exchange rate is used when converting provider costs into the selling currency.

### 4. eSIM Provider Integration

Provides a dedicated integration layer for communicating with the third-party eSIM provider.

Implemented integration areas include:

- Authentication and token management.
- Provider product listing.
- Provider product details.
- Card information retrieval.
- Product synchronization.

The integration layer separates provider-specific API communication from the main application business logic.

### 5. Product Synchronization

Synchronizes provider products into the local PostgreSQL database.

Synchronization workflow:

1. Retrieve provider products using paginated requests.
2. Process all available product pages.
3. Retrieve unique card type details.
4. Map provider country codes to internal destinations.
5. Create new products or update existing products.
6. Calculate automatic selling prices using the active currency rate.
7. Preserve manually configured selling prices and internal administrative fields.
8. Record synchronization results.

Product synchronization uses batch database transactions to reduce the number of individual database operations.

### 6. Product Synchronization Reports

Each synchronization run generates a report for monitoring and troubleshooting.

Reports contain:

- Total products fetched.
- Number of products created.
- Number of products updated.
- Number of cards synchronized.
- Card synchronization failures.
- Unmapped country codes.
- Newly created product codes.
- Changed product fields, including previous and new values.
- Start time, completion time, and duration.
- Synchronization status and error message.

Supported synchronization statuses:

| Status | Description |
|---|---|
| SUCCESS | Synchronization completed without card failures or unmapped country codes. |
| PARTIAL_SUCCESS | Product synchronization completed, but some card requests failed or country codes were unmapped. |
| FAILED | A critical error prevented successful completion. |

---

## Getting Started

### Prerequisites

Install the following tools before setting up the project:

| Tool | Requirement |
|---|---|
| Node.js | 26 |
| pnpm | Package manager |
| Docker | Container runtime |
| Docker Compose | Local infrastructure |
| Git | Version control |

Check installed versions:

```bash
node --version
pnpm --version
docker --version
docker compose version
```

### 1. Clone the Repository

```bash
git clone <repository-url>
cd telco-business
```

### 2. Install Dependencies

Install all monorepo dependencies from the root directory:

```bash
pnpm install
```

### 3. Configure Environment Variables

Create the environment files required by the backend and frontend.

Refer to the Environment Configuration section below.

### 4. Start Infrastructure Services

Start PostgreSQL and Redis using Docker Compose:

```bash
docker compose up -d
```

Check running containers:

```bash
docker compose ps
```

### 5. Generate Prisma Client

From the repository root:

```bash
pnpm --filter @telco/api db:generate
```

### 6. Run Database Migrations

Apply existing migrations:

```bash
pnpm --filter @telco/api exec prisma migrate deploy
```

---

## Environment Configuration

Create environment files according to the application's configuration.

### Backend

Copy from the example `.env.example` to create `apps/api/.env`:

```bash
cp apps/api/.env.example apps/api/.env
```

and update the variables accordingly.

### Frontend

Copy from the example `.env.example` to create `apps/web/.env`:

```bash
cp apps/web/.env.example apps/web/.env
```

and update the variables accordingly.

### Root

Copy from the example `.env.example` to create `.env` in the root directory:

```bash
cp .env.example .env
```

and update the variables accordingly.

**Important:** Never commit real credentials, API secrets, or production environment variables to Git.

---

## Running the Application

Run the applications from the repository root.

### Start Backend

```bash
pnpm --filter @telco/api dev
```

### Start Frontend

```bash
pnpm --filter @telco/web dev
```

The frontend development server will display its local URL in the terminal.

The backend API will run on the configured port.

---

## Development Tools

### Prisma

Useful database commands:

```bash
# Generate Prisma Client
pnpm --filter @telco/api exec prisma generate

# Create and apply a development migration
pnpm --filter @telco/api exec prisma migrate dev

# Apply existing migrations
pnpm --filter @telco/api exec prisma migrate deploy

# Check migration status
pnpm --filter @telco/api exec prisma migrate status
```

### Docker Compose

```bash
# Start infrastructure
docker compose up -d

# Stop infrastructure
docker compose down

# View container logs
docker compose logs -f

# Stop containers and remove volumes
docker compose down -v
```

**Warning:** `docker compose down -v` removes persisted container volumes and can delete local database data. Do not run it unless you intend to reset the local database.

### Code Quality

Run the configured lint and formatting scripts:

```bash
pnpm lint
pnpm format
```

Refer to the root `package.json` for the available workspace scripts.

---

## Future Enhancements

This project should have comprehensive features:

1. Product integration with multiple eSIM providers.
2. Listing management for different sales channels.
3. Sales channel integration for Shopee Malaysia and Lazada Malaysia, from store settings to product listing and pricing synchronization, also supporting order related features and webhooks.
4. Sales and order management for tracking sales, orders, and fulfillment across multiple channels.
5. Reporting and analytics for sales performance, product performance, and synchronization reports.
6. Not to mention, the system should have a robust authentication and authorization system for managing user roles and permissions.
7. A lot more...