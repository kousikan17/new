const resourceRouter = require("./resourceRouter");

module.exports = resourceRouter({
  listAction: "listAchievements",
  publicAction: "getAchievements",
  createAction: "createAchievement",
  updateAction: "updateAchievement",
  deleteAction: "deleteAchievement",
});
