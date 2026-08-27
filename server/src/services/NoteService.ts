import type { DataSource, Repository } from "typeorm";
import { Note } from "../entities/Note";
import { HttpError } from "../http/errors";
import { requireString } from "../http/validators";
import { ApplicationService } from "./ApplicationService";

export class NoteService {
  constructor(
    private readonly ds: DataSource,
    private readonly applications = new ApplicationService(ds),
  ) {}

  private get repo(): Repository<Note> {
    return this.ds.getRepository(Note);
  }

  async list(applicationId: string) {
    await this.applications.getById(applicationId);
    return this.repo.find({
      where: { applicationId },
      order: { createdAt: "ASC" },
    });
  }

  async create(applicationId: string, body: unknown) {
    await this.applications.getById(applicationId);
    const note = this.repo.create({
      applicationId,
      body: requireString(body, "body"),
    });
    return this.repo.save(note);
  }
}
