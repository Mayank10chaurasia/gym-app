let __ihExport;
__ihExport = handler => (req, res, next) =>
  Promise.resolve().then(() => handler(req, res, next)).catch(next);

export default __ihExport;
export { __ihExport as "module.exports" };
