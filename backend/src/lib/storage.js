const { supabase } = require("./supabase");

async function deleteStorageFile(fileUrl) {
  if (!fileUrl) return;
  if (typeof fileUrl !== 'string') return;
  if (!fileUrl.includes("/ctug-media/")) return;

  const parts = fileUrl.split("/ctug-media/");
  if (parts.length < 2) return;
  
  const path = parts[1].split('?')[0];
  if (!path) return;

  const { error } = await supabase.storage.from("ctug-media").remove([path]);
  if (error) {
    console.error("Failed to delete orphaned storage file:", path, error.message);
  }
}

module.exports = { deleteStorageFile };
