const { supabase } = require("./supabase");

async function logAdminAction(req, action, entity, entity_id, details = null) {
  if (!req.admin || !req.admin.id) return;
  
  try {
    await supabase.from("audit_log").insert({
      admin_id: req.admin.id,
      action,
      entity,
      entity_id,
      details
    });
  } catch (error) {
    console.error("Failed to log audit action:", error);
  }
}

module.exports = { logAdminAction };