
document.addEventListener("DOMContentLoaded", () => {

    // CUSTOMER LOGIN
    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value;

            try {
                const response = await API.post("/auth/login", {
                    email,
                    password
                });

                AuthStorage.saveToken(response.token);

                AuthStorage.saveUser({
                    userId: response.userId,
                    fullName: response.fullName,
                    email: response.email,
                    role: response.role
                });

                alert("Login successful!");

                window.location.href =
                    response.role === "ADMIN" ? "admin.html" : "index.html";

            } catch (error) {
                alert(error.message);
            }
        });
    }

    // CUSTOMER REGISTRATION
    const registerForm = document.getElementById("registerForm");

    if (registerForm) {
        registerForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const fullName =
                document.getElementById("fullName").value.trim();

            const email =
                document.getElementById("email").value.trim();

            const password =
                document.getElementById("password").value;

            try {
                const response = await API.post("/auth/register", {
                    fullName,
                    email,
                    password
                });

                AuthStorage.saveToken(response.token);

                AuthStorage.saveUser({
                    userId: response.userId,
                    fullName: response.fullName,
                    email: response.email,
                    role: response.role
                });

                alert("Account created successfully!");

                window.location.href = "index.html";

            } catch (error) {
                alert(error.message);
            }
        });
    }

});

// LOGOUT
function logout() {
    AuthStorage.removeToken();
    alert("You have been logged out.");
    window.location.href = "login.html";
}

// CHECK CUSTOMER LOGIN
function requireLogin() {
    if (!AuthStorage.getToken()) {
        alert("Please log in to continue.");
        window.location.href = "login.html";
        return false;
    }

    return true;
}

// CHECK ADMIN ACCESS
function requireAdmin() {
    const user = AuthStorage.getUser();

    if (!AuthStorage.getToken() || !user || user.role !== "ADMIN") {
        alert("Admin access required.");
        window.location.href = "login.html";
        return false;
    }

    return true;
}
