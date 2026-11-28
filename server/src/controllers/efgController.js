import reports from "./reportController.js";
import notes from "./notificationController.js";
import enquiries from "./enquiryController.js";
import settings from "./settingsController.js";
let __ihExport;
// Compatibility only. Canonical feature controllers are registered in adminRoutes.




__ihExport={reports:reports.reports,expense:reports.expense,notifications:notes.notifications,notify:notes.notify,recipients:notes.recipients,reminders:notes.reminders,enquiries:enquiries.enquiries,enquiry:enquiries.enquiry,settings:settings.settings,saveSettings:settings.saveSettings};

export default __ihExport;
export { __ihExport as "module.exports" };
