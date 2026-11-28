import __ihImport0 from "../services/activityNotifications.js";
import express from "express";
import mongoose from "mongoose";
import __ihImport3 from "../middlewares/authMiddleware.js";
import __ihImport4 from "../middlewares/roleMiddleware.js";
import adminCtrl from "../controllers/adminController.js";
import reportCtrl from "../controllers/reportController.js";
import notificationCtrl from "../controllers/notificationController.js";
import enquiryCtrl from "../controllers/enquiryController.js";
import settingsCtrl from "../controllers/settingsController.js";
import DietAssignment from "../models/DietAssignment.js";
import accountHistory from "../controllers/adminAccountHistoryController.js";
import __ihImport12 from "../controllers/attendanceAdminController.js";
import salary from "../controllers/salaryController.js";
import __ihImport14 from "../controllers/paymentReceiptController.js";
import selfProfile from "../controllers/adminSelfProfileController.js";
import messages from "../controllers/messageController.js";
let __ihExport;
const {activity}=__ihImport0;


const router = express.Router();

const { protect } = __ihImport3;
const { authorize } = __ihImport4;







// Check whether each controller exists before registering a route.
// Missing controllers return an informative error instead of crashing Express.
const controller = (name) => {
  if (typeof adminCtrl[name] === "function") {
    return adminCtrl[name];
  }

  console.error(`[ADMIN ROUTES] Missing controller: ${name}`);

  return (req, res) => {
    res.status(501).json({
      success: false,
      message: `Admin feature "${name}" is not implemented yet.`,
    });
  };
};

router.use(protect);
router.use(authorize(["ADMIN"]));

// Dashboard
router.get("/dashboard", controller("getDashboard"));

router.get("/people/:id",accountHistory.get);
router.get("/approval-alerts",accountHistory.approvalAlerts);

// Members
router.patch("/members/:id/status", activity('STATUS_MEMBER'),controller("changeAccountStatus"));
router.patch("/trainers/:id/status", activity('STATUS_TRAINER'),controller("changeAccountStatus"));
router.get("/members", controller("getMembers"));
router.get("/members/stats", controller("getMemberStats"));
router.get("/members/details", controller("getMemberDetails"));
router.get("/members/:id", controller("getMemberById"));
router.patch("/members/:id", activity('MEMBER_EDIT'),controller("updateMember"));
router.delete("/members/:id", activity('ARCHIVE_MEMBER'),controller("deleteMember"));

// Trainers
router.post("/assign-trainer", activity('ASSIGN_TRAINER'),controller("assignTrainer"));
router.post("/unassign-trainer", activity('UNASSIGN_TRAINER'),controller("unassignTrainer"));
router.post("/trainers", activity('INVITE'),controller("createTrainer"));
router.get("/trainers", controller("getTrainers"));
router.patch("/trainers/:id", activity('TRAINER_EDIT'),controller("updateTrainer"));
router.delete("/trainers/:id", activity('ARCHIVE_TRAINER'),controller("deleteTrainer"));
router.post("/trainers/:id/resend-invitation", activity("INVITE_RESEND"),controller("resendTrainerInvitation"));

// Approvals
router.get("/approvals", controller("getPendingApprovals"));
router.patch("/approvals/:id/approve", activity('APPROVE'),controller("approveRegistration"));
router.patch("/approvals/:id/reject", activity('REJECT'),controller("rejectRegistration"));

router.get("/memberships", controller("getMemberships"));
router.patch("/memberships/:id/cancel", activity('MEMBERSHIP_CANCEL'),controller("cancelMembership"));
// Membership Plans
router.get("/membership-plans", controller("getMembershipPlans"));
router.post("/membership-plans", activity('PLAN_CREATE'),controller("createMembershipPlan"));
router.patch("/membership-plans/:id", activity('PLAN_EDIT'),controller("updateMembershipPlan"));
router.delete("/membership-plans/:id", activity('PLAN_DELETE'),controller("deleteMembershipPlan"));
router.post("/assign-membership", activity('MEMBERSHIP'),controller("assignMembership"));

// Workouts
router.get("/workouts", controller("getWorkouts"));
router.post("/workouts", activity('WORKOUT_CREATE'),controller("createWorkout"));
router.patch("/workouts/:id", activity('WORKOUT_EDIT'),controller("updateWorkout"));
router.delete("/workouts/:id", activity('WORKOUT_DELETE'),controller("deleteWorkout"));
router.post("/assign-workout", activity('WORKOUT_ASSIGN'),controller("assignWorkout"));

// Diet Plans
router.get("/diet-plans", controller("getDietPlans"));
router.post("/diet-plans", activity('DIET_CREATE'),controller("createDietPlan"));
router.patch("/diet-plans/:id", activity('DIET_EDIT'),controller("updateDietPlan"));
router.delete("/diet-plans/:id", activity('DIET_DELETE'),controller("deleteDietPlan"));

// Diet Assignments
router.get("/diet-assignments", async (req, res, next) => {
  try {
    const { dietPlanId } = req.query;
    const filter = {};

    if (dietPlanId) {
      if (!mongoose.isValidObjectId(dietPlanId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid diet plan ID.",
        });
      }

      filter.dietPlan = dietPlanId;
    }

    const assignments = await DietAssignment.find(filter)
      .populate("member", "name email role approvalStatus")
      .populate("dietPlan", "name goal")
      .populate("assignedBy", "name email")
      .sort({ assignmentDate: -1 })
      .lean();

    return res.json({
      success: true,
      data: assignments,
    });
  } catch (error) {
    next(error);
  }
});

router.post("/assign-diet", activity('DIET_ASSIGN'),controller("assignDietPlan"));
router.post("/unassign-diet", activity('DIET_UNASSIGN'),controller("unassignDietPlan"));

// Attendance
router.get("/attendance", __ihImport12.list);
router.get("/attendance/people", __ihImport12.people);
router.post("/attendance", activity('ATTENDANCE'),__ihImport12.mark);

router.get("/salaries", salary.list);
router.post("/salaries", activity('SALARY_CREATE'),salary.create);
router.post("/salaries/:id/payments", activity('SALARY_PAY'),salary.pay);
router.get("/salaries/:id/pdf", salary.pdf);

// Payments
router.get("/payments/:id/receipt", __ihImport14.download);
router.get("/payments/balances", controller("getPaymentBalances"));
router.get("/payments", controller("getPayments"));
router.post("/payments", activity('PAYMENT'),controller("recordPayment"));

// Reports
router.get('/reports', reportCtrl.reports);
router.post('/reports/expenses', activity('EXPENSE'),reportCtrl.expense);

// Notifications
router.get('/notifications', notificationCtrl.notifications);
router.post('/notifications', notificationCtrl.notify);
router.get('/notifications/recipients', notificationCtrl.recipients);
router.get('/notifications/reminders', notificationCtrl.reminders);

// Enquiries
router.get('/enquiries', enquiryCtrl.enquiries);
router.patch('/enquiries/:id', activity('ENQUIRY_UPDATE'),enquiryCtrl.enquiry);

// Settings
router.get('/settings', settingsCtrl.settings);
router.patch('/settings', activity('SETTINGS'),settingsCtrl.saveSettings);


router.get('/profile',selfProfile.get);
router.patch('/profile',selfProfile.update);

router.get('/messages',messages.contacts);
router.get('/messages/unread',messages.unread);
router.get('/messages/:peer',messages.list);
router.patch('/messages/:peer/read',messages.read);
router.post('/messages/:peer',messages.send);
__ihExport = router;

export default __ihExport;
export { __ihExport as "module.exports" };
