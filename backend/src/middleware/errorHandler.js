function errorHandler(err, req, res, next) {
  const status = err.statusCode || 500;
  const message = err.message || "Error interno del servidor";

  if (status >= 500) {
    console.error(err);
  }

  res.status(status).json({
    ok: false,
    error: message,
    ...(err.details ? { details: err.details } : {}),
  });
}

function createHttpError(statusCode, message, details) {
  const error = new Error(message);
  error.statusCode = statusCode;
  if (details) error.details = details;
  return error;
}

module.exports = { errorHandler, createHttpError };
