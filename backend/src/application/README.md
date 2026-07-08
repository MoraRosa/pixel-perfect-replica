# application/

Use cases. Pure orchestration of domain + ports. No framework imports
(no Fastify, no Drizzle), no vendor SDKs, no `process.env`, no
`new Date()` (inject a `Clock`).

Each use case is a factory that takes its dependencies (ports) and
returns an async function. This keeps them trivially unit-testable
with in-memory port fakes.
