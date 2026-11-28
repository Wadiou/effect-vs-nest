import { AsyncLocalStorage } from "node:async_hooks";

import type { Tracer } from "effect";

// Better Auth's callbacks are plain async functions, so this keeps them in the request's trace
export const authRequestSpan = new AsyncLocalStorage<Tracer.AnySpan>();
