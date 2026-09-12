const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const eventsRouter = require("./routes/events");
const teamRouter = require("./routes/team");
const activitiesRouter = require("./routes/activities");
const achievementsRouter = require("./routes/achievements");
const galleryRouter = require("./routes/gallery");
const pagesRouter = require("./routes/pages");
const uploadsRouter = require("./routes/uploads");
const contactRouter = require("./routes/contact");
const registrationsRouter = require("./routes/registrations");
const authRouter = require("./routes/auth");
const dashboardRouter = require("./routes/dashboard");

const app = express();

app.use(helmet());

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173").split(",").map((o) => o.trim());
app.use(cors({ origin: allowedOrigins }));

// Uploads carry multipart bodies handled by multer inside routes/uploads.js —
// only JSON routes need the body parser.
app.use(express.json({ limit: "1mb" }));

// Every response here reflects live Sheet/Drive state that an admin action
// may have just changed — without this, browsers can serve a stale cached
// GET on the very next page load after an edit, making the CMS look broken.
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

const apiLimiter = rateLimit({ windowMs: 60 * 1000, max: 120, standardHeaders: true, legacyHeaders: false });
app.use("/api", apiLimiter);

app.get("/api/health", (req, res) => res.json({ success: true, message: "CTUG backend is running." }));

app.use("/api/events", eventsRouter);
app.use("/api/team", teamRouter);
app.use("/api/activities", activitiesRouter);
app.use("/api/achievements", achievementsRouter);
app.use("/api/gallery", galleryRouter);
app.use("/api/pages", pagesRouter);
app.use("/api/uploads", uploadsRouter);
app.use("/api/contact", contactRouter);
app.use("/api/registrations", registrationsRouter);
app.use("/api/auth", authRouter);
app.use("/api/dashboard", dashboardRouter);

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Not found." });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, message: "Request failed. Please try again later." });
});

module.exports = app;
