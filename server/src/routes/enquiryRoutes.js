import __ihImport0 from "../services/activityNotifications.js";
import __ihImport1 from "express";
import __ihImport2 from "../middlewares/authMiddleware.js";
import c from "../controllers/enquiryController.js";
import __ihImport4 from "../controllers/notificationController.js";
let __ihExport;
const {activity}=__ihImport0;
const router=__ihImport1.Router();const {protect}=__ihImport2;const limits=new Map();function limit(req,res,next){const now=Date.now();for(const [k,v] of limits)if(v.until<now)limits.delete(k);const key=req.user?.id||req.ip;const v=limits.get(key)||{count:0,until:now+600000};v.count++;limits.set(key,v);if(v.count>8)return res.status(429).json({success:false,message:'Too many enquiries. Try again later.'});next();}router.post('/public',limit,c.create);router.get('/mine',protect,c.mine);router.get('/notifications',protect,__ihImport4.mine);router.post('/mine',protect,limit,c.create);router.post('/mine/:id/reply',protect,limit,activity('ENQUIRY_REPLY'),c.reply);const inbox=__ihImport4;router.get('/notifications/unread',protect,inbox.unread);router.patch('/notifications/read-all',protect,inbox.markAllRead);router.patch('/notifications/:id/read',protect,inbox.markRead);__ihExport=router;

export default __ihExport;
export { __ihExport as "module.exports" };
