import type { DataSource, Repository } from "typeorm";
import { Interview } from "../entities/Interview";
import { ActivityEvent } from "../entities/ActivityEvent";
import { HttpError } from "../http/errors";
import {
  asOutcome,
  asPhase,
  optionalDate,
  optionalNumber,
  optionalString,
} from "../http/validators";
import { PHASE_LABELS } from "../domain/enums";
import { ApplicationService } from "./ApplicationService";

export type InterviewInput = {
  phase?: unknown;
  scheduledAt?: unknown;
  durationMinutes?: unknown;
  outcome?: unknown;
  notes?: unknown;
};

export class InterviewService {
  constructor(
    private readonly ds: DataSource,
    private readonly applications = new ApplicationService(ds),
  ) {}

  private get repo(): Repository<Interview> {
    return this.ds.getRepository(Interview);
  }

  async list(applicationId: string) {
    await this.applications.getById(applicationId);
    return this.repo.find({
      where: { applicationId },
      order: { scheduledAt: "ASC" },
    });
  }

  async create(applicationId: string, input: InterviewInput) {
    await this.applications.getById(applicationId);
    const phase = asPhase(input.phase, true)!;
    const scheduledAt = optionalDate(input.scheduledAt, "scheduledAt");
    if (!scheduledAt) throw new HttpError(400, "scheduledAt is required");

    const interview = await this.repo.save(
      this.repo.create({
        applicationId,
        phase,
        scheduledAt,
        durationMinutes: optionalNumber(input.durationMinutes, "durationMinutes") ?? null,
        outcome: asOutcome(input.outcome) ?? "scheduled",
        notes: optionalString(input.notes) || null,
      }),
    );

    await this.ds.getRepository(ActivityEvent).save(
      this.ds.getRepository(ActivityEvent).create({
        applicationId,
        type: "interview_scheduled",
        message: `scheduled ${PHASE_LABELS[phase]}`,
        metadata: JSON.stringify({ interviewId: interview.id, phase }),
      }),
    );

    await this.applications.syncNextInterview(applicationId);
    return interview;
  }

  async update(id: string, input: InterviewInput) {
    const interview = await this.repo.findOneBy({ id });
    if (!interview) throw new HttpError(404, "Interview not found");

    if (input.phase !== undefined) interview.phase = asPhase(input.phase, true)!;
    if (input.scheduledAt !== undefined) {
      const scheduledAt = optionalDate(input.scheduledAt, "scheduledAt");
      if (!scheduledAt) throw new HttpError(400, "scheduledAt is required");
      interview.scheduledAt = scheduledAt;
    }
    if (input.durationMinutes !== undefined) {
      interview.durationMinutes = optionalNumber(input.durationMinutes, "durationMinutes") ?? null;
    }
    if (input.outcome !== undefined) interview.outcome = asOutcome(input.outcome) ?? interview.outcome;
    if (input.notes !== undefined) interview.notes = optionalString(input.notes) || null;

    const saved = await this.repo.save(interview);

    await this.ds.getRepository(ActivityEvent).save(
      this.ds.getRepository(ActivityEvent).create({
        applicationId: interview.applicationId,
        type: "interview_updated",
        message: `updated ${PHASE_LABELS[saved.phase]} interview`,
        metadata: JSON.stringify({ interviewId: saved.id, outcome: saved.outcome }),
      }),
    );

    await this.applications.syncNextInterview(interview.applicationId);
    return saved;
  }

  async remove(id: string) {
    const interview = await this.repo.findOneBy({ id });
    if (!interview) throw new HttpError(404, "Interview not found");
    const applicationId = interview.applicationId;
    await this.repo.remove(interview);
    await this.applications.syncNextInterview(applicationId);
  }
}
