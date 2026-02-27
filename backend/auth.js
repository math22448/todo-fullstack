const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("./db"); // ton fichier de connexion MySQL
const SECRET = "TON_SECRET_ULTRA_CONFIDENTIEL"; // en prod -> variable d'environnement

// Inscription
router.post("/register", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: "Email et mot de passe requis" });

  const hash = bcrypt.hashSync(password, 10);

  db.query("INSERT INTO users (email, password) VALUES (?, ?)", [email, hash], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Utilisateur créé", id: result.insertId });
  });
});

// Login
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.query("SELECT * FROM users WHERE email = ?", [email], (err, results) => {
    if (err) return res.status(500).json(err);
    if (results.length === 0) return res.status(400).json({ message: "Utilisateur non trouvé" });

    const user = results[0];
    if (!bcrypt.compareSync(password, user.password)) {
      return res.status(400).json({ message: "Mot de passe incorrect" });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, SECRET, { expiresIn: "1h" });
    res.json({ message: "Connecté", token, userId: user.id });
  });
});

module.exports = router;