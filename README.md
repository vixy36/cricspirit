# CricSpirit CMS (Next.js 15)

Production-ready custom CMS starter using Next.js 15 App Router, Prisma, PostgreSQL, NextAuth JWT, Cloudinary, Tailwind, ShadCN-style UI components, and Zod.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment file:
   ```bash
   cp .env.example .env
   ```
3. Configure PostgreSQL and Cloudinary values in `.env`.
4. Generate Prisma client and run migrations:
   ```bash
   npm run prisma:generate
   npm run prisma:migrate -- --name init
   ```
5. Seed sample data:
   ```bash
   npm run prisma:seed
   ```
6. Run development server:
   ```bash
   npm run dev
   ```

## Default Admin
- Email: `admin@cms.local`
- Password: `Admin123!`

## Production Build Test
```bash
npm run build
npm run start
```

## Folder Structure

- `app/` public routes + admin protected dashboard + server actions
- `app/admin/` CMS panel (overview, posts, categories, tags, media, users)
- `components/` reusable UI and form components
- `lib/` auth, prisma, validation, cloudinary, utilities
- `prisma/` schema and seed

## RBAC
- Admin: full access
- Editor: can edit all posts
- Author: can edit only own posts
