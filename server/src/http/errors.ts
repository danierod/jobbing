export class HttpError extends Error {
  readonly status: number;
  readonly extras?: Record<string, unknown>;

  constructor(status: number, message: string, extras?: Record<string, unknown>) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.extras = extras;
  }
}

export function asyncHandler(
  fn: (req: import("express").Request, res: import("express").Response, next: import("express").NextFunction) => Promise<unknown>,
) {
  return (req: import("express").Request, res: import("express").Response, next: import("express").NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function errorHandler(
  err: unknown,
  _req: import("express").Request,
  res: import("express").Response,
  _next: import("express").NextFunction,
) {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message, ...err.extras });
    return;
  }
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
}
