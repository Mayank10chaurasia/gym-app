import Attendance from "../models/Attendance.js";
import __ihImport1 from "../utils/dates.js";
import __ihImport2 from "./portalUtilities.js";
import wrap from "../utils/asyncHandler.js";
let __ihExport = {};

const {today,monthRange,dayRange} = __ihImport1;
const {ok,fail} = __ihImport2;

__ihExport.list = wrap(async(req,res) => {
  const range = req.query.date ? dayRange(req.query.date) : monthRange(req.query.month || today().slice(0,7));
  if (!range) return fail(res,400,'Invalid attendance date or month.');
  ok(res,await Attendance.find({member:req.user._id,date:range}).select('date status').sort({date:-1}).lean());
});

export default __ihExport;
export { __ihExport as "module.exports" };
