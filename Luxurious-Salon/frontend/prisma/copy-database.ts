// Copies all data from the database in .env.local (source) into the database in .env.neon (target).
// The target's tables must already exist (run `npm run db:neon:migrate` first).
// Sessions are not copied: admins simply sign in again on the new database.
//
//   cd frontend
//   npm run db:copy
//
// Safe to re-run: the target is emptied first, then filled in the same order.

import { existsSync, readFileSync } from "node:fs";
import { Client } from "pg";

function readEnvFile(path: string): Record<string, string> {
  if (!existsSync(path)) throw new Error(`${path} not found.`);
  const values: Record<string, string> = {};
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const match = /^\s*([A-Z_]+)\s*=\s*"?(.*?)"?\s*$/.exec(line);
    if (match && !line.trim().startsWith("#")) values[match[1]] = match[2];
  }
  return values;
}

// Tables in an order that respects foreign keys (parents before children).
const TABLES = ["admins", "services", "gallery_images", "customers", "appointments"] as const;

async function main() {
  const source = readEnvFile(".env.local").DATABASE_URL;
  const target = readEnvFile(".env.neon").DIRECT_URL || readEnvFile(".env.neon").DATABASE_URL;
  if (!source) throw new Error("DATABASE_URL is missing from .env.local (source).");
  if (!target) throw new Error("DIRECT_URL is missing from .env.neon (target).");
  if (source === target) throw new Error("Source and target are the same database. Refusing to continue.");

  const from = new Client({ connectionString: source });
  const to = new Client({ connectionString: target, ssl: { rejectUnauthorized: true } });
  await from.connect();
  await to.connect();

  try {
    const targetName = (await to.query("select current_database() as name")).rows[0].name;
    console.log(`Source: ${(await from.query("select current_database() as name")).rows[0].name} (local)`);
    console.log(`Target: ${targetName} (Neon)`);

    await to.query("BEGIN");
    // Empty the target first, children before parents.
    await to.query(`TRUNCATE ${[...TABLES].reverse().map((t) => `"${t}"`).join(", ")} RESTART IDENTITY CASCADE`);

    for (const table of TABLES) {
      const { rows } = await from.query(`SELECT * FROM "${table}"`);
      if (rows.length === 0) {
        console.log(`  ${table}: 0 rows`);
        continue;
      }
      const columns = Object.keys(rows[0]);
      const quoted = columns.map((c) => `"${c}"`).join(", ");
      // Insert in batches of 200 rows to keep each statement a reasonable size.
      for (let start = 0; start < rows.length; start += 200) {
        const batch = rows.slice(start, start + 200);
        const params: unknown[] = [];
        const tuples = batch.map((row) => {
          const placeholders = columns.map((column) => {
            params.push(row[column]);
            return `$${params.length}`;
          });
          return `(${placeholders.join(", ")})`;
        });
        await to.query(`INSERT INTO "${table}" (${quoted}) VALUES ${tuples.join(", ")}`, params);
      }
      console.log(`  ${table}: ${rows.length} rows copied`);
    }

    await to.query("COMMIT");
    console.log("Done.");
  } catch (error) {
    await to.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    await from.end();
    await to.end();
  }
}

main().catch((error) => {
  console.error("Copy failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
