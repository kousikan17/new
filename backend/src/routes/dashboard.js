const express = require("express");
const { callPost } = require("../lib/appsScript");
const { requireToken } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.get(
  "/stats",
  requireToken,
  asyncHandler(async (req, res) => {
    const data = await callPost("getDashboardStats", {}, req.adminToken);
    res.json(data);
  })
);

module.exports = router;
