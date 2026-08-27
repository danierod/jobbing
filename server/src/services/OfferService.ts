import type { DataSource, Repository } from "typeorm";
import { Offer } from "../entities/Offer";
import { Application } from "../entities/Application";
import { ActivityEvent } from "../entities/ActivityEvent";
import { HttpError } from "../http/errors";
import {
  asCurrency,
  asWorkMode,
  optionalDate,
  optionalNumber,
  optionalString,
} from "../http/validators";
import { ApplicationService } from "./ApplicationService";

export type OfferInput = {
  baseSalary?: unknown;
  currency?: unknown;
  equity?: unknown;
  bonus?: unknown;
  bonusKind?: unknown;
  level?: unknown;
  location?: unknown;
  workMode?: unknown;
  pto?: unknown;
  deadline?: unknown;
  notes?: unknown;
};

export class OfferService {
  constructor(
    private readonly ds: DataSource,
    private readonly applications = new ApplicationService(ds),
  ) {}

  private get repo(): Repository<Offer> {
    return this.ds.getRepository(Offer);
  }

  async list() {
    const offers = await this.repo.find({
      relations: { application: { company: true } },
      order: { updatedAt: "DESC" },
    });

    return offers.map((offer) => this.toComparison(offer));
  }

  async upsert(applicationId: string, input: OfferInput) {
    await this.applications.getById(applicationId);
    const existing = await this.repo.findOne({
      where: { applicationId },
      relations: { application: { company: true } },
    });

    const patch = this.parse(input);
    let saved: Offer;
    if (existing) {
      Object.assign(existing, patch);
      saved = await this.repo.save(existing);
    } else {
      saved = await this.repo.save(
        this.repo.create({
          applicationId,
          currency: "EUR",
          ...patch,
        }),
      );
    }

    await this.ds.getRepository(ActivityEvent).save(
      this.ds.getRepository(ActivityEvent).create({
        applicationId,
        type: "offer_updated",
        message: existing ? "updated the offer" : "added an offer",
        metadata: null,
      }),
    );

    const withRelations = await this.repo.findOne({
      where: { id: saved.id },
      relations: { application: { company: true } },
    });
    return this.toComparison(withRelations!);
  }

  async remove(id: string) {
    const offer = await this.repo.findOneBy({ id });
    if (!offer) throw new HttpError(404, "Offer not found");
    await this.repo.remove(offer);
  }

  toComparison(offer: Offer) {
    const application = offer.application;
    return {
      id: offer.id,
      applicationId: offer.applicationId,
      companyId: application?.companyId ?? null,
      companyName: application?.company?.name ?? null,
      roleTitle: application?.roleTitle ?? null,
      status: application?.status ?? null,
      accentColor: application?.company?.accentColor ?? null,
      baseSalary: offer.baseSalary,
      currency: offer.currency,
      equity: offer.equity,
      bonus: offer.bonus,
      bonusKind: offer.bonusKind,
      level: offer.level,
      location: offer.location,
      workMode: offer.workMode,
      pto: offer.pto,
      deadline: offer.deadline,
      notes: offer.notes,
      createdAt: offer.createdAt,
      updatedAt: offer.updatedAt,
    };
  }

  private parse(input: OfferInput): Partial<Offer> {
    const patch: Partial<Offer> = {};
    if (input.baseSalary !== undefined) patch.baseSalary = optionalNumber(input.baseSalary, "baseSalary") ?? null;
    if (input.currency !== undefined) patch.currency = asCurrency(input.currency) ?? "EUR";
    if (input.equity !== undefined) patch.equity = optionalString(input.equity) || null;
    if (input.bonus !== undefined) patch.bonus = optionalNumber(input.bonus, "bonus") ?? null;
    if (input.bonusKind !== undefined) patch.bonusKind = optionalString(input.bonusKind) || null;
    if (input.level !== undefined) patch.level = optionalString(input.level) || null;
    if (input.location !== undefined) patch.location = optionalString(input.location) || null;
    if (input.workMode !== undefined) patch.workMode = asWorkMode(input.workMode) ?? null;
    if (input.pto !== undefined) patch.pto = optionalString(input.pto) || null;
    if (input.deadline !== undefined) patch.deadline = optionalDate(input.deadline, "deadline") ?? null;
    if (input.notes !== undefined) patch.notes = optionalString(input.notes) || null;
    return patch;
  }
}
