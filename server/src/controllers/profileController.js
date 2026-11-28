import asyncHandler from "../utils/asyncHandler.js";
import User from "../models/User.js";
import MemberProfile from "../models/MemberProfile.js";
let __ihExport = {};



const safe = 'name email phone role trainerApplication';
const view = async req => ({
  user: await User.findById(req.user._id).select(safe).lean(),
  profile: req.user.role === 'MEMBER' ? await MemberProfile.findOne({
    user: req.user._id
  }).select('address dateOfBirth gender fitnessGoal preferences').lean() : null
});
__ihExport.getProfile = asyncHandler(async (req, res) => res.json({
  success: true,
  data: await view(req)
}));
__ihExport.updateProfile = asyncHandler(async (req, res) => {
  const b = req.body || {},
    user = {},
    profile = {};
  const check = (k, max, target) => {
    if (!Object.hasOwn(b, k)) return true;
    if (typeof b[k] !== 'string' || b[k].length > max) return false;
    target[k] = b[k].trim();
    return true;
  };
  if (!check('name', 100, user) || user.name === '' || !check('phone', 30, user) || user.phone && !/^[+0-9 ()-]{5,30}$/.test(user.phone)) return res.status(400).json({
    success: false,
    message: 'Invalid name or phone'
  });
  if (req.user.role === 'MEMBER') {
    if (!check('address', 300, profile) || !check('fitnessGoal', 500, profile) || !check('preferences', 500, profile)) return res.status(400).json({
      success: false,
      message: 'Invalid profile details'
    });
  }
  if (Object.keys(user).length) await User.updateOne({
    _id: req.user._id
  }, {
    $set: user
  }, {
    runValidators: true
  });
  if (Object.keys(profile).length) await MemberProfile.updateOne({
    user: req.user._id
  }, {
    $set: profile
  }, {
    upsert: true,
    runValidators: true
  });
  res.json({
    success: true,
    data: await view(req)
  });
});

export default __ihExport;
export { __ihExport as "module.exports" };
