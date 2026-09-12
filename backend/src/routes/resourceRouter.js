const express = require("express");
const { callGet, callPost } = require("../lib/appsScript");
const { getToken, requireToken } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

/**
 * Events/Team/Activities/Achievements/Gallery all follow the same shape:
 * list (public = active-only via doGet, admin = everything via doPost),
 * create/update/delete (admin-only). This factory avoids repeating the same
 * five routes five times.
 */
function resourceRouter({ listAction, publicAction, createAction, updateAction, deleteAction, supportsCategory = false }) {
  const router = express.Router();

  // GET / — public: only active/published content. With a bearer token,
  // returns everything (including drafts/inactive) for the admin table.
  router.get(
    "/",
    asyncHandler(async (req, res) => {
      const token = getToken(req);
      if (token) {
        const data = await callPost(listAction, {}, token);
        return res.json(data);
      }
      const params = supportsCategory && req.query.category ? { category: req.query.category } : {};
      const data = await callGet(publicAction, params);
      res.json(data);
    })
  );

  router.post(
    "/",
    requireToken,
    asyncHandler(async (req, res) => {
      const data = await callPost(createAction, req.body, req.adminToken);
      res.json(data);
    })
  );

  router.put(
    "/:id",
    requireToken,
    asyncHandler(async (req, res) => {
      const data = await callPost(updateAction, { id: req.params.id, ...req.body }, req.adminToken);
      res.json(data);
    })
  );

  router.delete(
    "/:id",
    requireToken,
    asyncHandler(async (req, res) => {
      const data = await callPost(deleteAction, { id: req.params.id }, req.adminToken);
      res.json(data);
    })
  );

  return router;
}

module.exports = resourceRouter;
