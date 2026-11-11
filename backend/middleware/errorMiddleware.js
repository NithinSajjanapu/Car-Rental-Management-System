const errorMiddleware = (err, req, res, next) => {
  console.error(err);

  const isDatabaseUnavailable =
    err.name === "MongoServerSelectionError" ||
    err.name === "MongoNetworkError" ||
    err.name === "MongooseServerSelectionError";

  res.status(isDatabaseUnavailable ? 503 : err.statusCode || 500).json({
    success: false,
    message: isDatabaseUnavailable
      ? "Database is temporarily unavailable. Please try again shortly."
      : err.message || "Internal Server Error",
  });
};

module.exports = errorMiddleware;
