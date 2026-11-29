# Dev seed (Effect)

Empties **every table** of the local database and fills it with the accounts and products of [`packages/fixtures`](../../../../packages/fixtures/src).

```bash
pnpm db:seed:effect
```

It needs a migrated database and `SEED_ENABLED=true` in `.env`. It refuses to run in production or on a database that is not on this machine. Both backends share the database, so either seed serves both.
