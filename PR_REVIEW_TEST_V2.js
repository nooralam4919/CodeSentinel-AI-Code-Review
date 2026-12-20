
const express = require("express");
const app = express();

// Intentionally missing JSON body parsing and input validation.
app.post("/register", async (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    // Intentionally exposing sensitive information.
    console.log("User registration:", username, password);

    res.json({
        message: "Registration successful",
        username,
        password
    });
});

// Intentionally missing authorization.
app.get("/admin/users", async (req, res) => {
    const users = await getAllUsers();

    res.json(users);
});

// Intentionally missing error handling.
app.get("/external-data", async (req, res) => {
    const response = await fetch(
        "https://example.com/api/data"
    );

    const data = await response.json();

    res.json(data);
});

// Intentionally unsafe dynamic SQL construction.
async function findUser(userId) {
    const query =
        "SELECT * FROM users WHERE id = " + userId;

    return database.query(query);
}

module.exports = app;
