let __ihExport;
const today = () => new Date(Date.now() + 19800000).toISOString().slice(0, 10);
const validDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
const monthRange = value => {
  if (typeof value !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) return null;
  const start = new Date(value + '-01T00:00:00Z'), end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1);
  return {$gte:start,$lt:end};
};
const dayRange = value => validDate(value) ? {$gte:new Date(value),$lt:new Date(+new Date(value)+86400000)} : null;
__ihExport = {today,validDate,monthRange,dayRange};

export default __ihExport;
export { __ihExport as "module.exports" };
