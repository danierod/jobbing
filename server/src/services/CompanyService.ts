import type { DataSource, Repository } from "typeorm";
import { Company } from "../entities/Company";
import { Application } from "../entities/Application";
import { HttpError } from "../http/errors";
import { optionalString, requireString } from "../http/validators";

export type CompanyInput = {
  name?: unknown;
  website?: unknown;
  location?: unknown;
  industry?: unknown;
  description?: unknown;
  accentColor?: unknown;
};

export class CompanyService {
  constructor(private readonly ds: DataSource) {}

  private get repo(): Repository<Company> {
    return this.ds.getRepository(Company);
  }

  async list() {
    const companies = await this.repo.find({ order: { name: "ASC" } });
    const counts = await this.ds
      .getRepository(Application)
      .createQueryBuilder("a")
      .select("a.companyId", "companyId")
      .addSelect("COUNT(*)", "count")
      .groupBy("a.companyId")
      .getRawMany<{ companyId: string; count: string }>();

    const countMap = new Map(counts.map((row) => [row.companyId, Number(row.count)]));
    return companies.map((company) => ({
      ...company,
      applicationCount: countMap.get(company.id) ?? 0,
    }));
  }

  async getById(id: string) {
    const company = await this.repo.findOne({ where: { id } });
    if (!company) throw new HttpError(404, "Company not found");
    return company;
  }

  async findByName(name: string) {
    const needle = name.trim().toLowerCase();
    if (!needle) return null;
    const companies = await this.repo.find();
    return companies.find((company) => company.name.trim().toLowerCase() === needle) ?? null;
  }

  async findOrCreateByName(
    name: string,
    extras: { website?: string | null; location?: string | null } = {},
  ) {
    const existing = await this.findByName(name);
    if (existing) return existing;
    return this.create({
      name,
      website: extras.website ?? undefined,
      location: extras.location ?? undefined,
    });
  }

  async create(input: CompanyInput) {
    const company = this.repo.create(this.parse(input, true));
    return this.repo.save(company);
  }

  async update(id: string, input: CompanyInput) {
    const company = await this.getById(id);
    Object.assign(company, this.parse(input, false));
    return this.repo.save(company);
  }

  async remove(id: string) {
    const company = await this.getById(id);
    await this.repo.remove(company);
  }

  parse(input: CompanyInput, creating: boolean) {
    const name = creating ? requireString(input.name, "name") : optionalString(input.name);
    const patch: Partial<Company> = {};
    if (name !== undefined) patch.name = name;
    if (input.website !== undefined) patch.website = optionalString(input.website) || null;
    if (input.location !== undefined) patch.location = optionalString(input.location) || null;
    if (input.industry !== undefined) patch.industry = optionalString(input.industry) || null;
    if (input.description !== undefined) patch.description = optionalString(input.description) || null;
    if (input.accentColor !== undefined) patch.accentColor = optionalString(input.accentColor) || null;
    return patch;
  }
}
