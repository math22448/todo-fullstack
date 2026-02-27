const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const jwt = require("jsonwebtoken");

const app = express();

app.use(express.json());
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));

// 🔹 Connexion MySQL
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "todo_db"
});

db.connect(err => {
  if (err) console.log(err);
  else console.log("MySQL connecté");
});

// 🔹 Middleware vérification token
function verifyToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) return res.status(401).json({ message: "Token manquant" });

  jwt.verify(token, "SECRET_KEY", (err, user) => {
    if (err) return res.status(403).json({ message: "Token invalide" });
    req.user = user;
    next();
  });
}

// 🔹 LOGIN
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  const sql = "SELECT * FROM users WHERE email = ? AND password = ?";
  db.query(sql, [email, password], (err, result) => {
    if (err) return res.status(500).json(err);
    if (result.length === 0)
      return res.status(401).json({ message: "Identifiants incorrects" });

    const user = result[0];

    const token = jwt.sign(
      { id: user.id, email: user.email },
      "SECRET_KEY",
      { expiresIn: "1h" }
    );

    res.json({ token });
  });
});

// 🔹 SIGNUP
app.post("/signup", (req, res) => {
  const { email, password } = req.body;

  const sql = "INSERT INTO users (email, password) VALUES (?, ?)";
  db.query(sql, [email, password], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Utilisateur créé" });
  });
});

// 🔹 GET TACHES (UTILISATEUR CONNECTÉ)
app.get("/taches", verifyToken, (req, res) => {
  const userId = req.user.id;

  const sql = "SELECT * FROM taches WHERE user_id = ?";
  db.query(sql, [userId], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

// 🔹 AJOUTER TACHE
app.post("/taches", verifyToken, (req, res) => {
  const userId = req.user.id;
  const { titre } = req.body;

  const sql = "INSERT INTO taches (titre, user_id) VALUES (?, ?)";
  db.query(sql, [titre, userId], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ id: result.insertId, titre });
  });
});

// 🔹 SUPPRIMER TACHE
app.delete("/taches/:id", verifyToken, (req, res) => {
  const userId = req.user.id;
  const taskId = req.params.id;

  const sql = "DELETE FROM taches WHERE id = ? AND user_id = ?";
  db.query(sql, [taskId, userId], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Tâche supprimée" });
  });
});

app.listen(5000, () => {
  console.log("Serveur démarré sur http://localhost:5000");
});