import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required to verify the Better Auth database.");
}

const pool = new Pool({ connectionString, max: 1 });

async function main() {
  const result = await pool.query<{ users: string; credential_accounts: string }>(`
    select
      (select count(*)::text from better_auth."user") as users,
      (select count(*)::text from better_auth.account where "providerId" = 'credential') as credential_accounts
  `);
  process.stdout.write(
    `Better Auth database is reachable. Users: ${result.rows[0].users}; credential accounts: ${result.rows[0].credential_accounts}.\n`,
  );
}

main()
  .catch((error: unknown) => {
    process.stderr.write(error instanceof Error ? error.message : "Authentication migration verification failed.");
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
