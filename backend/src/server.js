require("dotenv").config();
const app = require("./app");

const PORT = process.env.PORT || 5051;

if (!process.env.JWT_SECRET) {
  console.error("FATAL ERROR: JWT_SECRET environment variable is missing.");
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`CTUG backend listening on http://localhost:${PORT}`);
});
