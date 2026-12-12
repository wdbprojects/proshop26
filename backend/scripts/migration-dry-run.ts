import { readFileSync } from "node:fs";
import { sql } from "drizzle-orm";
import { db } from "../src/drizzle/db";

const file = process.argv[2];
if (!file) {
  console.error("Usage: bun run scripts/migration-dry-run.ts <path to .sql>");
  process.exit(1);
}

const statements = readFileSync(file, "utf8")
  .split("--> statement-breakpoint")
  .map((statement) => statement.trim())
  .filter(Boolean);

class DryRunDone extends Error {}

const main = async () => {
  try {
    await db.transaction(async (tx) => {
      for (const [index, statement] of statements.entries()) {
        try {
          await tx.execute(sql.raw(statement));
          console.log(`ok     #${index + 1}`);
        } catch (err) {
          const cause = (err as { cause?: { message?: string } }).cause;
          console.error(`FAILED #${index + 1}:\n${statement}\n`);
          console.error(cause?.message ?? err);
          throw err;
        }
      }
      // everything worked: roll back on purpose so nothing is kept
      throw new DryRunDone();
    });
  } catch (err) {
    if (err instanceof DryRunDone) {
      console.log("\nAll statements ran fine (rolled back, nothing changed).");
      process.exit(0);
    }
    process.exit(1);
  }
};

main();
