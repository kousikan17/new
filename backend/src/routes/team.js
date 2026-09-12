const resourceRouter = require("./resourceRouter");

module.exports = resourceRouter({
  listAction: "listTeam",
  publicAction: "getTeam",
  createAction: "createTeam",
  updateAction: "updateTeam",
  deleteAction: "deleteTeam",
});
