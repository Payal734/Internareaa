const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'Admin') {
    return next();
  }
  return res.status(403).json({ success: false, message: 'Access denied. Admin only.' });
};

const roleAccess = (...roles) => {
  return (req, res, next) => {
    if (req.user && roles.includes(req.user.role)) {
      return next();
    }
    return res.status(403).json({ success: false, message: `Access denied. Allowed roles: ${roles.join(', ')}` });
  };
};

module.exports = { adminOnly, roleAccess };
