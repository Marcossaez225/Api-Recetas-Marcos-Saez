const express = require("express");
const fs = require("fs").promises;
const path = require("path");
const swaggerUi = require("swagger-ui-express");
const YAML = require("yamljs");

const app = express();
const PORT = 3000;
const FILE = "recetas.json";

// Middleware general
app.use(express.json());

// --- CSP headers para desarrollo (Swagger UI compatible) ---
app.use((req, res, next) => {
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; " +
    "script-src 'self' 'unsafe-inline'; " +
    "style-src 'self' 'unsafe-inline'; " +
    "img-src 'self' data:;"
  );
  next();
});

// --- Favicon por defecto ---
app.get("/favicon.ico", (req, res) => res.sendFile(path.join(__dirname, "favicon.ico")));

// --- Swagger UI ---
const swaggerDocument = YAML.load("./swagger.yaml");
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// --- Cache en memoria ---
let cacheRecetas = null;

// --- Funciones de lectura/escritura ---
async function leerRecetas() {
  try {
    const data = await fs.readFile(FILE, "utf8");
    return JSON.parse(data || "[]");
  } catch (err) {
    console.error("Error leyendo recetas:", err);
    return [];
  }
}

async function guardarRecetas(recetas) {
  try {
    await fs.writeFile(FILE, JSON.stringify(recetas, null, 2));
    cacheRecetas = recetas;
  } catch (err) {
    console.error("Error guardando recetas:", err);
  }
}

async function leerRecetasConCache() {
  if (!cacheRecetas) cacheRecetas = await leerRecetas();
  return cacheRecetas;
}

// --- Middleware de validación ---
function validarYNormalizar(req, res, next) {
  const { ingredientes, categoria, tiempo, dificultad } = req.body;

  if (ingredientes !== undefined) {
    if (!Array.isArray(ingredientes) || ingredientes.length === 0) {
      return res.status(400).json({ error: "Array de ingredientes inválido" });
    }
    for (const ing of ingredientes) {
      if (typeof ing !== "string" || ing.trim().length === 0) {
        return res.status(400).json({ error: "Ingrediente inválido" });
      }
    }
    req.body.ingredientes = ingredientes.map(i => i.toLowerCase().trim());
  }

  if (categoria !== undefined && typeof categoria !== "string") {
    return res.status(400).json({ error: "Categoría debe ser string" });
  }

  if (tiempo !== undefined) {
    if (typeof tiempo !== "number" || tiempo <= 0) {
      return res.status(400).json({ error: "Tiempo debe ser número positivo" });
    }
  }

  const opcionesDificultad = ["fácil", "media", "difícil"];
  if (dificultad !== undefined && !opcionesDificultad.includes(dificultad.toLowerCase())) {
    return res.status(400).json({
      error: `Dificultad inválida. Opciones: ${opcionesDificultad.join(", ")}`
    });
  }

  next();
}

// --- Endpoints ---

// GET /recetas con filtros y paginación
app.get("/recetas", async (req, res) => {
  let recetas = await leerRecetasConCache();
  const { ingrediente, modo, categoria, dificultad, tiempo_max, page, limit, orden } = req.query;

  if (ingrediente) {
    const ingBuscados = ingrediente.split(",").map(i => i.toLowerCase().trim());
    const modoFiltro = modo || "and";
    recetas = recetas.filter(r => {
      if (modoFiltro === "or") return ingBuscados.some(i => r.ingredientes.includes(i));
      return ingBuscados.every(i => r.ingredientes.includes(i));
    });
  }

  if (categoria) recetas = recetas.filter(r => (r.categoria || "").toLowerCase() === categoria.toLowerCase());
  if (dificultad) recetas = recetas.filter(r => (r.dificultad || "").toLowerCase() === dificultad.toLowerCase());
  if (tiempo_max) recetas = recetas.filter(r => (r.tiempo || 0) <= parseInt(tiempo_max));

  if (orden === "tiempo_asc") recetas.sort((a, b) => (a.tiempo || 0) - (b.tiempo || 0));
  if (orden === "tiempo_desc") recetas.sort((a, b) => (b.tiempo || 0) - (a.tiempo || 0));

  const pageNum = parseInt(page) || 1;
  const limitNum = parseInt(limit) || recetas.length;
  const start = (pageNum - 1) * limitNum;
  const end = start + limitNum;

  res.json({
    pagina: pageNum,
    total: recetas.length,
    resultados: recetas.slice(start, end)
  });
});

// GET /recetas/:id
app.get("/recetas/:id", async (req, res) => {
  const recetas = await leerRecetasConCache();
  const receta = recetas.find(r => r.id === parseInt(req.params.id));
  if (!receta) return res.status(404).json({ error: "Receta no encontrada" });
  res.json(receta);
});

// POST /recetas
app.post("/recetas", validarYNormalizar, async (req, res) => {
  const recetas = await leerRecetasConCache();
  const nueva = { id: recetas.length ? recetas[recetas.length - 1].id + 1 : 1, ...req.body };
  recetas.push(nueva);
  await guardarRecetas(recetas);
  res.status(201).json(nueva);
});

// PUT /recetas/:id
app.put("/recetas/:id", validarYNormalizar, async (req, res) => {
  const recetas = await leerRecetasConCache();
  const idx = recetas.findIndex(r => r.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: "Receta no encontrada" });

  recetas[idx] = { ...recetas[idx], ...req.body };
  await guardarRecetas(recetas);
  res.json({ mensaje: "Receta actualizada", receta: recetas[idx] });
});

// DELETE /recetas/:id
app.delete("/recetas/:id", async (req, res) => {
  const recetas = await leerRecetasConCache();
  const idx = recetas.findIndex(r => r.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: "Receta no encontrada" });

  const recetaEliminada = recetas.splice(idx, 1);
  await guardarRecetas(recetas);
  res.json({ mensaje: "Receta eliminada", recetaEliminada });
});

// GET /recetas/:id/resumen
app.get("/recetas/:id/resumen", async (req, res) => {
  const recetas = await leerRecetasConCache();
  const receta = recetas.find(r => r.id === parseInt(req.params.id));
  if (!receta) return res.status(404).json({ error: "Receta no encontrada" });

  res.json({ nombre: receta.nombre, ingredientes: receta.ingredientes });
});

// GET /recetas/estadisticas
app.get("/recetas/estadisticas", async (req, res) => {
  const recetas = await leerRecetasConCache();
  const totalRecetas = recetas.length;
  const tiempoPromedio = recetas.reduce((acc, r) => acc + (r.tiempo || 0), 0) / (totalRecetas || 1);
  const categorias = {};
  recetas.forEach(r => {
    const cat = r.categoria || "sin categoría";
    categorias[cat] = (categorias[cat] || 0) + 1;
  });

  res.json({ totalRecetas, tiempoPromedio, categorias });
});

// --- Inicializar servidor ---
if (require.main === module) {
  app.listen(PORT, () => console.log(`Servidor corriendo en http://localhost:${PORT}`));
}

module.exports = app;
