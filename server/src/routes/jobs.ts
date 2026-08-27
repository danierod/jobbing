import { Router } from "express";
import { JobImporterService } from "../services/jobImport/JobImporterService";
import { asyncHandler } from "../http/errors";

export function jobRoutes(importer: JobImporterService) {
  const router = Router();

  router.post(
    "/import",
    asyncHandler(async (req, res) => {
      res.json(await importer.importFromUrl(req.body?.url));
    }),
  );

  return router;
}
