const express = require("express");
const { callPost } = require("../lib/appsScript");
const { requireToken } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

// Registration flow, preserved exactly: React -> Express -> Apps Script ->
// the single Registrations tab. success:false is returned as normal JSON
// (not an HTTP error) so the frontend can show the specific "already
// registered" message rather than a generic failure.
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = await callPost("register", req.body);
    res.json(data);
  })
);

router.get(
  "/summary",
  requireToken,
  asyncHandler(async (req, res) => {
    const data = await callPost("getRegistrationSummary", {}, req.adminToken);
    res.json(data);
  })
);

module.exports = router;
