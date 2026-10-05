const express = require("express");
const multer = require("multer");
const { supabase } = require("../lib/supabase");
const { requireToken } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");
const crypto = require("crypto");

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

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

    const category = String(req.body.category || "gallery").replace(/[^a-zA-Z0-9_-]/g, "");
    
    const extMap = {
      "image/jpeg": "jpg",
      "image/jpg": "jpg",
      "image/png": "png",
      "image/webp": "webp"
    };
    const extension = extMap[req.file.mimetype] || "bin";
    const fileName = `${category}/${crypto.randomBytes(16).toString('hex')}.${extension}`;

    const { data, error } = await supabase
      .storage
      .from('ctug-media')
      .upload(fileName, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: false
      });

    if (error) {
      return res.status(500).json({ success: false, message: "Failed to upload to storage: " + error.message });
    }

    const { data: publicUrlData } = supabase.storage.from('ctug-media').getPublicUrl(fileName);

    res.json({
      success: true,
      data: {
        id: fileName, // Using path as ID for simplicity
        url: publicUrlData.publicUrl
      }
    });
  })
);

router.delete(
  "/:fileId",
  requireToken,
  asyncHandler(async (req, res) => {
    // fileId could be path like "gallery/1234.jpg", but express router treats slashes as path segments.
    // However, if frontend sends it urlencoded it might work, or maybe pass in body.
    // The previous implementation used :fileId. Let's see if we can decode it.
    const fileId = decodeURIComponent(req.params.fileId);
    
    const { data, error } = await supabase
      .storage
      .from('ctug-media')
      .remove([fileId]);

    if (error) {
      return res.status(500).json({ success: false, message: "Failed to delete from storage" });
    }
    
    res.json({ success: true, message: "Image deleted" });
  })
);

// We need a POST to delete because React might send it in body or we might need it if URL encoding fails
router.post(
  "/delete",
  requireToken,
  asyncHandler(async (req, res) => {
    const { fileId } = req.body;
    if (!fileId) return res.status(400).json({ success: false, message: "No fileId provided" });
    
    // Extract path from public URL if full URL is sent
    let path = fileId;
    if (fileId.startsWith("http")) {
      const parts = fileId.split("/ctug-media/");
      if (parts.length === 2) {
        path = parts[1];
      }
    }
    
    const { error } = await supabase
      .storage
      .from('ctug-media')
      .remove([path]);

    if (error) {
      return res.status(500).json({ success: false, message: "Failed to delete from storage" });
    }
    
    res.json({ success: true, message: "Image deleted" });
  })
);

module.exports = router;
