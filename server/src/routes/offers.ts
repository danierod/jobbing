import { Router } from "express";
import { OfferService } from "../services/OfferService";
import { asyncHandler } from "../http/errors";

export function offerRoutes(offers: OfferService) {
  const router = Router();

  router.get(
    "/",
    asyncHandler(async (_req, res) => {
      res.json(await offers.list());
    }),
  );

  router.delete(
    "/:id",
    asyncHandler(async (req, res) => {
      await offers.remove(req.params.id);
      res.status(204).end();
    }),
  );

  return router;
}
