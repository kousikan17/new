const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { supabase } = require("../lib/supabase");
const { requireToken, requireSuperAdmin } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET;

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const email = String(req.body.email || "").trim().toLowerCase();
    const { password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password required." });
    }

    const { data: admin, error } = await supabase
      .from('admins')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !admin || !admin.active) {
      return res.status(401).json({ success: false, message: "Invalid credentials or account inactive." });
    }

    const validPassword = await bcrypt.compare(password, admin.password_hash);
    if (!validPassword) {
      return res.status(401).json({ success: false, message: "Invalid credentials." });
    }

    await supabase.from('admins').update({ last_login: new Date().toISOString() }).eq('id', admin.id);

    const token = jwt.sign({ id: admin.id, role: admin.role, email: admin.email }, JWT_SECRET, { expiresIn: '1d' });

    res.json({
      success: true,
      data: {
        token,
        admin: { id: admin.id, email: admin.email, name: admin.name, role: admin.role }
      }
    });
  })
);

router.post(
  "/create-initial-admin",
  asyncHandler(async (req, res) => {
    const { name, password } = req.body;
    const email = String(req.body.email || "").trim().toLowerCase();

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "Name, email, and password required." });
    }

    const { count, error: countError } = await supabase.from('admins').select('*', { count: 'exact', head: true });
    
    if (countError) {
      return res.status(500).json({ success: false, message: "Database error checking admins." });
    }

    if (count > 0) {
      return res.status(403).json({ success: false, message: "Admins already exist. Use normal login." });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const { data: newAdmin, error: insertError } = await supabase
      .from('admins')
      .insert({
        name,
        email,
        password_hash,
        role: 'SUPER_ADMIN'
      })
      .select()
      .single();

    if (insertError) {
      return res.status(500).json({ success: false, message: "Failed to create initial admin." });
    }

    const token = jwt.sign({ id: newAdmin.id, role: newAdmin.role, email: newAdmin.email }, JWT_SECRET, { expiresIn: '1d' });

    res.json({
      success: true,
      data: {
        token,
        admin: { id: newAdmin.id, email: newAdmin.email, name: newAdmin.name, role: newAdmin.role }
      }
    });
  })
);

router.get(
  "/me",
  asyncHandler(async (req, res) => {
    // Manually parse token to avoid 401 network errors in browser console
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : null;
    
    if (!token) {
      return res.json({ success: false, message: "Not authorized. Please log in." });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return res.json({ success: false, message: "Invalid or expired token." });
    }

    const { data: admin, error } = await supabase
      .from('admins')
      .select('id, name, email, role, active, last_login, created_at')
      .eq('id', decoded.id)
      .single();

    if (error || !admin || !admin.active) {
      return res.json({ success: false, message: "Admin not found or inactive." });
    }

    res.json({
      success: true,
      data: {
        admin
      }
    });
  })
);

module.exports = router;
