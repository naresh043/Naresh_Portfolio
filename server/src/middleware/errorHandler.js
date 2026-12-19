export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

export function errorHandler(err, _req, res, _next) {
  let status = err.statusCode || 500;
  let message = err.message || "Internal server error";

  if (err.name === "CastError") {
    status = 400;
    message = "Invalid identifier format";
  } else if (err.name === "ValidationError") {
    status = 400;
    message = "Validation failed";
  } else if (err.code === 11000) {
    status = 409;
    message = "A record with this unique identifier already exists.";
  } else if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Invalid JSON payload";
  } else if (err.type === "entity.too.large") {
    status = 413;
    message = "Request payload is too large";
  }

  if (status >= 500) {
    console.error("[API Error]", err);
    if (process.env.NODE_ENV === "production") {
      message = "Internal server error";
    }
  }

  res.status(status).json({ message });
}
