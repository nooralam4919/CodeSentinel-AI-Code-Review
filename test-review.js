const express = require("express");

const app = express();

// Test 1: Missing input validation
app.post("/user", (req, res) => {
    const username = req.body.username;
    res.send("Welcome " + username);
});

// Test 2: Exposing sensitive information
app.get("/debug", (req, res) => {
    res.json({
        apiKey: "test-dummy-api-key-12345",
        databasePassword: "dummy-password"
    });
});

// Test 3: Missing error handling
app.get("/data", async (req, res) => {
    const response = await fetch("https://example.com/data");
    const data = await response.json();
    res.json(data);
});

module.exports = app;