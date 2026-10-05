const { logAdminAction } = require("../lib/audit");

function auditLogMiddleware() {
  return async (req, res, next) => {
    // We only want to log successful mutations (POST, PUT, DELETE)
    const method = req.method;
    if (method === "GET") {
      return next();
    }

    // Intercept res.json to log after success
    const originalJson = res.json;
    res.json = function(body) {
      if (res.statusCode >= 200 && res.statusCode < 300 && req.admin) {
        let action = "UPDATE";
        if (method === "POST") action = "CREATE";
        if (method === "DELETE") action = "DELETE";

        // Try to guess entity ID from params or body
        const entityId = req.params.id || body.data?.id || null;
        const entity = req.baseUrl.split("/").pop(); // e.g. "events"

        // Fire and forget
        logAdminAction(req, action, entity, entityId, { url: req.originalUrl, method }).catch(e => console.error("Audit error", e));
      }
      return originalJson.call(this, body);
    };

    next();
  };
}

module.exports = { auditLogMiddleware };