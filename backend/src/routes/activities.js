const resourceRouter = require("./resourceRouter");

module.exports = resourceRouter({
  listAction: "listActivities",
  publicAction: "getActivities",
  createAction: "createActivity",
  updateAction: "updateActivity",
  deleteAction: "deleteActivity",
  supportsCategory: true,
});
