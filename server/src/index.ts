import "reflect-metadata";
import fs from "node:fs";
import path from "node:path";
import { AppDataSource, defaultDatabasePath } from "./data-source";
import { createApp } from "./app";
import { seedIfEmpty } from "./seed";

const PORT = Number(process.env.PORT) || 3001;

async function main() {
  fs.mkdirSync(path.dirname(defaultDatabasePath), { recursive: true });
  await AppDataSource.initialize();
  const seeded = await seedIfEmpty(AppDataSource);
  if (seeded.seeded) {
    console.log("Empty database — seeded prep templates and demo applications.");
  }

  const app = createApp(AppDataSource);
  app.listen(PORT, () => {
    console.log(`Jobbing API listening on http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
