class HttpError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

const notFound = (what) => new HttpError(`${what} not found`, 404);

// Express 5 forwards rejected promises from handlers to this middleware.
// Express knows an error handler by its four parameters, so `_next` stays
// even though it is unused.
function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) {
    console.error(err);
    // Never let the CDN keep a server error for a cached route.
    res.set("Cache-Control", "no-store");
  }
  res.status(statusCode).json({
    success: false,
    message:
      statusCode >= 500 && process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message,
  });
}

module.exports = { HttpError, notFound, errorHandler };
