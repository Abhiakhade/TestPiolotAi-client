export function notFoundHandler(req, res) {
  res
    .status(404)
    .json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  console.error("[Server Error]:", err.stack || err.message || err);

  if (err.code === 11000) {
    return res
      .status(409)
      .json({ message: "An account with that email already exists" });
  }

  const statusCode = err.statusCode || 500;
  const message =
    process.env.NODE_ENV === "production" && statusCode === 500
      ? "Internal server error"
      : err.message || "Internal server error";

  return res.status(statusCode).json({ message });
}
