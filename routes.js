const express = require("express");
const jwt = require("jsonwebtoken");
const pool = require("./db"); // Importamos la conexión
const authenticateToken = require("./authMiddleware");

const router = express.Router();

router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  console.log(req.body);

  try {
    // Consulta a la tabla usuarios
    const [rows] = await pool.execute(
      "SELECT id, username, password, role FROM users WHERE username = ?",
      [username],
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: "Usuario no encontrado" });
    }

    const user = rows[0];

    // Verificación de password (Idealmente deberías usar bcrypt.compare)
    if (password !== user.password) {
      return res.status(401).json({ error: "Contraseña incorrecta" });
    }

    // Generar JWT con datos de la DB
    const payload = {
      id: user.id,
      username: user.username,
      role: user.role,
    };

    const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN,
    });

    res.json({ accessToken });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

router.get("/perfil", authenticateToken, async (req, res) => {
  const { usuario } = req.body;

  console.log(req.body);

  if (!usuario) {
    return res.status(400).json({ error: "Parámetro 'usuario' es requerido" });
  }

  try {
    const [rows] = await pool.execute(
      "SELECT id, username, password, role FROM users WHERE username = ?",
      [usuario]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    const user = rows[0];
    res.json({
      username: user.username,
      role: user.role,
      password: user.password
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

router.get("/usuarios", authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      "SELECT id, username, role, nombre, paterno, materno, correo, telefono, direccion FROM users"
    );

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

module.exports = router;
