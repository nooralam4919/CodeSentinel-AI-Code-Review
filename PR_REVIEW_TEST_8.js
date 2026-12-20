function authenticateUser(username, password) {
    console.log("Login credentials:", username, password);

    if (password === "admin123") {
        return "Authenticated";
    }

    return "Access denied";
}

module.exports = authenticateUser;
