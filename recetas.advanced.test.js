const request = require("supertest");
const fs = require("fs");
const app = require("./server"); // Ajusta según tu proyecto

// Limpiar recetas.json antes de cada test
beforeEach(() => {
  fs.writeFileSync("recetas.json", "[]");
});

describe("API de Recetas Avanzada", () => {
  let recetaId;

  // POST válido
  test("Crear receta válida", async () => {
    const res = await request(app)
      .post("/recetas")
      .send({
        nombre: "Pizza Test",
        ingredientes: ["Harina", "Agua", "Levadura"],
        instrucciones: "Mezclar y hornear"
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.nombre).toBe("Pizza Test");
    expect(res.body.ingredientes).toEqual(["harina", "agua", "levadura"]);

    recetaId = res.body.id;
  });

  // POST inválido: array vacío
  test("Crear receta con array vacío", async () => {
    const res = await request(app)
      .post("/recetas")
      .send({
        nombre: "Mal",
        ingredientes: [],
        instrucciones: "Nada"
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe("Array vacío");
  });

  // POST inválido: ingredientes no string
  test("Crear receta con ingrediente inválido", async () => {
    const res = await request(app)
      .post("/recetas")
      .send({
        nombre: "Mal",
        ingredientes: ["harina", 123],
        instrucciones: "Nada"
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe("Ingrediente inválido");
  });

  // GET receta por ID
  test("Obtener receta por ID", async () => {
    // Crear primero
    const resPost = await request(app)
      .post("/recetas")
      .send({
        nombre: "Tortilla",
        ingredientes: ["huevo", "papas", "cebolla"],
        instrucciones: "Mezclar y cocinar"
      });

    const id = resPost.body.id;

    const res = await request(app).get(`/recetas/${id}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(id);
  });

  // GET receta por ID no existente
  test("Receta no encontrada", async () => {
    const res = await request(app).get("/recetas/9999");
    expect(res.statusCode).toBe(404);
    expect(res.body.error).toBe("Receta no encontrada");
  });

  // GET con filtro AND
  test("Filtro por ingredientes AND", async () => {
    await request(app).post("/recetas").send({
      nombre: "Ensalada",
      ingredientes: ["lechuga", "tomate", "cebolla"],
      instrucciones: "Mezclar"
    });

    const res = await request(app).get("/recetas?ingrediente=lechuga,tomate");
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].nombre).toBe("Ensalada");
  });

  // GET con filtro OR
  test("Filtro por ingredientes OR", async () => {
    await request(app).post("/recetas").send({
      nombre: "Ensalada",
      ingredientes: ["lechuga", "tomate", "cebolla"],
      instrucciones: "Mezclar"
    });
    await request(app).post("/recetas").send({
      nombre: "Sopa",
      ingredientes: ["zanahoria", "papas", "cebolla"],
      instrucciones: "Hervir"
    });

    const res = await request(app).get("/recetas?ingrediente=tomate,papas&modo=or");
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(2); // Ambas recetas
  });

  // PUT válida
  test("Actualizar receta", async () => {
    const resPost = await request(app).post("/recetas").send({
      nombre: "Pizza",
      ingredientes: ["harina", "agua"],
      instrucciones: "Hornear"
    });
    const id = resPost.body.id;

    const res = await request(app)
      .put(`/recetas/${id}`)
      .send({
        nombre: "Pizza Mejorada",
        ingredientes: ["harina", "agua", "tomate"]
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.receta.nombre).toBe("Pizza Mejorada");
    expect(res.body.receta.ingredientes).toContain("tomate");
  });

  // DELETE válida
  test("Eliminar receta", async () => {
    const resPost = await request(app).post("/recetas").send({
      nombre: "Tempura",
      ingredientes: ["verduras", "harina", "agua"],
      instrucciones: "Freír"
    });
    const id = resPost.body.id;

    const res = await request(app).delete(`/recetas/${id}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.recetaEliminada[0].id).toBe(id);
  });

});
