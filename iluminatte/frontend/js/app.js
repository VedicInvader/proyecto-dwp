// ================= AUTH =================
function isAuthenticated() {
    return localStorage.getItem("token") !== null;
}

// ================= NAVBAR =================
function actualizarNavbar() {
    const nav = document.getElementById("navbar");
    const userInfo = document.getElementById("usuarioInfo");
    const btnLogout = document.getElementById("btnLogout");
    const menu = document.getElementById("menu-buttons");

    if (!nav) return;

    if (isAuthenticated()) {
        nav.style.display = "flex";

        // 🔥 usuario
        const user = decodeToken();

        if (user && user.sub) {
            if (userInfo) userInfo.innerText = `👤 ${user.sub}`;
        } else {
            if (userInfo) userInfo.innerText = "👤 Usuario";
        }

        if (btnLogout) btnLogout.style.display = "inline-block";

        // 🔥 BOTONES DEL MENÚ (AQUÍ ESTABA EL PROBLEMA)
        if (menu) {
            menu.innerHTML = `
                <button onclick="navigate('dashboard')" class="btn btn-primary">Dashboard</button>
                <button onclick="navigate('catalog')" class="btn btn-primary">Productos</button>
                <button onclick="navigate('inventory')" class="btn btn-primary">Inventario</button>
                <button onclick="navigate('customers')" class="btn btn-primary">Clientes</button>
                <button onclick="navigate('sales')" class="btn btn-primary">Ventas</button>
                <button onclick="navigate('reports')" class="btn btn-primary">Reportes</button>
            `;
        }

    } else {
        nav.style.display = "none";
    }
}

// ================= NAVEGACIÓN =================
function navigate(view) {

    // 🔒 bloquear acceso si no hay sesión
    if (!isAuthenticated() && view !== "login" && view !== "register") {
        renderLogin();
        actualizarNavbar();
        return;
    }

    switch(view) {

        case "login":
            if (isAuthenticated()) {
                navigate("dashboard");
                return;
            }
            renderLogin();
            break;

        case "register":
            if (isAuthenticated()) {
                navigate("dashboard");
                return;
            }
            renderRegister();
            break;

        case "dashboard":
            renderDashboard();
            break;

        case "catalog":
            renderCatalog();
            break;

        case "inventory":
            renderInventory();
            break;

        case "customers":
            renderClientes();
            break;

        case "sales":
            renderSales();
            break;

        case "reports":
            renderReportes();
            break;

        default:
            renderLogin();
    }

    actualizarNavbar();
}

// ================= AUTO INICIO =================
window.onload = () => {

    initTheme();

    if (isAuthenticated()) {
        navigate("dashboard");
    } else {
        navigate("login");
    }
};

// ================= THEME =================
function setTheme(theme) {
    document.body.classList.remove("light", "dark");
    document.body.classList.add(theme);

    localStorage.setItem("theme", theme);
}

function toggleTheme() {
    const current = localStorage.getItem("theme") || "dark";

    if (current === "dark") {
        setTheme("light");
    } else {
        setTheme("dark");
    }
}

// aplicar tema al cargar
function initTheme() {
    const saved = localStorage.getItem("theme") || "dark";
    setTheme(saved);
}

// ================= GLOBAL =================
window.navigate = navigate;
window.actualizarNavbar = actualizarNavbar;
window.toggleTheme = toggleTheme;