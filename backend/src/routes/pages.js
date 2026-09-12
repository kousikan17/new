const express = require("express");
const { callGet, callPost } = require("../lib/appsScript");
const { getToken, requireToken } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

// GET / — public: only active page sections. With a bearer token, returns
// every page key (including inactive ones) for the admin editor.
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const token = getToken(req);
    if (token) {
      const data = await callPost("getPagesAdmin", {}, token);
      return res.json(data);
    }
    const data = await callGet("getPages");
    res.json(data);
  })
);

router.put(
  "/:id",
  requireToken,
  asyncHandler(async (req, res) => {
    const data = await callPost("updatePage", { id: req.params.id, ...req.body }, req.adminToken);
    res.json(data);
  })
);

module.exports = router;
