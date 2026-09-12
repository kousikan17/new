const express = require("express");
const resourceRouter = require("./resourceRouter");
const { callGet } = require("../lib/appsScript");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.use(
  "/",
  resourceRouter({
    listAction: "listEvents",
    publicAction: "getEvents",
    createAction: "createEvent",
    updateAction: "updateEvent",
    deleteAction: "deleteEvent",
    supportsCategory: true,
  })
);

// Single-event lookup by slug or id, used by the public Event Details page.
// Placed after the resourceRouter's own "/" so it only catches "/:slugOrId".
router.get(
  "/:slugOrId",
  asyncHandler(async (req, res) => {
    const data = await callGet("getEvent", { slug: req.params.slugOrId, id: req.params.slugOrId });
    res.json(data);
  })
);

module.exports = router;
