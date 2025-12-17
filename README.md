# API de Recetas de Cocina

API desarrollada en Node.js para gestionar recetas de cocina, con almacenamiento en archivo JSON y funcionalidades avanzadas como filtros, búsqueda, estadísticas y documentación interactiva.

## 🔹 Tecnologías utilizadas

- Node.js
- Express
- Swagger UI (`swagger-ui-express`)
- YAML (`yamljs`)
- JSON para almacenamiento persistente

---

## 🔹 Instalación

1. Clonar el repositorio:

```bash
git clone https://github.com/Marcossaez225/Api-Recetas-Marcos-Saez.git
cd proyecto-recetas

    Instalar dependencias:

npm install

    Ejecutar el servidor:

node server.js

    Abrir la documentación interactiva:

http://localhost:3000/api-docs

🔹 Endpoints de la API
Recetas
Método	Endpoint	Descripción
GET	/recetas	Obtiene todas las recetas con filtros, orden y paginación
POST	/recetas	Crea una nueva receta
GET	/recetas/{id}	Obtiene una receta por ID
PUT	/recetas/{id}	Actualiza una receta por ID
DELETE	/recetas/{id}	Elimina una receta por ID
GET	/recetas/{id}/resumen	Devuelve el resumen de ingredientes de una receta
GET	/recetas/estadisticas	Obtiene estadísticas de todas las recetas
🔹 Filtros en GET /recetas

Se pueden usar los siguientes parámetros de query:

    ingrediente: Filtrar por uno o varios ingredientes (separados por comas)

    modo: "and" o "or" para combinar los ingredientes

    categoria: Filtrar por categoría de receta

    dificultad: "fácil", "media" o "difícil"

    tiempo_max: Filtrar por tiempo máximo de preparación (en minutos)

    page y limit: Paginación

    orden: "tiempo_asc" o "tiempo_desc" para ordenar por tiempo

🔹 Ejemplos de uso
POST /recetas

{
  "nombre": "ensalada de quinoa",
  "ingredientes": ["quinoa", "tomate", "pepino", "cebolla morada", "pimiento rojo", "aceite de oliva", "jugo de limón", "sal", "perejil"],
  "instrucciones": "Cocinar quinoa. Mezclar con verduras picadas. Aliñar con aceite, limón y sal.",
  "categoria": "vegano",
  "tiempo": 25,
  "dificultad": "fácil"
}

GET /recetas?ingrediente=tomate&modo=or

{
  "pagina": 1,
  "total": 6,
  "resultados": [
    {
      "id": 1,
      "nombre": "pizza casera napolitana",
      "ingredientes": ["harina 000","agua","levadura","sal","aceite de oliva","salsa de tomate","mozzarella","albahaca"],
      "instrucciones": "Mezclar harina, agua, levadura y sal. Amasar y dejar leudar 1 hora. Estirar, agregar salsa, mozzarella y hornear a temperatura alta. Finalizar con albahaca.",
      "categoria": "comida",
      "tiempo": 90,
      "dificultad": "media"
    }
  ]
}

🔹 Documentación interactiva (Swagger UI)

Todos los endpoints están documentados con Swagger, incluyendo:

    Ejemplos de request y response

    Parámetros de query

    Respuestas esperadas

    Posibilidad de probar la API directamente desde el navegador

Acceso:

http://localhost:3000/api-docs

🔹 Validaciones y mejoras técnicas

    Validación estricta de arrays de ingredientes y campos obligatorios

    Normalización de ingredientes a minúsculas para mejorar filtros

    Mensajes de error detallados

    Filtros avanzados y combinaciones AND/OR

    Almacenamiento en archivo JSON con cache en memoria

    Endpoint de estadísticas y resumen de ingredientes

🔹 Licencia

Proyecto para fines educativos. No aplica licencia comercial.
