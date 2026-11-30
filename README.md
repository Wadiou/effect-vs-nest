# effect-vs-nest

One small shop, served by two backends: **NestJS** and **Effect**. They implement the same contract on the same database, so you can compare how each one gets there. A switch in the web app's header picks which backend answers.

The shop browses and searches products, keeps a cart in the browser, places and cancels orders, and lets an admin add products with pictures. There are no payments.

## Run it

You need Node 24, pnpm 12, Bun and Docker.

```bash
pnpm install
cp .env.example .env
cp .env.test.example .env.test
pnpm run setup   # starts Docker, builds, migrates and seeds
pnpm dev
```

`pnpm run setup` **empties the database** before filling it. After that first time, `pnpm infra:up` and `pnpm dev` are enough.

`pnpm dev:stack` runs the same apps, plus Drizzle Studio and the email preview.

| What                      | Where                        |
| ------------------------- | ---------------------------- |
| Web app                   | http://localhost:4000        |
| NestJS                    | http://localhost:4001        |
| Effect                    | http://localhost:4002        |
| Emails (Mailpit)          | http://localhost:8035        |
| Logs and traces (Grafana) | http://localhost:3010        |
| Database (Drizzle Studio) | https://local.drizzle.studio |
| Email preview             | http://localhost:4003        |

The seed creates `admin@shop.test` and `customer@shop.test`, both with the password `password1234`.

## What is shared

| Path | What it is |
| --- | --- |
| [`packages/contract`](packages/contract/src) | the oRPC contract both backends implement |
| [`packages/db`](packages/db) | Drizzle schema and migrations |
| [`packages/shared`](packages/shared/src) | limits, sizes and types used on both sides |
| [`packages/i18n`](packages/i18n/src) | every message in English, French and Arabic |
| [`packages/email`](packages/email/src) | the email templates |
| [`packages/fixtures`](packages/fixtures/src) | seed and preview data |
| [`packages/ui`](packages/ui) | shadcn components and the theme |
| [`apps/web`](apps/web/src) | TanStack Start and Query |

Both backends answer `{ data, message }`, send errors with a `data.code` and a translated message, sign in with Better Auth, and trace with OpenTelemetry.

## Side by side

| Concern | NestJS | Effect |
| --- | --- | --- |
| Wiring | [modules and dependency injection](apps/nest/src/app.module.ts) | [services and layers](apps/effect/src/app/services.ts) |
| Runtime | Node, Fastify | Bun, Hono |
| Routes | [controllers](apps/nest/src/orders/orders.controller.ts) | [handlers](apps/effect/src/modules/orders/orders.router.ts) |
| Settings | [Zod schemas](apps/nest/src/config/load-config.ts) | [`Config`](apps/effect/src/platform/config/app-config.ts) |
| Errors | [thrown classes](apps/nest/src/orders/orders.errors.ts) | [typed errors](apps/effect/src/modules/orders/management/orders.errors.ts) in the return type, [mapped once](apps/effect/src/http/errors/wrap.ts) |
| Sign in and admin checks | guards (`@Session`, `@Roles`) | [middleware](apps/effect/src/http/orpc.ts) |
| Database | Drizzle with promises | Drizzle with Effect |
| Transactions | [`tx` is passed along](apps/nest/src/orders/orders.service.ts) | [queries inside join by themselves](apps/effect/src/platform/db/transaction.ts) |
| Rate limiting | [`@nestjs/throttler`](apps/nest/src/rate-limit/rate-limit.service.ts) | [`RateLimiter`](apps/effect/src/platform/rate-limit/rate-limit.ts) |
| Email job | [`@nestjs/bullmq` processor](apps/nest/src/email/sending/send-email.processor.ts) | [BullMQ worker as a layer](apps/effect/src/platform/queue/worker.ts) |
| Logs and traces | [OpenTelemetry SDK](apps/nest/src/telemetry/instrumentation.ts) and Pino | [built-in spans and logs](apps/effect/src/platform/telemetry/telemetry.ts) |
| Tests | [Vitest and Supertest](apps/nest/test/e2e) | [Vitest and the oRPC client](apps/effect/test/e2e) |

A good first read is placing an order in each: [NestJS](apps/nest/src/orders/orders.service.ts), [Effect](apps/effect/src/modules/orders/management/orders.service.ts). Both take the stock and write the order in one transaction, so two buyers cannot get the last item.

## Rate limits and Redis

Redis counts 200 requests a minute per address and route. Better Auth limits its own routes, in production only. Emails wait in a BullMQ queue, one per backend, and a worker in the same process sends them.

When Redis stops while a backend is running, requests are not counted, and an email that cannot be queued is logged and lost. A backend that **starts** without Redis makes sign up and ordering wait until Redis is back.

## Where they differ

- On public routes, NestJS answers in the signed-in user's saved language. Effect uses only the cookie or the browser's header.
- NestJS rate limits `/health`; Effect does not.
- An unknown path gets each framework's own 404.
- Effect does not trace Better Auth's database queries.

## Tests and checks

```bash
pnpm test               # one backend at a time: both empty the same test database
pnpm check              # lint and format
pnpm typecheck
pnpm db:migrate:test    # after a schema change
```
