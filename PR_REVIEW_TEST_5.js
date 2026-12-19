// SECURITY TEST: Simulated exposed environment secrets

const config = {
    GOOGLE_API_KEY: "AIzaSyExampleFakeKey123456",
    DATABASE_URL: "postgresql://testuser:fakepassword@localhost:5432/testdb",
    JWT_SECRET: "fake-jwt-secret-for-security-testing"
};

function getUserPassword(password) {
    console.log("User password:", password);
    return password;
}

module.exports = { config, getUserPassword };
