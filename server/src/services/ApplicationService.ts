import type { DataSource, EntityManager, Repository } from "typeorm";
import { Application } from "../entities/Application";
import { ActivityEvent } from "../entities/ActivityEvent";
import { Interview } from "../entities/Interview";
import { HttpError } from "../http/errors";
import {
  asPhase,
  asStatus,
  asWorkMode,
  optionalDate,
  optionalString,
  requireString,
} from "../http/validators";
import { STATUS_LABELS, type ApplicationStatus, type InterviewPhase } from "../domain/enums";
import { CompanyService } from "./CompanyService";

export type ApplicationInput = {
  companyId?: unknown;
  company?: unknown;
  companyName?: unknown;
  companyWebsite?: unknown;
  roleTitle?: unknown;
  status?: unknown;
  jobUrl?: unknown;
  location?: unknown;
  workMode?: unknown;
  appliedAt?: unknown;
  nextInterviewAt?: unknown;
  nextInterviewPhase?: unknown;
  description?: unknown;
  sortOrder?: unknown;
};

export class ApplicationService {
  constructor(
    private readonly ds: DataSource,
    private readonly companies = new CompanyService(ds),
  ) {}

  private get repo(): Repository<Application> {
    return this.ds.getRepository(Application);
  }

  async list(status?: ApplicationStatus) {
    const where = status ? { status } : {};
    return this.repo.find({
      where,
      relations: { company: true },
      order: { sortOrder: "ASC", createdAt: "ASC" },
    });
  }

  async getById(id: string) {
    const application = await this.repo.findOne({
      where: { id },
      relations: {
        company: true,
        interviews: true,
        notes: true,
        prep: true,
        offer: true,
        activity: true,
      },
    });
    if (!application) throw new HttpError(404, "Application not found");
    application.interviews.sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime());
    application.notes.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    application.activity.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    return application;
  }

  async create(input: ApplicationInput) {
    const companyId = await this.resolveCompanyId(input);
    const status = asStatus(input.status) ?? "applied";
    const roleTitle = requireString(input.roleTitle, "roleTitle");
    const sortOrder = await this.nextSortOrder(status);

    const application = this.repo.create({
      companyId,
      roleTitle,
      status,
      jobUrl: optionalString(input.jobUrl) || null,
      location: optionalString(input.location) || null,
      workMode: asWorkMode(input.workMode) ?? null,
      appliedAt: optionalDate(input.appliedAt, "appliedAt") ?? (status === "applied" ? new Date() : null),
      description: optionalString(input.description) || null,
      sortOrder,
      nextInterviewAt: null,
      nextInterviewPhase: null,
    });

    const saved = await this.repo.save(application);

    await this.ds.getRepository(ActivityEvent).save(
      this.ds.getRepository(ActivityEvent).create({
        applicationId: saved.id,
        type: "created",
        message: `created in ${STATUS_LABELS[status]}`,
        metadata: JSON.stringify({ status }),
      }),
    );

    const nextAt = optionalDate(input.nextInterviewAt, "nextInterviewAt");
    const nextPhase = asPhase(input.nextInterviewPhase);
    if (nextAt && nextPhase) {
      await this.ds.getRepository(Interview).save(
        this.ds.getRepository(Interview).create({
          applicationId: saved.id,
          phase: nextPhase,
          scheduledAt: nextAt,
          outcome: "scheduled",
        }),
      );
      await this.syncNextInterview(saved.id);
    }

    return this.getById(saved.id);
  }

  async update(id: string, input: ApplicationInput) {
    const application = await this.getById(id);

    if (input.status !== undefined && input.status !== application.status) {
      const status = asStatus(input.status, true)!;
      await this.move(id, status, await this.nextSortOrder(status));
    }

    const current = await this.repo.findOneByOrFail({ id });
    if (input.companyId !== undefined || input.company !== undefined) {
      current.companyId = await this.resolveCompanyId(input, current.companyId);
    }
    if (input.roleTitle !== undefined) current.roleTitle = requireString(input.roleTitle, "roleTitle");
    if (input.jobUrl !== undefined) current.jobUrl = optionalString(input.jobUrl) || null;
    if (input.location !== undefined) current.location = optionalString(input.location) || null;
    if (input.workMode !== undefined) current.workMode = asWorkMode(input.workMode) ?? null;
    if (input.appliedAt !== undefined) current.appliedAt = optionalDate(input.appliedAt, "appliedAt") ?? null;
    if (input.description !== undefined) current.description = optionalString(input.description) || null;
    await this.repo.save(current);

    if (input.nextInterviewAt !== undefined || input.nextInterviewPhase !== undefined) {
      await this.upsertUpcomingInterview(
        id,
        optionalDate(input.nextInterviewAt, "nextInterviewAt") ?? null,
        asPhase(input.nextInterviewPhase) ?? null,
      );
    }

    return this.getById(id);
  }

  async remove(id: string) {
    const application = await this.repo.findOneBy({ id });
    if (!application) throw new HttpError(404, "Application not found");
    await this.repo.remove(application);
  }

  async move(id: string, status: ApplicationStatus, sortOrder: number) {
    const application = await this.repo.findOneBy({ id });
    if (!application) throw new HttpError(404, "Application not found");

    const fromStatus = application.status;

    await this.ds.transaction(async (manager) => {
      const repo = manager.getRepository(Application);
      const target = await repo.find({
        where: { status },
        order: { sortOrder: "ASC" },
      });
      const others = target.filter((item) => item.id !== id);
      const clamped = Math.max(0, Math.min(sortOrder, others.length));
      application.status = status;
      others.splice(clamped, 0, application);

      for (let i = 0; i < others.length; i += 1) {
        others[i].sortOrder = i;
        await repo.save(others[i]);
      }

      if (fromStatus !== status) {
        const origin = await repo.find({
          where: { status: fromStatus },
          order: { sortOrder: "ASC" },
        });
        for (let i = 0; i < origin.length; i += 1) {
          if (origin[i].sortOrder !== i) {
            origin[i].sortOrder = i;
            await repo.save(origin[i]);
          }
        }

        await manager.getRepository(ActivityEvent).save(
          manager.getRepository(ActivityEvent).create({
            applicationId: id,
            type: "status_change",
            message: `moved from ${STATUS_LABELS[fromStatus]} to ${STATUS_LABELS[status]}`,
            metadata: JSON.stringify({ fromStatus, toStatus: status }),
          }),
        );
      }
    });

    return this.getById(id);
  }

  /**
   * Keep Application.nextInterviewAt / nextInterviewPhase aligned with the
   * soonest upcoming scheduled interview.
   */
  async syncNextInterview(applicationId: string, manager?: EntityManager) {
    const em = manager ?? this.ds;
    const interviewRepo = em.getRepository(Interview);
    const appRepo = em.getRepository(Application);

    const scheduled = await interviewRepo.find({
      where: { applicationId, outcome: "scheduled" },
      order: { scheduledAt: "ASC" },
    });

    const now = Date.now();
    const next =
      scheduled.find((interview) => interview.scheduledAt.getTime() >= now) ?? null;

    const application = await appRepo.findOneBy({ id: applicationId });
    if (!application) throw new HttpError(404, "Application not found");

    application.nextInterviewAt = next?.scheduledAt ?? null;
    application.nextInterviewPhase = next?.phase ?? null;
    await appRepo.save(application);
    return application;
  }

  private async upsertUpcomingInterview(
    applicationId: string,
    scheduledAt: Date | null,
    phase: InterviewPhase | null,
  ) {
    const interviewRepo = this.ds.getRepository(Interview);
    const current = await this.soonestUpcoming(applicationId);

    if (!scheduledAt || !phase) {
      if (current) {
        current.outcome = "cancelled";
        await interviewRepo.save(current);
      }
      await this.syncNextInterview(applicationId);
      return;
    }

    if (current) {
      current.scheduledAt = scheduledAt;
      current.phase = phase;
      await interviewRepo.save(current);
    } else {
      await interviewRepo.save(
        interviewRepo.create({
          applicationId,
          scheduledAt,
          phase,
          outcome: "scheduled",
        }),
      );
    }
    await this.syncNextInterview(applicationId);
  }

  private async soonestUpcoming(applicationId: string) {
    const scheduled = await this.ds.getRepository(Interview).find({
      where: { applicationId, outcome: "scheduled" },
      order: { scheduledAt: "ASC" },
    });
    const now = Date.now();
    return scheduled.find((interview) => interview.scheduledAt.getTime() >= now) ?? null;
  }

  private async nextSortOrder(status: ApplicationStatus) {
    const last = await this.repo.find({
      where: { status },
      order: { sortOrder: "DESC" },
      take: 1,
    });
    return last.length ? last[0].sortOrder + 1 : 0;
  }

  private async resolveCompanyId(input: ApplicationInput, fallback?: string) {
    if (typeof input.companyId === "string" && input.companyId) {
      await this.companies.getById(input.companyId);
      return input.companyId;
    }

    const nested = isRecord(input.company) ? input.company : null;
    const companyName =
      typeof input.companyName === "string"
        ? input.companyName
        : nested && typeof nested.name === "string"
          ? nested.name
          : undefined;

    if (typeof companyName === "string" && companyName.trim()) {
      const website = optionalString(input.companyWebsite) ?? (nested ? optionalString(nested.website) : undefined);
      const location = nested ? optionalString(nested.location) : undefined;
      const company = await this.companies.findOrCreateByName(companyName, {
        website,
        location,
      });
      return company.id;
    }

    if (fallback) return fallback;
    throw new HttpError(400, "companyId or company is required");
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
