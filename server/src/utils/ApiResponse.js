let __ihExport;
// Keep the existing JSON contract. Optional extra fields remain top-level.
class ApiResponse {
  constructor(data, extras = {}) {
    this.success = true;
    if (data !== undefined) this.data = data;
    Object.assign(this, extras);
  }
}
__ihExport = ApiResponse;

export default __ihExport;
export { __ihExport as "module.exports" };
