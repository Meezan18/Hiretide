// utils/httpError.js
// ---------------------------------------------------------------
// An Error that also carries an HTTP status code.
// Route code can simply `throw new HttpError(404, 'Not found')`
// and the error handler (middleware/errorHandler.js) turns it
// into a proper JSON response.
// ---------------------------------------------------------------
export class HttpError extends Error {
  /**
   * @param {number} status   HTTP status code, e.g. 400, 401, 404, 409
   * @param {string} message  Human-readable message sent to the client
   * @param {unknown} [details] Optional extra info (e.g. which fields failed validation)
   */
  constructor(status, message, details) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.details = details;
  }
}
