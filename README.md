# Library Management System

A NestJS + Prisma + PostgreSQL backend for a library's book catalog.

## Setup

1. `cd api`
2. `npm install`
3. Copy `.env.example` to `.env` and set `DATABASE_URL` to your PostgreSQL connection string (for example from Neon or Supabase).
4. `npx prisma migrate dev`
5. `npx prisma db seed`
6. `npm run start:dev`

## Schema Decisions

### Why Book references Genre instead of embedding it

`Book` stores a `genreId` foreign key that points to a row in the `Genre` table, rather than copying the genre's name and slug into every book.

- **One source of truth.** Each genre's details live in exactly one row. If "Fiction" is renamed, we update one row and every book reflects the change. With embedded copies we would have to edit every book, and any one we missed would leave the data inconsistent.
- **No duplication.** Hundreds of books can share a genre without repeating its name and slug hundreds of times.
- **Data integrity.** The database enforces the foreign key, so a book cannot point to a genre that does not exist.
- **Easy queries.** Prisma's `@relation` lets us fetch a genre with all its books, or a book with its genre, in a single typed query, and filter books by `genreId` (for example `GET /books?genreId=2`).
- **Fits the database.** PostgreSQL is relational: related data lives in separate tables joined by keys. Embedding is the document-database (MongoDB) style and is not how relational data is normally modeled.

### Other decisions

- **`Role` enum (`PATRON`, `LIBRARIAN`).** Limits a user's role to two valid values, so typos like "Libarian" are rejected by the database. New users default to `PATRON`.
- **Unique fields.** `Book.isbn`, `User.email`, `Genre.name` and `Genre.slug` are `@unique` to prevent duplicates.
- **`totalCopies` and `availableCopies`.** Track how many copies the library owns versus how many can currently be borrowed.
- **Seed script.** `api/prisma/seed.ts` uses `upsert`, so it can be run repeatedly without creating duplicates.
