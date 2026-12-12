// ================= RENDER LOGIN =================
function renderLogin() {
    document.getElementById("app").innerHTML = `
        <h2>Login</h2>

        <input id="user" placeholder="Usuario"><br>
        <input id="pass" type="password" placeholder="Password" onkeypress="handleEnter(event)"><br><br>

        <button onclick="login()">Entrar</button>
        <button onclick="navigate('register')">Registrarse</button>
    `;
}

function handleEnter(e) {
    if (e.key === "Enter") {
        login();
    }
}   

// ================= LOGIN =================
async function login() {
    const username = document.getElementById("user").value;
    const password = document.getElementById("pass").value;

    const data = await api.post("/auth/login", {
        username,
        password
    });

    if (data && data.token) {
        localStorage.setItem("token", data.token);

        actualizarNavbar();
        navigate("catalog");
    } else {
        alert("❌ Login incorrecto");
    }
}

// ================= REGISTER =================
function renderRegister() {
    document.getElementById("app").innerHTML = `
        <h2>Registro</h2>

        <input id="user" placeholder="Usuario"><br>
        <input id="pass" type="password" placeholder="Password"><br><br>

        <button onclick="register()">Crear cuenta</button>
        <button onclick="navigate('login')">Volver</button>
    `;
}

async function register() {
    const username = document.getElementById("user").value;
    const password = document.getElementById("pass").value;

    const res = await api.post("/auth/register", {
        username,
        password
    });

    if (!res) {
        alert("❌ Error al registrar");
        return;
    }

    alert("✅ Cuenta creada");
    navigate("login");
}

// ================= LOGOUT =================
function logout() {
    localStorage.removeItem("token");
    actualizarNavbar();
    navigate("login");
}

// ================= GLOBAL =================
window.renderLogin = renderLogin;
window.renderRegister = renderRegister;
window.login = login;
window.register = register;
window.logout = logout;