const express = require("express");
const multer = require("multer");
const { callPost } = require("../lib/appsScript");
const { requireToken } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB — mirrors the limit enforced again in Code.gs

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return cb(new Error("Only JPG, PNG, and WEBP images are allowed."));
    }
    cb(null, true);
  },
});

const router = express.Router();

const CATEGORIES = ["Events", "Team", "Activities", "Achievements", "Gallery"];

router.post(
  "/",
  requireToken,
  (req, res, next) => {
    upload.single("image")(req, res, (err) => {
      if (err) return res.status(400).json({ success: false, message: err.message });
      next();
    });
  },
  asyncHandler(async (req, res) => {
    if (!req.file) return res.status(400).json({ success: false, message: "No image file provided." });

    const category = CATEGORIES.includes(req.body.category) ? req.body.category : "Gallery";
    const base64Data = req.file.buffer.toString("base64");

    const data = await callPost(
      "uploadImage",
      { category, filename: req.file.originalname, mimeType: req.file.mimetype, base64Data },
      req.adminToken
    );
    res.json(data);
  })
);

router.delete(
  "/:fileId",
  requireToken,
  asyncHandler(async (req, res) => {
    const data = await callPost("deleteImage", { fileId: req.params.fileId }, req.adminToken);
    res.json(data);
  })
);

module.exports = router;
