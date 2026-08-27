import { Router } from "express";
import { ApplicationService } from "../services/ApplicationService";
import { InterviewService } from "../services/InterviewService";
import { NoteService } from "../services/NoteService";
import { PrepService } from "../services/PrepService";
import { OfferService } from "../services/OfferService";
import { asyncHandler, HttpError } from "../http/errors";
import { asPhase, asStatus, requireNumber } from "../http/validators";
import { isApplicationStatus } from "../domain/enums";

export function applicationRoutes(deps: {
  applications: ApplicationService;
  interviews: InterviewService;
  notes: NoteService;
  prep: PrepService;
  offers: OfferService;
}) {
  const router = Router();

  router.get(
    "/",
    asyncHandler(async (req, res) => {
      const status = typeof req.query.status === "string" ? req.query.status : undefined;
      if (status && !isApplicationStatus(status)) {
        throw new HttpError(400, "status is invalid");
      }
      res.json(await deps.applications.list(status && isApplicationStatus(status) ? status : undefined));
    }),
  );

  router.post(
    "/",
    asyncHandler(async (req, res) => {
      res.status(201).json(await deps.applications.create(req.body ?? {}));
    }),
  );

  router.get(
    "/:id",
    asyncHandler(async (req, res) => {
      res.json(await deps.applications.getById(req.params.id));
    }),
  );

  router.patch(
    "/:id",
    asyncHandler(async (req, res) => {
      res.json(await deps.applications.update(req.params.id, req.body ?? {}));
    }),
  );

  router.delete(
    "/:id",
    asyncHandler(async (req, res) => {
      await deps.applications.remove(req.params.id);
      res.status(204).end();
    }),
  );

  router.post(
    "/:id/move",
    asyncHandler(async (req, res) => {
      const status = asStatus(req.body?.status, true)!;
      const sortOrder = requireNumber(req.body?.sortOrder, "sortOrder");
      res.json(await deps.applications.move(req.params.id, status, Math.round(sortOrder)));
    }),
  );

  router.get(
    "/:id/interviews",
    asyncHandler(async (req, res) => {
      res.json(await deps.interviews.list(req.params.id));
    }),
  );

  router.post(
    "/:id/interviews",
    asyncHandler(async (req, res) => {
      res.status(201).json(await deps.interviews.create(req.params.id, req.body ?? {}));
    }),
  );

  router.get(
    "/:id/notes",
    asyncHandler(async (req, res) => {
      res.json(await deps.notes.list(req.params.id));
    }),
  );

  router.post(
    "/:id/notes",
    asyncHandler(async (req, res) => {
      res.status(201).json(await deps.notes.create(req.params.id, req.body?.body));
    }),
  );

  router.get(
    "/:id/prep/:phase",
    asyncHandler(async (req, res) => {
      const phase = asPhase(req.params.phase, true)!;
      res.json(await deps.prep.getApplicationPrep(req.params.id, phase));
    }),
  );

  router.put(
    "/:id/prep/:phase",
    asyncHandler(async (req, res) => {
      const phase = asPhase(req.params.phase, true)!;
      res.json(await deps.prep.upsertApplicationPrep(req.params.id, phase, req.body?.body));
    }),
  );

  router.put(
    "/:id/offer",
    asyncHandler(async (req, res) => {
      res.json(await deps.offers.upsert(req.params.id, req.body ?? {}));
    }),
  );

  return router;
}
