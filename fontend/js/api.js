
const API_BASE_URL = "http://localhost:8080/api";

// Save and retrieve authentication token
const AuthStorage = {
    getToken() {
        return localStorage.getItem("shopsphere_token");
    },

    saveToken(token) {
        localStorage.setItem("shopsphere_token", token);
    },

    removeToken() {
        localStorage.removeItem("shopsphere_token");
        localStorage.removeItem("shopsphere_user");
    },

    getUser() {
        const user = localStorage.getItem("shopsphere_user");
        return user ? JSON.parse(user) : null;
    },

    saveUser(user) {
        localStorage.setItem("shopsphere_user", JSON.stringify(user));
    }
};

// Common API request function
async function apiRequest(endpoint, options = {}) {
    const token = AuthStorage.getToken();

    const headers = {
        "Content-Type": "application/json",
        ...(options.headers || {})
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers
    });

    if (response.status === 401 || response.status === 403) {
        throw new Error("Access denied. Please log in again or check your permissions.");
    }

    if (response.status === 204) {
        return null;
    }

    const responseText = await response.text();

    let data = null;

    if (responseText) {
        try {
            data = JSON.parse(responseText);
        } catch {
            data = responseText;
        }
    }

    if (!response.ok) {
        const message = typeof data === "string"
            ? data
            : data?.message || data?.error || "Something went wrong.";

        throw new Error(message);
    }

    return data;
}

const API = {
    get(endpoint) {
        return apiRequest(endpoint, { method: "GET" });
    },

    post(endpoint, body) {
        return apiRequest(endpoint, {
            method: "POST",
            body: JSON.stringify(body)
        });
    },

    put(endpoint, body) {
        return apiRequest(endpoint, {
            method: "PUT",
            body: JSON.stringify(body)
        });
    },

    putWithoutBody(endpoint) {
        return apiRequest(endpoint, { method: "PUT" });
    },

    delete(endpoint) {
        return apiRequest(endpoint, { method: "DELETE" });
    }
};
