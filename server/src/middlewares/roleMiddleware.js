let __ihExport;
// server/src/middlewares/roleMiddleware.js

/**
 * Role based authorization middleware.
 * Usage: authorize(['ADMIN', 'TRAINER'])
 */
const authorize = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401);
      return next(new Error('User not attached to request'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      res.status(403);
      return next(new Error('Forbidden – insufficient role'));
    }
    next();
  };
};

__ihExport = { authorize };

export default __ihExport;
export { __ihExport as "module.exports" };
