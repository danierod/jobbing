import { Router } from "express";
import { InterviewService } from "../services/InterviewService";
import { asyncHandler } from "../http/errors";

export function interviewRoutes(interviews: InterviewService) {
  const router = Router();

  router.patch(
    "/:id",
    asyncHandler(async (req, res) => {
      res.json(await interviews.update(req.params.id, req.body ?? {}));
    }),
  );

  router.delete(
    "/:id",
    asyncHandler(async (req, res) => {
      await interviews.remove(req.params.id);
      res.status(204).end();
    }),
  );

  return router;
}
