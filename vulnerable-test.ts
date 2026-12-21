
import express from "express";

const app = express();

app.use(express.json());

// BUG 1: Hardcoded secret
const API_KEY = "my-secret-api-key-12345";

// BUG 2: SQL Injection
app.get("/users", async (req, res) => {
    const username = req.query.username;

    const query = `SELECT * FROM users WHERE username = '${username}'`;

    console.log("Executing query:", query);

    res.json({ query });
});

// BUG 3: No authentication
app.delete("/users/:id", async (req, res) => {
    const userId = req.params.id;

    res.json({
        message: `User ${userId} deleted successfully`
    });
});

// BUG 4: Exposing sensitive information
app.get("/debug", (req, res) => {
    res.json({
        apiKey: API_KEY,
        databaseUrl: "postgresql://admin:password123@localhost:5432/app"
    });
});

// BUG 5: Unsafe eval
app.post("/calculate", (req, res) => {
    const result = eval(req.body.expression);

    res.json({ result });
});

// BUG 6: No input validation
app.post("/register", (req, res) => {
    const { email, password } = req.body;

    res.json({
        message: "User registered",
        email,
        password
    });
});

export default app;
