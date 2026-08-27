import { DataSource } from "typeorm";
import { createDataSource } from "../data-source";
import { ApplicationService } from "../services/ApplicationService";
import { CompanyService } from "../services/CompanyService";
import { InterviewService } from "../services/InterviewService";
import { OfferService } from "../services/OfferService";
import { Company } from "../entities/Company";

async function memoryDb() {
  const ds = createDataSource(":memory:");
  await ds.initialize();
  return ds;
}

async function seedCompany(ds: DataSource, name = "Acme") {
  return ds.getRepository(Company).save(
    ds.getRepository(Company).create({
      name,
      accentColor: "#5e6ad2",
      location: "Berlin",
      industry: "Robotics",
    }),
  );
}

describe("ApplicationService", () => {
  let ds: DataSource;

  beforeEach(async () => {
    ds = await memoryDb();
  });

  afterEach(async () => {
    await ds.destroy();
  });

  it("moves a card between columns and records activity", async () => {
    const company = await seedCompany(ds);
    const apps = new ApplicationService(ds, new CompanyService(ds));
    const created = await apps.create({
      companyId: company.id,
      roleTitle: "Engineer",
      status: "applied",
    });

    const moved = await apps.move(created.id, "screening", 0);
    expect(moved.status).toBe("screening");
    expect(moved.sortOrder).toBe(0);
    expect(moved.activity.some((event) => event.type === "status_change")).toBe(true);
    expect(moved.activity.find((event) => event.type === "status_change")?.message).toContain(
      "Applied to Screening",
    );
  });

  it("reorders cards within a column", async () => {
    const company = await seedCompany(ds);
    const apps = new ApplicationService(ds, new CompanyService(ds));
    const a = await apps.create({ companyId: company.id, roleTitle: "A", status: "wishlist" });
    const b = await apps.create({ companyId: company.id, roleTitle: "B", status: "wishlist" });
    const c = await apps.create({ companyId: company.id, roleTitle: "C", status: "wishlist" });

    await apps.move(c.id, "wishlist", 0);
    const listed = await apps.list("wishlist");
    expect(listed.map((item) => item.roleTitle)).toEqual(["C", "A", "B"]);
    expect(listed.map((item) => item.sortOrder)).toEqual([0, 1, 2]);
    expect(a.id).toBeTruthy();
    expect(b.id).toBeTruthy();
  });

  it("syncs next interview to the soonest upcoming scheduled round", async () => {
    const company = await seedCompany(ds);
    const apps = new ApplicationService(ds, new CompanyService(ds));
    const interviews = new InterviewService(ds, apps);
    const created = await apps.create({
      companyId: company.id,
      roleTitle: "Engineer",
      status: "interviewing",
    });

    const past = new Date(Date.now() - 86400000).toISOString();
    const soon = new Date(Date.now() + 2 * 86400000).toISOString();
    const later = new Date(Date.now() + 9 * 86400000).toISOString();

    await interviews.create(created.id, {
      phase: "screening",
      scheduledAt: past,
      outcome: "completed",
    });
    await interviews.create(created.id, {
      phase: "system_design",
      scheduledAt: later,
    });
    const next = await interviews.create(created.id, {
      phase: "tech_pair_programming",
      scheduledAt: soon,
    });

    const synced = await apps.getById(created.id);
    expect(synced.nextInterviewPhase).toBe("tech_pair_programming");
    expect(new Date(synced.nextInterviewAt!).toISOString()).toBe(new Date(next.scheduledAt).toISOString());

    await interviews.update(next.id, { outcome: "cancelled" });
    const afterCancel = await apps.getById(created.id);
    expect(afterCancel.nextInterviewPhase).toBe("system_design");
  });
});

describe("OfferService", () => {
  let ds: DataSource;

  beforeEach(async () => {
    ds = await memoryDb();
  });

  afterEach(async () => {
    await ds.destroy();
  });

  it("returns comparison payload with company and role", async () => {
    const company = await seedCompany(ds, "Globex");
    const apps = new ApplicationService(ds, new CompanyService(ds));
    const offers = new OfferService(ds, apps);
    const application = await apps.create({
      companyId: company.id,
      roleTitle: "Senior Frontend Engineer",
      status: "offer",
    });

    await offers.upsert(application.id, {
      baseSalary: 98000,
      currency: "EUR",
      bonus: 8000,
      bonusKind: "sign-on",
      level: "L5",
    });

    const listed = await offers.list();
    expect(listed).toHaveLength(1);
    expect(listed[0]).toMatchObject({
      applicationId: application.id,
      companyName: "Globex",
      roleTitle: "Senior Frontend Engineer",
      status: "offer",
      baseSalary: 98000,
      currency: "EUR",
      bonus: 8000,
      bonusKind: "sign-on",
      level: "L5",
    });
  });
});

describe("ApplicationService company reuse", () => {
  let ds: DataSource;

  beforeEach(async () => {
    ds = await memoryDb();
  });

  afterEach(async () => {
    await ds.destroy();
  });

  it("finds or creates a company by name without duplicating", async () => {
    const companies = new CompanyService(ds);
    const apps = new ApplicationService(ds, companies);
    const first = await apps.create({
      companyName: "Acme Robotics",
      companyWebsite: "https://acme.test",
      roleTitle: "Staff Engineer",
      status: "applied",
    });
    const second = await apps.create({
      companyName: " acme robotics ",
      roleTitle: "Senior Engineer",
      status: "wishlist",
    });

    expect(first.companyId).toBe(second.companyId);
    expect(first.company.name).toBe("Acme Robotics");
    expect(first.company.website).toBe("https://acme.test");
    const listed = await companies.list();
    expect(listed).toHaveLength(1);
  });
});
