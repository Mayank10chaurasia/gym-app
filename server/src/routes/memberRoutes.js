import __ihImport0 from "../services/activityNotifications.js";
import __ihImport1 from "express";
import __ihImport2 from "../middlewares/authMiddleware.js";
import __ihImport3 from "../middlewares/roleMiddleware.js";
import c from "../controllers/memberController.js";
import receipts from "../controllers/paymentReceiptController.js";
import messages from "../controllers/messageController.js";
import calculators from "../controllers/calculatorController.js";
let __ihExport;
const {activity}=__ihImport0;
const router=__ihImport1.Router();
const {protect}=__ihImport2;
const {authorize}=__ihImport3;


router.use(protect,authorize(['MEMBER']));
router.get('/dashboard',c.getMemberDashboard);
router.get('/profile',c.getMemberProfile);
router.patch('/profile',activity('PROFILE'),c.updateProfile);
router.get('/trainer',c.getTrainer);
router.get('/workouts',c.getWorkouts);
router.post('/workouts/completion',activity('WORKOUT_COMPLETE'),c.completeExercise);
router.get('/diet-plans',c.getDietPlans);
router.get('/attendance',c.getAttendance);
router.get('/progress',c.getProgress);
router.get('/memberships',c.getMemberships);
router.get('/payments',receipts.history);
router.get('/payments/:id/receipt',receipts.download);


router.get('/messages',messages.contacts);
router.get('/messages/unread',messages.unread);
router.get('/messages/:peer',messages.list);
router.patch('/messages/:peer/read',messages.read);
router.post('/messages/:peer',messages.send);
router.post('/calculators/estimate',calculators.calculate);
router.get('/calculators',calculators.history);
router.post('/calculators',calculators.save);
router.delete('/calculators/:id',calculators.remove);
__ihExport=router;

export default __ihExport;
export { __ihExport as "module.exports" };
