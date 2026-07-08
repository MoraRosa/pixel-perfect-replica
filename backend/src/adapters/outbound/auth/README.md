# adapters/outbound/auth/

Better Auth wiring lands here. Session verification exposed to
inbound/http/ as a Fastify plugin that resolves the current
`UserId | null`. The application layer never imports Better Auth.
