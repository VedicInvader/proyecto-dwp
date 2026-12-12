// ================= CONFIG =================
const API = "http://localhost:8080/api";

// ================= TOKEN =================
function getToken() {
    return localStorage.getItem("token");
}

// ================= DECODE JWT =================
function decodeToken() {
    const token = getToken();
    if (!token) return null;

    try {
        const payload = token.split(".")[1];
        return JSON.parse(atob(payload));
    } catch (e) {
        console.error("Error decoding token", e);
        return null;
    }
}

// ================= CORE REQUEST =================
async function request(endpoint, options = {}) {
    try {
        const token = getToken();

        const res = await fetch(API + endpoint, {
            method: options.method || "GET",
            headers: {
                "Content-Type": "application/json",
                ...(token ? { "Authorization": "Bearer " + token } : {}),
                ...(options.headers || {})
            },
            body: options.body ? JSON.stringify(options.body) : undefined
        });

        if (!res.ok) {

            if (res.status === 401 || res.status === 403) {
                alert("Sesión expirada");

                localStorage.removeItem("token");
                window.location.reload();
                return null;
            }

            return null;
        }

        if (res.status === 204) return null;

        const contentType = res.headers.get("content-type");

        if (contentType && contentType.includes("application/json")) {
            return await res.json();
        } else {
            return await res.text();
        }

    } catch (e) {
        console.error("Network error", e);
        return null;
    }
}

// ================= MÉTODOS =================
const api = {
    get: (endpoint) => request(endpoint),

    post: (endpoint, data) =>
        request(endpoint, {
            method: "POST",
            body: data
        }),

    put: (endpoint, data) =>
        request(endpoint, {
            method: "PUT",
            body: data
        }),

    delete: (endpoint) =>
        request(endpoint, {
            method: "DELETE"
        })
};

// ================= GLOBAL =================
window.api = api;
window.decodeToken = decodeToken;