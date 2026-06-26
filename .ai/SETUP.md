# SETUP.md — Turborepo Monorepo: Backend + Astro Frontend + Chrome Extension

> **AI Agent Reference** — Follow each phase in order. Complete all steps within a phase before moving on.
> All shell commands are run from the repo root unless specified otherwise.

---

## Repo Overview

```
./
├── .ai/
│   └── SETUP.md          # This file — AI agent reference
├── apps/
│   ├── web/              # Astro frontend
│   ├── extension/        # Chrome Extension (Manifest V3, Vanilla TS)
│   └── server/           # Backend (Bun + Express + Prisma)
├── packages/
│   ├── schemas/          # Shared Zod schemas (source of truth for validation)
│   ├── types/            # Shared TypeScript types inferred from schemas
│   └── config-ts/        # Shared tsconfig bases
├── turbo.json
└── package.json          # Root workspace (pnpm)
```

---

## Phase 0 — Prerequisites

Verify these are installed before proceeding. If any are missing, install them first.

```bash
node --version       # >= 18
bun --version        # >= 1.0
pnpm --version       # >= 9
```

Install pnpm if missing:

```bash
npm install -g pnpm
```

---

## Phase 1 — Scaffold Root Workspace

### 1.1 Init repo

```bash
pnpm init
```

### 1.2 Configure pnpm workspaces

Create `pnpm-workspace.yaml` at the root:

```yaml
packages:
  - "apps/*"
  - "packages/*"
```

### 1.3 Install Turborepo

```bash
pnpm add -D turbo -w
```

### 1.4 Create `turbo.json`

```json
{
  "$schema": "https://turbo.build/schema.json",
  "ui": "tui",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".next/**", "build/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "lint": {
      "dependsOn": ["^lint"]
    },
    "typecheck": {
      "dependsOn": ["^typecheck"]
    },
    "clean": {
      "cache": false
    }
  }
}
```

### 1.5 Update root `package.json`

```json
{
  "name": "my-app",
  "private": true,
  "scripts": {
    "build": "turbo build",
    "dev": "turbo dev",
    "lint": "turbo lint",
    "typecheck": "turbo typecheck",
    "clean": "turbo clean && find . -name 'node_modules' -type d -prune -exec rm -rf '{}' +"
  },
  "devDependencies": {
    "turbo": "latest"
  },
  "packageManager": "pnpm@9.0.0"
}
```

### 1.6 Create `.gitignore`

```
node_modules/
dist/
build/
.turbo/
.env
.env.local
*.local
```

> **Do not** add `.ai/` to `.gitignore` — this directory is intentionally committed and tracked.

---

## Phase 2 — Shared Packages

### 2.1 TypeScript config package

```bash
mkdir -p packages/config-ts
```

Create `packages/config-ts/package.json`:

```json
{
  "name": "@my-app/config-ts",
  "version": "0.0.0",
  "private": true,
  "exports": {
    "./base": "./base.json",
    "./astro": "./astro.json",
    "./extension": "./extension.json",
    "./server": "./server.json"
  }
}
```

Create `packages/config-ts/base.json`:

```json
{
  "$schema": "https://json.schemastore.org/tsconfig",
  "compilerOptions": {
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "moduleDetection": "force",
    "isolatedModules": true
  }
}
```

Create `packages/config-ts/astro.json`:

```json
{
  "extends": "./base.json",
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "preserve",
    "jsxImportSource": "react",
    "allowImportingTsExtensions": true,
    "noEmit": true
  }
}
```

Create `packages/config-ts/extension.json`:

```json
{
  "extends": "./base.json",
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2020", "DOM"],
    "outDir": "./dist",
    "noEmit": false
  }
}
```

Create `packages/config-ts/server.json`:

```json
{
  "extends": "./base.json",
  "compilerOptions": {
    "target": "ES2022",
    "module": "CommonJS",
    "moduleResolution": "node",
    "outDir": "./dist",
    "rootDir": "./src",
    "noEmit": false
  }
}
```

---

### 2.2 Shared Zod schemas (`packages/schemas`)

This package is the **single source of truth** for all validation logic shared across server, web, and extension. All apps import schemas from here — never duplicate Zod schemas across workspaces.

```bash
mkdir -p packages/schemas/src
```

Create `packages/schemas/package.json`:

```json
{
  "name": "@my-app/schemas",
  "version": "0.0.0",
  "private": true,
  "main": "./src/index.ts",
  "exports": {
    ".": "./src/index.ts"
  },
  "scripts": {
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "zod": "^3.23.0"
  },
  "devDependencies": {
    "@my-app/config-ts": "workspace:*",
    "typescript": "^5.4.0"
  }
}
```

Create `packages/schemas/tsconfig.json`:

```json
{
  "extends": "@my-app/config-ts/base",
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "noEmit": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules"]
}
```

Create `packages/schemas/src/user.ts`:

```typescript
import { z } from "zod";

export const CreateUserSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
});

export const UserSchema = CreateUserSchema.extend({
  id: z.string().cuid(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
```

Create `packages/schemas/src/api.ts`:

```typescript
import { z } from "zod";

// Generic API response wrapper
export const ApiSuccessSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.literal(true),
    data: dataSchema,
  });

export const ApiErrorSchema = z.object({
  success: z.literal(false),
  error: z.string(),
  code: z.string().optional(),
});

export const ApiResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.discriminatedUnion("success", [
    ApiSuccessSchema(dataSchema),
    ApiErrorSchema,
  ]);
```

Create `packages/schemas/src/index.ts`:

```typescript
export * from "./user";
export * from "./api";
// Add more domain schema files here as the app grows
```

---

### 2.3 Shared TypeScript types (`packages/types`)

This package exports **inferred types** from `@my-app/schemas` plus any hand-written types that have no Zod equivalent (e.g. utility types, enums, branded types). Apps should import types from here — not re-infer from schemas themselves.

```bash
mkdir -p packages/types/src
```

Create `packages/types/package.json`:

```json
{
  "name": "@my-app/types",
  "version": "0.0.0",
  "private": true,
  "main": "./src/index.ts",
  "exports": {
    ".": "./src/index.ts"
  },
  "scripts": {
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@my-app/schemas": "workspace:*"
  },
  "devDependencies": {
    "@my-app/config-ts": "workspace:*",
    "typescript": "^5.4.0"
  }
}
```

Create `packages/types/tsconfig.json`:

```json
{
  "extends": "@my-app/config-ts/base",
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "noEmit": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules"]
}
```

Create `packages/types/src/user.ts`:

```typescript
import type { z } from "zod";
import type { UserSchema, CreateUserSchema } from "@my-app/schemas";

export type User = z.infer<typeof UserSchema>;
export type CreateUserInput = z.infer<typeof CreateUserSchema>;
```

Create `packages/types/src/api.ts`:

```typescript
// Utility types for API communication
export type ApiSuccess<T> = { success: true; data: T };
export type ApiError = { success: false; error: string; code?: string };
export type ApiResponse<T> = ApiSuccess<T> | ApiError;
```

Create `packages/types/src/index.ts`:

```typescript
export * from "./user";
export * from "./api";
// Add more type files here
```

---

## Phase 3 — Backend (`apps/server`)

Stack: **Bun + Express + Prisma + SQLite**

### 3.1 Scaffold

```bash
mkdir -p apps/server/src
cd apps/server
bun init -y
```

### 3.2 `apps/server/package.json`

```json
{
  "name": "@my-app/server",
  "version": "0.0.0",
  "private": true,
  "scripts": {
    "dev": "bun --watch src/index.ts",
    "build": "bun build src/index.ts --outdir dist --target bun",
    "start": "bun dist/index.js",
    "lint": "eslint src/",
    "typecheck": "tsc --noEmit",
    "db:push": "prisma db push",
    "db:generate": "prisma generate",
    "db:studio": "prisma studio"
  },
  "dependencies": {
    "express": "^4.19.0",
    "@prisma/client": "^5.0.0",
    "@my-app/schemas": "workspace:*",
    "@my-app/types": "workspace:*",
    "zod": "^3.23.0"
  },
  "devDependencies": {
    "@my-app/config-ts": "workspace:*",
    "@types/express": "^4.17.21",
    "prisma": "^5.0.0",
    "typescript": "^5.4.0"
  }
}
```

### 3.3 `apps/server/tsconfig.json`

```json
{
  "extends": "@my-app/config-ts/server",
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

### 3.4 Prisma schema

```bash
mkdir -p apps/server/prisma
```

Create `apps/server/prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

// Add your models here
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### 3.5 Entry point

Create `apps/server/src/index.ts`:

```typescript
import express from "express";

const app = express();
const PORT = process.env.PORT ?? 3001;

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
```

### 3.6 Environment

Create `apps/server/.env`:

```env
DATABASE_URL="file:./dev.db"
PORT=3001
```

---

## Phase 4 — Astro Frontend (`apps/web`)

### 4.1 Scaffold

```bash
cd ../../  # back to root
pnpm create astro@latest apps/web -- --template minimal --typescript strict --no-install
```

> When prompted: select **Minimal** template, **Strict** TypeScript, skip install (we'll do it via turbo).

### 4.2 `apps/web/package.json`

Ensure it matches (scaffold may generate it; verify scripts):

```json
{
  "name": "@my-app/web",
  "version": "0.0.0",
  "private": true,
  "scripts": {
    "dev": "astro dev --port 3000",
    "build": "astro build",
    "preview": "astro preview",
    "lint": "eslint src/",
    "typecheck": "astro check"
  },
  "dependencies": {
    "astro": "^4.0.0",
    "@my-app/schemas": "workspace:*",
    "@my-app/types": "workspace:*",
    "zod": "^3.23.0"
  },
  "devDependencies": {
    "@my-app/config-ts": "workspace:*",
    "typescript": "^5.4.0"
  }
}
```

### 4.3 `apps/web/tsconfig.json`

Replace generated tsconfig:

```json
{
  "extends": "@my-app/config-ts/astro",
  "include": ["src/**/*", ".astro/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

### 4.4 `apps/web/astro.config.mjs`

```javascript
import { defineConfig } from "astro/config";

export default defineConfig({
  output: "static",
  server: {
    port: 3000,
  },
});
```

---

## Phase 5 — Chrome Extension (`apps/extension`)

Manifest V3, Vanilla TypeScript, built with **Vite**.

### 5.1 Scaffold

```bash
mkdir -p apps/extension/src apps/extension/public
```

### 5.2 `apps/extension/package.json`

```json
{
  "name": "@my-app/extension",
  "version": "0.0.0",
  "private": true,
  "scripts": {
    "dev": "vite build --watch",
    "build": "vite build",
    "lint": "eslint src/",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@my-app/schemas": "workspace:*",
    "@my-app/types": "workspace:*",
    "zod": "^3.23.0"
  },
  "devDependencies": {
    "@my-app/config-ts": "workspace:*",
    "@types/chrome": "^0.0.268",
    "typescript": "^5.4.0",
    "vite": "^5.0.0"
  }
}
```

### 5.3 `apps/extension/tsconfig.json`

```json
{
  "extends": "@my-app/config-ts/extension",
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

### 5.4 `apps/extension/vite.config.ts`

```typescript
import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: resolve(__dirname, "src/popup/index.html"),
        background: resolve(__dirname, "src/background/index.ts"),
        content: resolve(__dirname, "src/content/index.ts"),
      },
      output: {
        entryFileNames: "[name].js",
        chunkFileNames: "[name].js",
        assetFileNames: "[name].[ext]",
      },
    },
  },
});
```

### 5.5 Manifest

Create `apps/extension/public/manifest.json`:

```json
{
  "manifest_version": 3,
  "name": "My App Extension",
  "version": "1.0.0",
  "description": "Chrome Extension for My App",
  "permissions": ["storage", "activeTab", "scripting"],
  "host_permissions": ["http://localhost:3001/*"],
  "background": {
    "service_worker": "background.js",
    "type": "module"
  },
  "content_scripts": [
    {
      "matches": ["<all_urls>"],
      "js": ["content.js"],
      "run_at": "document_idle"
    }
  ],
  "action": {
    "default_popup": "popup/index.html",
    "default_title": "My App"
  },
  "icons": {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  }
}
```

### 5.6 Entry points

Create `apps/extension/src/background/index.ts`:

```typescript
chrome.runtime.onInstalled.addListener(() => {
  console.log("Extension installed.");
});
```

Create `apps/extension/src/content/index.ts`:

```typescript
console.log("Content script loaded on:", window.location.href);
```

Create `apps/extension/src/popup/index.html`:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My App</title>
    <style>
      body {
        min-width: 300px;
        padding: 1rem;
        font-family: sans-serif;
      }
    </style>
  </head>
  <body>
    <h1>My App</h1>
    <script type="module" src="./popup.ts"></script>
  </body>
</html>
```

Create `apps/extension/src/popup/popup.ts`:

```typescript
document.addEventListener("DOMContentLoaded", () => {
  console.log("Popup loaded.");
});
```

---

## Phase 6 — Install All Dependencies

Run from the **repo root**:

```bash
pnpm install
```

This installs Zod in `packages/schemas` and wires `@my-app/schemas` and `@my-app/types` as workspace dependencies across all apps.

Then generate the Prisma client:

```bash
pnpm --filter @my-app/server db:push
pnpm --filter @my-app/server db:generate
```

---

## Phase 7 — Verify the Setup

### 7.1 Check workspace linkage

```bash
pnpm list -r --depth 0
```

All three apps and the `config-ts`, `schemas`, and `types` packages should appear.

### 7.2 Typecheck everything

```bash
pnpm turbo typecheck
```

All three workspaces must pass with zero errors.

### 7.3 Build everything

```bash
pnpm turbo build
```

Expected outputs:

- `apps/server/dist/` — Bun-compiled server bundle
- `apps/web/dist/` — Static Astro build
- `apps/extension/dist/` — Extension bundle with `background.js`, `content.js`, `popup/`

### 7.4 Dev mode

```bash
pnpm dev
```

This starts all three dev servers in parallel via Turborepo TUI:

- Server → `http://localhost:3001`
- Web → `http://localhost:3000`
- Extension → watch mode, reload from `apps/extension/dist/` in `chrome://extensions`

---

## Phase 8 — Load Extension in Chrome

1. Open `chrome://extensions`
2. Enable **Developer mode** (top right toggle)
3. Click **Load unpacked**
4. Select `apps/extension/dist/`
5. The extension icon should appear in the toolbar

To reload after changes: click the **⟳** refresh icon on the extension card (or use a hot-reload plugin).

---

## Troubleshooting

| Symptom                                  | Fix                                                                                                        |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `Cannot find module '@my-app/config-ts'` | Run `pnpm install` from root                                                                               |
| `Cannot find module '@my-app/schemas'`   | Run `pnpm install` from root; verify `"main": "./src/index.ts"` in `packages/schemas/package.json`         |
| `Cannot find module '@my-app/types'`     | Run `pnpm install` from root; verify `@my-app/schemas` is listed as a dep in `packages/types/package.json` |
| Prisma client not found                  | Run `pnpm --filter @my-app/server db:generate`                                                             |
| Extension popup blank                    | Check `apps/extension/dist/popup/index.html` exists after build                                            |
| Turbo task not found                     | Verify `scripts` key in each `package.json` matches `turbo.json` task name                                 |
| Port conflict on 3000/3001               | Change `PORT` in `.env` and `dev` script accordingly                                                       |

---

## Notes for AI Agent

- **Do not** modify `packages/config-ts/` unless adding a new app type.
- **Always** run `pnpm install` from the root — never `npm install` or `yarn`.
- **Never** add `"type": "module"` to `apps/server/package.json` — Prisma's CommonJS client conflicts with it under Bun without explicit config.
- The `extension` build must be triggered by `pnpm turbo build` — do not run `vite build` directly in CI.
- **All Zod schemas live in `packages/schemas/`** — never define validation schemas inside an app. If a schema is only used by one app today, it still belongs in the shared package.
- **All shared TypeScript types live in `packages/types/`** — infer them from `@my-app/schemas` using `z.infer<>` rather than hand-writing duplicate interfaces.
- When adding a new domain (e.g. `product`, `order`), create both `packages/schemas/src/product.ts` and `packages/types/src/product.ts`, then re-export from each package's `index.ts`.
- This file lives at `.ai/SETUP.md`. Do not move it to the repo root.
