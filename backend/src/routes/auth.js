const express = require("express");
const { callPost } = require("../lib/appsScript");
const { requireToken } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const data = await callPost("adminLogin", req.body);
    res.json(data);
  })
);

router.post(
  "/create-initial-admin",
  asyncHandler(async (req, res) => {
    const data = await callPost("createInitialAdmin", req.body);
    res.json(data);
  })
);

router.get(
  "/me",
  requireToken,
  asyncHandler(async (req, res) => {
    const data = await callPost("getMe", {}, req.adminToken);
    res.json(data);
  })
);

module.exports = router;
