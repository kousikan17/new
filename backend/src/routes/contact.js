const express = require("express");
const { callPost } = require("../lib/appsScript");
const { requireToken } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = await callPost("submitContact", req.body);
    res.json(data);
  })
);

router.get(
  "/",
  requireToken,
  asyncHandler(async (req, res) => {
    const data = await callPost("getContactMessages", {}, req.adminToken);
    res.json(data);
  })
);

router.put(
  "/:id/read",
  requireToken,
  asyncHandler(async (req, res) => {
    const isRead = req.body.isRead !== undefined ? req.body.isRead : true;
    const data = await callPost("markContactMessage", { id: req.params.id, isRead }, req.adminToken);
    res.json(data);
  })
);

router.delete(
  "/:id",
  requireToken,
  asyncHandler(async (req, res) => {
    const data = await callPost("deleteContactMessage", { id: req.params.id }, req.adminToken);
    res.json(data);
  })
);

module.exports = router;
