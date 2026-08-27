import { Router } from "express";
import { CompanyService } from "../services/CompanyService";
import { asyncHandler } from "../http/errors";

export function companyRoutes(companies: CompanyService) {
  const router = Router();

  router.get(
    "/",
    asyncHandler(async (_req, res) => {
      res.json(await companies.list());
    }),
  );

  router.post(
    "/",
    asyncHandler(async (req, res) => {
      res.status(201).json(await companies.create(req.body ?? {}));
    }),
  );

  router.get(
    "/:id",
    asyncHandler(async (req, res) => {
      res.json(await companies.getById(req.params.id));
    }),
  );

  router.patch(
    "/:id",
    asyncHandler(async (req, res) => {
      res.json(await companies.update(req.params.id, req.body ?? {}));
    }),
  );

  router.delete(
    "/:id",
    asyncHandler(async (req, res) => {
      await companies.remove(req.params.id);
      res.status(204).end();
    }),
  );

  return router;
}
