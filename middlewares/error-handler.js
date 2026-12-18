function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const message = status >= 500 ? 'Internal Server Error' : err.message;
  if (status >= 500) console.error(err.stack || err);

  if (req.originalUrl.startsWith('/api/')) {
    return res.status(status).json({
      error: err.name || (status === 404 ? 'NotFound' : 'Error'),
      message,
      ...(err.details ? { details: err.details } : {})
    });
  }

  res.status(status).render('error', {
    title: `Error ${status}`,
    status,
    message,
    details: err.details || null
  });
}
module.exports = errorHandler;