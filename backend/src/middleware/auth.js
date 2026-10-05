const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET;

function getToken(req) {
  const header = req.headers.authorization || "";
  const bearer = header.startsWith("Bearer ") ? header.slice(7).trim() : null;
  return bearer || req.body?.token || null;
}

function requireToken(req, res, next) {
  const token = getToken(req);
  if (!token) {
    return res.status(401).json({ success: false, message: "Not authorized. Please log in." });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.admin = decoded; // { id, role, email }
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Invalid or expired token." });
  }
}

function optionalAuth(req, res, next) {
  const token = getToken(req);
  if (!token) {
    req.admin = null;
    return next();
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.admin = decoded;
  } catch (err) {
    req.admin = null;
  }
  next();
}

function requireSuperAdmin(req, res, next) {
  requireToken(req, res, () => {
    if (req.admin && req.admin.role === 'SUPER_ADMIN') {
      next();
    } else {
      res.status(403).json({ success: false, message: "Forbidden. Super Admin required." });
    }
  });
}

module.exports = { getToken, requireToken, requireSuperAdmin, optionalAuth };
