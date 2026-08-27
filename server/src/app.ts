import express from "express";
import cors from "cors";
import type { DataSource } from "typeorm";
import { CompanyService } from "./services/CompanyService";
import { ApplicationService } from "./services/ApplicationService";
import { InterviewService } from "./services/InterviewService";
import { NoteService } from "./services/NoteService";
import { PrepService } from "./services/PrepService";
import { OfferService } from "./services/OfferService";
import { companyRoutes } from "./routes/companies";
import { applicationRoutes } from "./routes/applications";
import { interviewRoutes } from "./routes/interviews";
import { prepTemplateRoutes } from "./routes/prep-templates";
import { offerRoutes } from "./routes/offers";
import { jobRoutes } from "./routes/jobs";
import { JobImporterService } from "./services/jobImport/JobImporterService";
import { errorHandler } from "./http/errors";

export function createApp(ds: DataSource) {
  const companies = new CompanyService(ds);
  const applications = new ApplicationService(ds, companies);
  const interviews = new InterviewService(ds, applications);
  const notes = new NoteService(ds, applications);
  const prep = new PrepService(ds, applications);
  const offers = new OfferService(ds, applications);
  const jobs = new JobImporterService();

  const app = express();
  app.use(
    cors({
      origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    }),
  );
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.use("/api/companies", companyRoutes(companies));
  app.use("/api/jobs", jobRoutes(jobs));
  app.use(
    "/api/applications",
    applicationRoutes({ applications, interviews, notes, prep, offers }),
  );
  app.use("/api/interviews", interviewRoutes(interviews));
  app.use("/api/prep-templates", prepTemplateRoutes(prep));
  app.use("/api/offers", offerRoutes(offers));

  app.use(errorHandler);
  return app;
}
