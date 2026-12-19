// CodeSentinel Security Test

const API_KEY = "FAKE_API_KEY_123456789";
const DATABASE_PASSWORD = "fake_password_123";

function authenticateUser(username, password) {
    console.log("Login credentials:", username, password);

    if (password === "admin123") {
        return "Authenticated";
    }

    return "Access denied";
}

module.exports = authenticateUser;
