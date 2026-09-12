// Express holds no session state and no admin secret of its own — Apps
// Script's requireAdmin_() (signed against ADMIN_TOKEN_SECRET, which never
// leaves the Apps Script environment) is the single source of truth for
// whether a token is valid. This middleware only fails fast when a token is
// missing entirely, saving a round trip for requests that could never
// succeed; every present token is still re-verified server-side by Apps
// Script on the actual action call.

function getToken(req) {
  const header = req.headers.authorization || "";
  const bearer = header.startsWith("Bearer ") ? header.slice(7).trim() : null;
  return bearer || req.body?.token || null;
}

function requireToken(req, res, next) {
  const token = getToken(req);
  if (!token) {
    return res.status(401).json({ success: false, message: "Not authorized. Please log in again." });
  }
  req.adminToken = token;
  next();
}

module.exports = { getToken, requireToken };
