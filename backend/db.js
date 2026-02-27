const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "todo_db"
});

db.connect(err => {
    if (err) {
        console.error("Erreur Mysql:", err);
    } else {
        console.log("Mysql connecté");
    }
 });
 module.exports = db;
