// dotenv must be configured FIRST — before any other import reads process.env
import dotenv from "dotenv";
dotenv.config({ path: "./.env" });

import { app } from "./app.js";
import path from "path/win32";

dotenv.config({
    path: path.resolve(process.cwd(), "../.env"),
});

const PORT = process.env.PORT || 4000;

app.get("/", (_req, res) => {
    res.json({ message: "CodeSentinel backend is running" });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
