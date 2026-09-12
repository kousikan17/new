const resourceRouter = require("./resourceRouter");

module.exports = resourceRouter({
  listAction: "listGallery",
  publicAction: "getGallery",
  createAction: "createGalleryItem",
  updateAction: "updateGalleryItem",
  deleteAction: "deleteGalleryItem",
  supportsCategory: true,
});
