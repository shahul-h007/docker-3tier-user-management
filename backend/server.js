
const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// PostgreSQL connection
const pool = new Pool({
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || "userdb",
    user: process.env.DB_USER || "appuser",
    password: process.env.DB_PASSWORD
});

// Test database connection
pool.query("SELECT NOW()")
    .then(() => console.log("PostgreSQL connected successfully"))
    .catch(err => console.error("Database connection error:", err.message));

// Home route
app.get("/", (req, res) => {
    res.json({ message: "User Management API is running" });
});

// GET all users
app.get("/users", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM users ORDER BY id"
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: "Database error" });
    }
});

// GET one user
app.get("/users/:id", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM users WHERE id = $1",
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ message: "Database error" });
    }
});

// POST create user
app.post("/users", async (req, res) => {
    try {
        const { name, email } = req.body;

        if (!name || !email) {
            return res.status(400).json({
                message: "Name and email are required"
            });
        }

        const result = await pool.query(
            `INSERT INTO users (name, email)
             VALUES ($1, $2)
             RETURNING *`,
            [name, email]
        );

        res.status(201).json({
            message: "User created successfully",
            user: result.rows[0]
        });
    } catch (err) {
        if (err.code === "23505") {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        res.status(500).json({ message: "Database error" });
    }
});

// DELETE user
app.delete("/users/:id", async (req, res) => {
    try {
        const result = await pool.query(
            "DELETE FROM users WHERE id = $1 RETURNING *",
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json({
            message: "User deleted successfully"
        });
    } catch (err) {
        res.status(500).json({ message: "Database error" });
    }
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});

