// ================= GET CLIENTES =================
async function getClientes() {
    return await api.get("/clientes");
}

// ================= RENDER PRINCIPAL =================
async function renderClientes() {
    const clientes = await getClientes();

    if (!clientes) {
        document.getElementById("app").innerHTML = "<p>Error cargando clientes</p>";
        return;
    }

    let html = `
        <h2>Clientes</h2>

        <button onclick="mostrarFormulario()" class="btn btn-primary">➕ Nuevo Cliente</button>

        <div id="formCliente" style="display:none; margin-top:20px;">
            <h3 id="formTitle">Nuevo Cliente</h3>

            <input id="nombre" placeholder="Nombre"><br>
            <input id="apellido" placeholder="Apellido"><br>
            <input id="telefono" placeholder="Teléfono"><br>
            <input id="correo" placeholder="Correo"><br>
            <input id="direccion" placeholder="Dirección"><br>
            <input id="rfc" placeholder="RFC"><br>

            <button onclick="guardarCliente()" class="btn btn-primary">Guardar</button>
            <button onclick="cancelarFormulario()" class="btn btn-secondary">Cancelar</button>
        </div>

        <table border="1" style="margin-top:20px;">
            <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Teléfono</th>
                <th>Correo</th>
                <th>Dirección</th>
                <th>RFC</th>
                <th>Fecha Registro</th>
                <th>Estado</th>
                <th>Acciones</th>
            </tr>
    `;

    clientes.forEach(c => {
        html += `
            <tr>
                <td>${c.idCliente}</td>
                <td>${c.nombre} ${c.apellido}</td>
                <td>${c.telefono || "-"}</td>
                <td>${c.correo || "-"}</td>
                <td>${c.direccion || "-"}</td>
                <td>${c.rfc || "-"}</td>
                <td>${c.fechaRegistro || "-"}</td>
                <td>${c.estado || "ACTIVO"}</td>
                <td>
                    <button onclick='editarCliente(${JSON.stringify(c)})' class="btn btn-primary">✏️</button>
                    <button onclick="eliminarCliente(${c.idCliente})" class="btn btn-danger">❌</button>
                </td>
            </tr>
        `;
    });

    html += "</table>";

    document.getElementById("app").innerHTML = html;
}

// ================= VARIABLES =================
let clienteEditando = null;

// ================= FORMULARIO =================
function mostrarFormulario() {
    clienteEditando = null;

    document.getElementById("formTitle").innerText = "Nuevo Cliente";
    document.getElementById("formCliente").style.display = "block";

    limpiarFormulario();
}

function cancelarFormulario() {
    document.getElementById("formCliente").style.display = "none";
    limpiarFormulario();
}

// ================= LIMPIAR =================
function limpiarFormulario() {
    document.getElementById("nombre").value = "";
    document.getElementById("apellido").value = "";
    document.getElementById("telefono").value = "";
    document.getElementById("correo").value = "";
    document.getElementById("direccion").value = "";
    document.getElementById("rfc").value = "";
}

// ================= EDITAR =================
function editarCliente(cliente) {
    clienteEditando = cliente;

    document.getElementById("formTitle").innerText = "Editar Cliente";
    document.getElementById("formCliente").style.display = "block";

    document.getElementById("nombre").value = cliente.nombre;
    document.getElementById("apellido").value = cliente.apellido;
    document.getElementById("telefono").value = cliente.telefono || "";
    document.getElementById("correo").value = cliente.correo || "";
    document.getElementById("direccion").value = cliente.direccion || "";
    document.getElementById("rfc").value = cliente.rfc || "";
}

// ================= GUARDAR =================
async function guardarCliente() {
    const cliente = {
        nombre: document.getElementById("nombre").value,
        apellido: document.getElementById("apellido").value,
        telefono: document.getElementById("telefono").value,
        correo: document.getElementById("correo").value,
        direccion: document.getElementById("direccion").value,
        rfc: document.getElementById("rfc").value,
        estado: "ACTIVO"
    };

    let res;

    if (clienteEditando) {
        // ✏️ UPDATE
        res = await api.put(`/clientes/${clienteEditando.idCliente}`, cliente);
    } else {
        // ➕ CREATE
        res = await api.post("/clientes", cliente);
    }

    if (!res) {
        alert("❌ Error guardando cliente");
        return;
    }

    alertSuccess("Cliente guardado correctamente");

    cancelarFormulario();
    renderClientes();
}

// ================= ELIMINAR =================
async function eliminarCliente(id) {

    const ok = await alertConfirm("Esta acción eliminará el registro");

    if (!ok.isConfirmed) return;

    const res = await api.delete(`/clientes/${id}`);

    if (!res) {
        alertError("Ocurrió un error al eliminar el cliente");
        return;
    }

    await alertSuccess("Cliente eliminado correctamente");

    renderClientes();
}

// ================= GLOBAL =================
window.renderClientes = renderClientes;
window.mostrarFormulario = mostrarFormulario;
window.cancelarFormulario = cancelarFormulario;
window.guardarCliente = guardarCliente;
window.editarCliente = editarCliente;
window.eliminarCliente = eliminarCliente;