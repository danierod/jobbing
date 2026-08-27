import type { DataSource, Repository } from "typeorm";
import { PrepTemplate } from "../entities/PrepTemplate";
import { ApplicationPrep } from "../entities/ApplicationPrep";
import { HttpError } from "../http/errors";
import { asPhase, optionalString, requireString } from "../http/validators";
import { ApplicationService } from "./ApplicationService";
import type { InterviewPhase } from "../domain/enums";

export class PrepService {
  constructor(
    private readonly ds: DataSource,
    private readonly applications = new ApplicationService(ds),
  ) {}

  private get templates(): Repository<PrepTemplate> {
    return this.ds.getRepository(PrepTemplate);
  }

  private get prep(): Repository<ApplicationPrep> {
    return this.ds.getRepository(ApplicationPrep);
  }

  listTemplates() {
    return this.templates.find({ order: { phase: "ASC", title: "ASC" } });
  }

  async getTemplate(id: string) {
    const template = await this.templates.findOneBy({ id });
    if (!template) throw new HttpError(404, "Prep template not found");
    return template;
  }

  createTemplate(input: { phase?: unknown; title?: unknown; body?: unknown }) {
    const template = this.templates.create({
      phase: asPhase(input.phase, true)!,
      title: requireString(input.title, "title"),
      body: requireString(input.body, "body"),
    });
    return this.templates.save(template);
  }

  async updateTemplate(id: string, input: { phase?: unknown; title?: unknown; body?: unknown }) {
    const template = await this.getTemplate(id);
    if (input.phase !== undefined) template.phase = asPhase(input.phase, true)!;
    if (input.title !== undefined) template.title = requireString(input.title, "title");
    if (input.body !== undefined) template.body = requireString(input.body, "body");
    return this.templates.save(template);
  }

  async removeTemplate(id: string) {
    const template = await this.getTemplate(id);
    await this.templates.remove(template);
  }

  async getApplicationPrep(applicationId: string, phase: InterviewPhase) {
    await this.applications.getById(applicationId);
    const existing = await this.prep.findOneBy({ applicationId, phase });
    if (existing) return existing;
    return {
      id: null,
      applicationId,
      phase,
      body: "",
      updatedAt: null,
    };
  }

  async upsertApplicationPrep(applicationId: string, phase: InterviewPhase, body: unknown) {
    await this.applications.getById(applicationId);
    const existing = await this.prep.findOneBy({ applicationId, phase });
    if (existing) {
      existing.body = optionalString(body) ?? "";
      return this.prep.save(existing);
    }
    return this.prep.save(
      this.prep.create({
        applicationId,
        phase,
        body: optionalString(body) ?? "",
      }),
    );
  }
}
