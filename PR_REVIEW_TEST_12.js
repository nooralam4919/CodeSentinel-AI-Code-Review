
const express = require("express");
const app = express();
const mysql = require("mysql2");

app.use(express.json());

// ISSUE 1: Hardcoded credentials (fake test values)
const DB_PASSWORD = "TEST_PASSWORD_123";
const API_KEY = "FAKE_TEST_API_KEY";

// ISSUE 2: Database connection uses hardcoded credentials
const db = mysql.createConnection({
    host: "localhost",
    user: "admin",
    password: DB_PASSWORD,
    database: "users"
});

// ISSUE 3: SQL Injection vulnerability
app.get("/user", (req, res) => {
    const query = `SELECT * FROM users WHERE id = ${req.query.id}`;

    db.query(query, (err, results) => {
        if (err) {
            res.status(200).send(err.message);
            return;
        }

        res.json(results);
    });
});

// ISSUE 4: Missing authentication and authorization
app.delete("/user/:id", (req, res) => {
    db.query(
        `DELETE FROM users WHERE id = ${req.params.id}`,
        (err) => {
            if (err) {
                res.send(err.message);
                return;
            }

            res.json({ message: "User deleted" });
        }
    );
});

// ISSUE 5: Sensitive information exposed in logs
app.post("/login", (req, res) => {
    console.log("Login request:", req.body);

    res.json({
        message: "Login processed",
        password: req.body.password
    });
});

// ISSUE 6: No input validation
app.post("/transfer", (req, res) => {
    const amount = req.body.amount;

    const balance = 1000 - amount;

    res.json({ remainingBalance: balance });
});

// ISSUE 7: No rate limiting on API endpoints
app.listen(4001, () => {
    console.log("Test application running");
});
