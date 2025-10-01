// server.js
require('dotenv').config();
const express = require("express");
const mysql = require("mysql2");
const bcrypt = require("bcryptjs");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// koneksi ke MySQL (ubah sesuai setting XAMPP kamu)
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "", // default XAMPP kosong
  database: "login_app",
  port: 3306
});

// API Register
app.post("/register", async (req, res) => {
  const { username, email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);

  db.query(
    "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
    [username, email, hashedPassword],
    (err) => {
      if (err) return res.status(500).json({ error: "Gagal register" });
      res.json({ message: "Registrasi berhasil" });
    }
  );
});

// API Login
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  db.query("SELECT * FROM users WHERE username = ?", [username], async (err, results) => {
    if (err) return res.status(500).json({ error: "Error server" });
    if (results.length === 0) return res.status(401).json({ error: "User tidak ditemukan" });

    const user = results[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: "Password salah" });

    res.json({ message: "Login berhasil", user: { id: user.id, username: user.username } });
  });
});

// route test
app.get("/", (req, res) => {
  res.send("✅ Server Node.js sudah jalan!");
});


app.listen(3000, () => {
  console.log("✅ Server jalan di http://localhost:3000");
});
