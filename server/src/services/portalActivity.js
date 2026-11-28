import WorkoutAssignment from "../models/WorkoutAssignment.js";
import DietAssignment from "../models/DietAssignment.js";
import Progress from "../models/Progress.js";
import Notification from "../models/Notification.js";
import WorkoutCompletion from "../models/WorkoutCompletion.js";
let __ihExport;





async function portalActivity(user, memberIds) {
  const trainer = user.role === 'TRAINER',
    base = trainer ? '/trainer' : '/member',
    filter = {
      member: trainer ? {
        $in: memberIds
      } : user._id
    };
  const [workouts, diets, progress, notifications, completed] = await Promise.all([WorkoutAssignment.find(filter).populate('workout', 'name').populate('member', 'name').sort({
    assignmentDate: -1
  }).limit(5).lean(), DietAssignment.find(filter).populate('dietPlan', 'name').populate('member', 'name').sort({
    assignmentDate: -1
  }).limit(5).lean(), Progress.find(filter).populate('member', 'name').sort({
    createdAt: -1
  }).limit(5).lean(), Notification.find({
    recipient: user._id,
    inApp: {
      $ne: false
    }
  }).select('title createdAt').sort({
    createdAt: -1
  }).limit(5).lean(), WorkoutCompletion.find(filter).populate('member', 'name').sort({
    createdAt: -1
  }).limit(5).lean()]);
  const detail = (name, member) => [name, trainer ? member?.name : null].filter(Boolean).join(' · ');
  return [...workouts.filter(a => a.workout).map(a => ({
    id: `workout-${a._id}`,
    title: 'Workout assigned',
    detail: detail(a.workout.name, a.member),
    at: a.assignmentDate,
    to: base + (trainer ? '/members' : '/workouts'),
    type: 'workout'
  })), ...diets.filter(a => a.dietPlan).map(a => ({
    id: `diet-${a._id}`,
    title: 'Diet plan assigned',
    detail: detail(a.dietPlan.name, a.member),
    at: a.assignmentDate,
    to: base + (trainer ? '/members' : '/diet-plans'),
    type: 'diet'
  })), ...progress.map(a => ({
    id: `progress-${a._id}`,
    title: 'Progress recorded',
    detail: detail(a.weight == null ? 'Measurement update' : `${a.weight} kg`, a.member),
    at: a.createdAt,
    to: base + '/progress',
    type: 'progress'
  })), ...notifications.map(a => ({
    id: `note-${a._id}`,
    title: 'Notification received',
    detail: a.title,
    at: a.createdAt,
    to: base + '/notifications',
    type: 'notification'
  })), ...completed.map(a => ({
    id: `completion-${a._id}`,
    title: 'Daily workout completed',
    detail: detail(a.day, a.member),
    at: a.createdAt,
    to: base + (trainer ? '/members' : '/workouts'),
    type: 'workout'
  }))].filter(a => a.at).sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 8);
}
__ihExport = portalActivity;

export default __ihExport;
export { __ihExport as "module.exports" };
