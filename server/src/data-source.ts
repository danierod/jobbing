import "reflect-metadata";
import path from "node:path";
import { DataSource } from "typeorm";
import {
  ActivityEvent,
  Application,
  ApplicationPrep,
  Company,
  Interview,
  Note,
  Offer,
  PrepTemplate,
} from "./entities";

const ALL_ENTITIES = [
  Company,
  Application,
  Interview,
  Note,
  PrepTemplate,
  ApplicationPrep,
  Offer,
  ActivityEvent,
];

export function createDataSource(database: string): DataSource {
  return new DataSource({
    type: "better-sqlite3",
    database,
    entities: ALL_ENTITIES,
    synchronize: true,
    logging: false,
  });
}

export const defaultDatabasePath = path.join(__dirname, "../data/jobbing.sqlite");

export const AppDataSource = createDataSource(defaultDatabasePath);
