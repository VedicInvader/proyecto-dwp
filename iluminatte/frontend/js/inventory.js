let filtroBusqueda = "";

function buscarInventario(valor) {
    filtroBusqueda = valor;
    renderInventory();
}

// ================= API =================
async function getInventory() {
    return await api.get("/inventario");
}

async function getComponentes() {
    return await api.get("/componentes");
}

async function getTipos() {
    return await api.get("/tipos");
}

// ================= RENDER =================
async function renderInventory() {
    const inventario = await getInventory();
    const componentes = await getComponentes();

    if (!inventario || !componentes) {
        document.getElementById("app").innerHTML = "Error inventario";
        return;
    }

    const busquedaActual = filtroBusqueda;
    const texto = busquedaActual.toLowerCase();

    // 🔥 PRIMERO calcular valor total (ANTES del HTML)
    let valorTotalInventario = 0;

    inventario.forEach(i => {
        const comp = componentes.find(c => c.idComponente === i.idComponente);
        if (!comp) return;

        valorTotalInventario += (comp.precioVenta || 0) * (i.cantidadDisponible || 0);
    });

    // ================= HTML =================
    let html = `
        <h2>Inventario</h2>

        <input 
            id="busqueda" 
            placeholder="Buscar componente..." 
            oninput="buscarInventario(this.value)"
            style="margin:10px 0; width: 200px;"
            value="${busquedaActual}"
        >

        <button onclick="mostrarFormInventario()">Agregar / Actualizar</button>
        <button onclick="mostrarFormComponente()">Nuevo Componente</button>
        <button onclick="mostrarFormTipo()">Nuevo Tipo</button>

        <h3>Valor total del inventario: $${valorTotalInventario.toFixed(2)}</h3>

        <table border="1">
            <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Tipo</th>
                <th>Fabricante</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Mínimo</th>
                <th>Estado</th>
            </tr>
    `;

    // 🔥 Render de filas
    inventario.forEach(i => {

        const comp = componentes.find(c => c.idComponente === i.idComponente);
        if (!comp) return;

        const nombre = comp.nombreComponente?.toLowerCase() || "";
        const tipo = comp.tipo?.nombreTipo?.toLowerCase() || "";
        const encapsulado = comp.encapsulado?.toLowerCase() || "";

        if (
            texto &&
            !nombre.includes(texto) &&
            !tipo.includes(texto) &&
            !encapsulado.includes(texto)
        ) {
            return;
        }

        let estadoClase = "";
        let estadoTexto = "";

        if (i.cantidadDisponible <= i.stockMinimo) {
            estadoClase = "stock-bajo";
            estadoTexto = "BAJO";
        } else if (i.cantidadDisponible <= i.stockMinimo * 1.5) {
            estadoClase = "stock-medio";
            estadoTexto = "POR AGOTARSE";
        } else {
            estadoClase = "stock-ok";
            estadoTexto = "OK";
        }

        html += `
            <tr class="${estadoClase}">
                <td>${i.idComponente}</td>
                <td>${comp.nombreComponente}</td>
                <td>${comp.tipo?.nombreTipo || "-"}</td>
                <td>${comp.fabricante || "-"}</td>
                <td>$${comp.precioVenta}</td>
                <td>${i.cantidadDisponible}</td>
                <td>${i.stockMinimo}</td>
                <td class="estado-texto">${estadoTexto}</td>
            </tr>
        `;
    });

    html += "</table>";

    document.getElementById("app").innerHTML = html;

    // 🔥 Mantener cursor en input
    const input = document.getElementById("busqueda");
    if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
    }
}

// ================= INVENTARIO =================
async function mostrarFormInventario() {
    const componentes = await getComponentes();

    if (!componentes) {
        alert("Error cargando componentes");
        return;
    }

    let options = componentes.map(c =>
        `<option value="${c.idComponente}">${c.nombreComponente}</option>`
    ).join("");

    document.getElementById("app").innerHTML = `
        <h2>Agregar / Actualizar Inventario</h2>

        <select id="comp">${options}</select><br>
        <input id="cantidad" type="number" placeholder="Cantidad"><br>
        <input id="minimo" type="number" placeholder="Stock mínimo"><br>

        <button onclick="guardarInventario()">Guardar</button>
        <button onclick="renderInventory()">Cancelar</button>
    `;
}

async function guardarInventario() {
    const idComponente = parseInt(document.getElementById("comp").value);
    const cantidad = parseInt(document.getElementById("cantidad").value);
    const minimo = parseInt(document.getElementById("minimo").value);

    const inventario = await getInventory();
    const existente = inventario.find(i => i.idComponente === idComponente);

    if (existente) {
        const actualizado = {
            idComponente: idComponente,
            cantidadDisponible: existente.cantidadDisponible + cantidad,
            stockMinimo: minimo
        };

        const res = await api.put(`/inventario/${existente.idInventario}`, actualizado);

        if (!res) {
            alert("Error actualizando inventario");
            return;
        }

        alert("Inventario actualizado");
    } else {
        const nuevo = {
            idComponente: idComponente,
            cantidadDisponible: cantidad,
            stockMinimo: minimo
        };

        const res = await api.post("/inventario", nuevo);

        if (!res) {
            alert("Error creando inventario");
            return;
        }

        alert("Inventario creado");
    }

    renderInventory();
}

// ================= COMPONENTES =================
async function mostrarFormComponente() {
    const tipos = await getTipos();

    if (!tipos) {
        alert("Error cargando tipos");
        return;
    }

    let options = tipos.map(t =>
        `<option value="${t.idTipo}">${t.nombreTipo}</option>`
    ).join("");

    document.getElementById("app").innerHTML = `
        <h2>Nuevo Componente</h2>

        <input id="nombre" placeholder="Nombre"><br>

        <label>Tipo:</label><br>
        <select id="tipo">${options}</select><br>

        <input id="valorNominal" placeholder="Valor nominal"><br>
        <input id="tolerancia" placeholder="Tolerancia"><br>
        <input id="encapsulado" placeholder="Encapsulado"><br>
        <input id="fabricante" placeholder="Fabricante"><br>

        <input id="precioCompra" type="number" placeholder="Precio compra"><br>
        <input id="precioVenta" type="number" placeholder="Precio venta"><br>

        <textarea id="descripcion" placeholder="Descripción técnica"></textarea><br>

        <label>Estado:</label><br>
        <select id="estado">
            <option value="ACTIVO">ACTIVO</option>
            <option value="INACTIVO">INACTIVO</option>
        </select><br><br>

        <button onclick="guardarComponente()">Guardar</button>
        <button onclick="renderInventory()">Cancelar</button>
    `;
}

async function guardarComponente() {
    const data = {
        nombreComponente: document.getElementById("nombre").value,
        tipo: {
            idTipo: parseInt(document.getElementById("tipo").value)
        },
        valorNominal: document.getElementById("valorNominal").value,
        tolerancia: document.getElementById("tolerancia").value,
        encapsulado: document.getElementById("encapsulado").value,
        fabricante: document.getElementById("fabricante").value,
        precioCompra: parseFloat(document.getElementById("precioCompra").value),
        precioVenta: parseFloat(document.getElementById("precioVenta").value),
        descripcionTecnica: document.getElementById("descripcion").value,
        estado: document.getElementById("estado").value
    };

    const res = await api.post("/componentes", data);

    if (!res) {
        alert("Error creando componente");
        return;
    }

    alert("Componente creado correctamente");
    renderInventory();
}

// ================= TIPOS =================
function mostrarFormTipo() {
    document.getElementById("app").innerHTML = `
        <h2>Nuevo Tipo</h2>

        <input id="nombreTipo" placeholder="Nombre"><br>
        <input id="descTipo" placeholder="Descripción"><br>

        <button onclick="guardarTipo()">Guardar</button>
        <button onclick="renderInventory()">Cancelar</button>
    `;
}

async function guardarTipo() {
    const data = {
        nombreTipo: document.getElementById("nombreTipo").value,
        descripcion: document.getElementById("descTipo").value
    };

    const res = await api.post("/tipos", data);

    if (!res) {
        alert("Error creando tipo");
        return;
    }

    alert("Tipo creado");
    renderInventory();
}

// ================= GLOBAL =================
window.renderInventory = renderInventory;
window.mostrarFormInventario = mostrarFormInventario;
window.guardarInventario = guardarInventario;
window.mostrarFormComponente = mostrarFormComponente;
window.guardarComponente = guardarComponente;
window.mostrarFormTipo = mostrarFormTipo;
window.guardarTipo = guardarTipo;