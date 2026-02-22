const Express = require("express");
const Cors = require("cors");
const Db = require("./mysql_db");

const App = Express();

// Middleware
App.use(Cors());
App.use(Express.json());

// Test route

// Start server
App.listen(3000, () => {
  console.log("Server running on port 3000");
});

App.get("/students", (req, res) => {
  // This fetches everyone, including those where is_deleted is 1
  Db.query("SELECT * FROM students", (Err, Results) => {
    if (Err) {
      res.status(500).json(Err);
    } else {
      res.json(Results);
    }
  });
});

// Login Authentication
App.post("/login", (req, res) => {
  const { username, password } = req.body;

  const sql = "SELECT * FROM users WHERE username = ? AND password = ?";

  Db.query(sql, [username, password], (err, results) => {
    if (err) {
      console.error("Login Error:", err);
      return res.status(500).json({ message: "Internal server error" });
    }

    if (results.length > 0) {
      res.status(200).json({ message: "Login successful" });
    } else {
      res.status(401).json({ message: "Invalid username or password" });
    }
  });
});

// Add New Student
App.post("/students", (req, res) => {
  const { name, course, year } = req.body;

  const sql =
    "INSERT INTO students (name, course, year, is_deleted) VALUES (?, ?, ?, 0)";

  Db.query(sql, [name, course, year], (Err, Result) => {
    if (Err) {
      console.error("Database Error:", Err);
      res.status(500).json({ error: "Failed to add student", details: Err });
    } else {
      res.status(201).json({
        message: "Student added successfully",
        id: Result.insertId,
      });
    }
  });
});

App.put("/students/:id", (req, res) => {
  const { id } = req.params;
  const { name, course, year } = req.body;

  Db.query(
    "UPDATE students SET name=?, course=?, year=? WHERE id=?",
    [name, course, year, id],
    (Err) => {
      if (Err) {
        res.status(500).json(Err);
      } else {
        res.json({
          id,
          name,
          course,
          year,
        });
      }
    },
  );
});

App.delete("/students/:id", (req, res) => {
  const { id } = req.params;

  Db.query("UPDATE students SET is_deleted = 1 WHERE id = ?", [id], (Err) => {
    if (Err) res.status(500).json(Err);
    else res.json({ message: "Student marked as deleted" });
  });
});
