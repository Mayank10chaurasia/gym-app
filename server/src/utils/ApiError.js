let __ihExport;
class ApiError extends Error {
  constructor(statusCode, message, details = {}) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.details = details;
  }
}
__ihExport = ApiError;

export default __ihExport;
export { __ihExport as "module.exports" };
