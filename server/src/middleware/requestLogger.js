// middleware/requestLogger.js
// ---------------------------------------------------------------
// Prints one line per request, e.g.
//   POST /api/applications 201 12ms
// When debugging, this is the first thing to look at:
// did the request reach the server? What status came back? How slow?
// ---------------------------------------------------------------
export function requestLogger(req, res, next) {
  const start = Date.now();

  // 'finish' fires after the response has been sent
  res.on('finish', () => {
    const ms = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`);
  });

  next();
}
