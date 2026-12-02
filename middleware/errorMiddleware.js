export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const status =
    err.statusCode ||
    (
      ['CastError', 'ValidationError'].includes(err.name)
        ? 400
        : 500
    );

  res.status(status).json({
    message:
      status >= 500
        ? 'Internal server error'
        : err.message
  });
}