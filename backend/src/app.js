const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const eventsRouter = require("./routes/events");
const eventCategoriesRouter = require("./routes/eventCategories");
const facultyRouter = require("./routes/faculty");
const officeBearersRouter = require("./routes/office-bearers");
const activitiesRouter = require("./routes/activities");
const achievementsRouter = require("./routes/achievements");
const galleryRouter = require("./routes/gallery");
const pagesRouter = require("./routes/pages");
const uploadsRouter = require("./routes/uploads");
const contactRouter = require("./routes/contact");
const registrationsRouter = require("./routes/registrations");
const authRouter = require("./routes/auth");
const dashboardRouter = require("./routes/dashboard");
const teamsRouter = require("./routes/teams");
const parentEventsRouter = require("./routes/parent-events");

const app = express();

app.use(helmet());

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173").split(",").map((o) => o.trim());
app.use(cors({ origin: allowedOrigins }));

app.use(express.json({ limit: "1mb" }));

app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

const apiLimiter = rateLimit({ windowMs: 60 * 1000, max: 120, standardHeaders: true, legacyHeaders: false });
app.use("/api", apiLimiter);

const { auditLogMiddleware } = require("./middleware/audit");
app.use("/api", auditLogMiddleware());

app.get("/api/health", (req, res) => res.json({ success: true, message: "CTUG backend is running." }));

app.use("/api/events", eventsRouter);
app.use("/api/event-categories", eventCategoriesRouter);
app.use("/api/faculty", facultyRouter);
app.use("/api/office-bearers", officeBearersRouter);
app.use("/api/activities", activitiesRouter);
app.use("/api/achievements", achievementsRouter);
app.use("/api/gallery", galleryRouter);
app.use("/api/pages", pagesRouter);
app.use("/api/uploads", uploadsRouter);
app.use("/api/contact", contactRouter);
app.use("/api/registrations", registrationsRouter);
app.use("/api/auth", authRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/teams", teamsRouter);
app.use("/api/parent-events", parentEventsRouter);

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Not found." });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, message: "Request failed. Please try again later." });
});

module.exports = app;
