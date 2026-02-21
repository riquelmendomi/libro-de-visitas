const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

// Para leer datos del formulario (x-www-form-urlencoded)
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos desde /public
app.use(express.static("public"));

app.get("/", (req, res) => {
  // 1) leer JSON
  const data = fs.readFileSync("mensajes.json", "utf-8");
  const mensajes = JSON.parse(data);

  // 2) generar HTML de mensajes
  const listaHtml = mensajes
    .map(
      (m) => `
        <div style="padding:8px 0;">
          <strong>${escapeHtml(m.usuario)}</strong>: ${escapeHtml(m.mensaje)}
        </div>
      `
    )
    .join("");

  // 3) leer el index.html y “inyectar” la lista
  const indexPath = path.join(__dirname, "public", "index.html");
  let html = fs.readFileSync(indexPath, "utf-8");

  html = html.replace(
    '<div id="lista-mensajes">',
    `<div id="lista-mensajes">${listaHtml}`
  );

  res.send(html);
});

// Helper simple para evitar que te metan HTML/script en mensajes
function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
app.post("/nuevo-mensaje", (req, res) => {
  const nuevoMensaje = {
    usuario: req.body.usuario,
    mensaje: req.body.mensaje,
  };

  const data = fs.readFileSync("mensajes.json", "utf-8");
  const mensajes = JSON.parse(data);

  mensajes.push(nuevoMensaje);

  fs.writeFileSync("mensajes.json", JSON.stringify(mensajes, null, 2));

  res.redirect("/");
});

app.listen(3000, () => {
  console.log("Servidor corriendo en http://localhost:3000");
});