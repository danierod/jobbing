import { Router } from "express";
import { PrepService } from "../services/PrepService";
import { asyncHandler } from "../http/errors";

export function prepTemplateRoutes(prep: PrepService) {
  const router = Router();

  router.get(
    "/",
    asyncHandler(async (_req, res) => {
      res.json(await prep.listTemplates());
    }),
  );

  router.post(
    "/",
    asyncHandler(async (req, res) => {
      res.status(201).json(await prep.createTemplate(req.body ?? {}));
    }),
  );

  router.patch(
    "/:id",
    asyncHandler(async (req, res) => {
      res.json(await prep.updateTemplate(req.params.id, req.body ?? {}));
    }),
  );

  router.delete(
    "/:id",
    asyncHandler(async (req, res) => {
      await prep.removeTemplate(req.params.id);
      res.status(204).end();
    }),
  );

  return router;
}
