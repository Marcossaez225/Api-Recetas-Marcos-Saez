const request = require("supertest");
const express = require("express");
const fs = require("fs");

// Importamos server
const app = require("./server"); // Ajusta si tu server está exportando app

// Opcional: limpiar recetas.json antes de los tests
beforeAll(() => {
  if (fs.existsSync("recetas.json")) {
    fs.writeFileSync("recetas.json", "[]");
  }
});

describe("API de Recetas", () => {
  let recetaId;

  // POST /recetas
  test("Crear una receta válida", async () => {
    const res = await request(app)
      .post("/recetas")
      .send({
        nombre: "Test Pizza",
        ingredientes: ["harina", "agua", "levadura"],
        instrucciones: "Mezclar y hornear"
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.nombre).toBe("Test Pizza");
    expect(res.body.ingredientes).toEqual(["harina", "agua", "levadura"]);

    recetaId = res.body.id;
  });

  // GET /recetas/:id
  test("Obtener receta por ID", async () => {
    const res = await request(app).get(`/recetas/${recetaId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(recetaId);
  });

  // GET /recetas con filtro por ingrediente
  test("Filtrar por ingrediente", async () => {
    const res = await request(app).get("/recetas?ingrediente=agua");
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
  });

  // PUT /recetas/:id
  test("Actualizar receta", async () => {
    const res = await request(app)
      .put(`/recetas/${recetaId}`)
      .send({
        nombre: "Test Pizza Actualizada",
        ingredientes: ["harina", "agua", "levadura", "tomate"]
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.receta.nombre).toBe("Test Pizza Actualizada");
    expect(res.body.receta.ingredientes).toContain("tomate");
  });

  // DELETE /recetas/:id
  test("Eliminar receta", async () => {
    const res = await request(app).delete(`/recetas/${recetaId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.recetaEliminada[0].id).toBe(recetaId);
  });

  // GET /recetas/:id inexistente
  test("Receta no encontrada", async () => {
    const res = await request(app).get(`/recetas/9999`);
    expect(res.statusCode).toBe(404);
    expect(res.body.error).toBe("Receta no encontrada");
  });

});
