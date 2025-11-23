# Database Migrations Guide

This guide explains how to manage database schema changes using Prisma.

## 📋 Overview

Prisma provides a migration system to track and apply schema changes:

- `prisma/schema.prisma` - Source of truth for your database schema
- `prisma/migrations/` - History of all schema changes
- `prisma/migration_lock.toml` - Locks the database provider

## 🚀 Workflow

### 1. Modify the Schema

Edit `prisma/schema.prisma`:

```prisma
model User {
  id    Int     @id @default(autoincrement())
  email String  @unique
  name  String?
  createdAt DateTime @default(now())
}
```

### 2. Create a Migration

```bash
pnpm migration:create
```

You'll be prompted to name the migration (e.g., "add_user_model"). Prisma will:
- Generate SQL migration file
- Save it in `prisma/migrations/[timestamp]_[name]/`
- Create `migration.sql` with the actual SQL

### 3. Apply the Migration

Development:
```bash
pnpm migration:apply
```

Production:
```bash
# In CI/CD pipeline
pnpm migration:apply
```

## 📊 Current Schema

### ExchangeRate
- `id` - Auto-incrementing primary key
- `currency` - Unique currency code (KRW, CNY, etc.)
- `rate` - Exchange rate value
- `updatedAt` - Last update timestamp

### CrawlLog
- `id` - Auto-incrementing primary key
- `source` - Crawler source identifier
- `status` - Log status (success, error, warning)
- `message` - Optional log message
- `createdAt` - Log creation timestamp

## 🔄 Common Tasks

### Reset Development Database

```bash
# Reset database (deletes all data)
npx prisma migrate reset

# Then create sample data if needed
pnpm migration:studio
```

### Preview Changes

```bash
# See what would be created
npx prisma migrate diff --from-schema-datasource-url --to-schema-stdin
```

### View Migration Status

```bash
npx prisma migrate status
```

### Resolve Migration Issues

```bash
# If migration failed partway
npx prisma migrate resolve --rolled-back [migration-name]

# Retry failed migration
npx prisma migrate deploy
```

## ✅ Best Practices

1. **Always update schema.prisma first** - Let Prisma generate SQL
2. **Review generated SQL** - Check the migration file before applying
3. **Test migrations locally** - Apply and verify with real data
4. **Use descriptive names** - "add_crawler_logs_table" not "schema_change"
5. **Commit schema and migrations** - Version control both files
6. **One logical change per migration** - Don't combine unrelated changes

## 📝 Example Workflow

```bash
# 1. Edit schema
nano prisma/schema.prisma

# 2. Create migration
pnpm migration:create
# Enter name: "add_user_authentication"

# 3. Review generated SQL
cat prisma/migrations/[timestamp]_add_user_authentication/migration.sql

# 4. Apply migration
pnpm migration:apply

# 5. Verify in Prisma Studio
pnpm migration:studio

# 6. Commit changes
git add prisma/
git commit -m "chore: add user authentication schema"
```

## 🗂️ Migration File Structure

```
prisma/
├── migrations/
│   ├── 0_init/
│   │   └── migration.sql          # Initial schema
│   ├── 20240101120000_add_users/
│   │   └── migration.sql          # Add users table
│   └── migration_lock.toml        # Provider lock file
├── schema.prisma                   # Current schema definition
└── dev.db                          # SQLite dev database (if used)
```

## 🐛 Troubleshooting

### Migration fails to apply

1. Check database connection string in `.env`
2. Ensure database exists and is accessible
3. Review the SQL in `migration.sql` for syntax errors
4. Check database permissions

### "Drift" detected

Schema drift means the actual database doesn't match the migration history:

```bash
# Reset to match migration history
npx prisma migrate resolve --rolled-back [last-migration]
npx prisma migrate deploy
```

### Need to modify a migration

Never edit existing migration files in production! Instead:

1. Create a new migration with the correction
2. Test thoroughly before applying
3. Document why the previous migration needed correction

### Prisma Client out of sync

After running migrations, regenerate Prisma Client:

```bash
pnpm install
# or explicitly
npx prisma generate
```

## 📚 References

- [Prisma Migrations Docs](https://www.prisma.io/docs/orm/prisma-migrate/understanding-prisma-migrate)
- [Prisma Schema Reference](https://www.prisma.io/docs/orm/reference/prisma-schema-reference)
- [Prisma Studio Guide](https://www.prisma.io/studio)
