/********************************************************************************
*  WEB322 – Assignment 01
*  
*  I declare that this assignment is my own work in accordance with Seneca's 
*  Academic Integrity Policy:
*  
*  https://www.senecapolytechnic.ca/about/policies/academic-integrity-policy.html
*  
*  Name:Mohammadsibli Pathan Student ID:189933237 Date: November 06, 2025
* 
********************************************************************************/

const path = require("node:path");
const express = require("express");
const app = express();

app.use(express.static(path.join(__dirname, "public")));       // ✅ __dirname
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));               // ✅ __dirname

// NOTE: make sure this path matches your repo exactly (case-sensitive on Vercel)
const data = require("./Assignment1/modules/projects");

// ---- ensure data is ready before any route ----
let initPromise;
async function ensureInitialized() {
  if (!initPromise) initPromise = data.initialize();
  await initPromise;
}
app.use(async (_req, _res, next) => { await ensureInitialized(); next(); });

// ---------------- routes ----------------
app.get("/", (_req, res) => res.render("home"));
app.get("/about", (_req, res) => res.render("about"));

app.get("/solutions/projects", async (req, res) => {
  try {
    const { sector } = req.query;
    const projects = sector
      ? await data.getProjectsBySector(sector)
      : await data.getAllProjects();

    if (!projects?.length) {
      return res.status(404).render("404", {
        message: `No projects found for sector: ${sector ?? "unknown"}`
      });
    }
    res.render("projects", { projects });
  } catch (error) {
    res.status(404).render("404", { message: error?.message ?? "Unable to get projects" });
  }
});

app.get("/solutions/projects/:id", async (req, res) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    const project = await data.getProjectById(id);
    if (!project) {
      return res.status(404).render("404", { message: `No project found with id: ${id}` });
    }
    res.render("project", { project });
  } catch (error) {
    res.status(404).render("404", { message: error?.message ?? "Unable to get project" });
  }
});

// catch-all
app.use((_req, res) =>
  res.status(404).render("404", { message: "I'm sorry, we're unable to find what you're looking for" })
);

// ---- Vercel vs Local ----
if (process.env.VERCEL) {
  
  module.exports = app;
} else {
  
  (async () => {
    await ensureInitialized();
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })();
}
