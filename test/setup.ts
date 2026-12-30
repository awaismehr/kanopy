// Bun loads .env.local, so replace every real setting before any test runs.
process.env.DATABASE_URL = "postgresql://test:test@127.0.0.1:1/test";
process.env.BETTER_AUTH_URL = "http://localhost:3000";
process.env.BETTER_AUTH_SECRET = "test-only-8fK2mQ9xV4nB7tR1pL6wZ3cJ5hD0";
process.env.ALLOWED_EMAILS = "";
process.env.SEED_PASSWORD = "";
