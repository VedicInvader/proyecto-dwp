// ================= UTILIDADES =================
function formatearFecha(fecha) {
    if (!fecha) return "-";
    return new Date(fecha).toLocaleString();
}

function money(n) {
    return `$${parseFloat(n).toFixed(2)}`;
}

function estadoColor(estado) {
    if (estado === "COMPLETADA") return "green";
    if (estado === "CANCELADA") return "red";
    return "black";
}

function metodoBonito(m) {
    if (!m) return "-";
    return m.toUpperCase();
}

function generarFolio() {
    return "V-" + Date.now();
}

// ================= VENTAS =================
async function renderSales() {
    const ventas = await api.get("/ventas");
    const clientes = await api.get("/clientes");

    if (!ventas || !clientes) {
        document.getElementById("app").innerHTML = "<p>Error cargando ventas</p>";
        return;
    }

    let html = `
        <h2>Ventas</h2>

        <table class="tabla">
            <tr>
                <th>ID</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Usuario</th>
                <th>Subtotal</th>
                <th>Impuestos</th>
                <th>Total</th>
                <th>Método</th>
                <th>Estado</th>
            </tr>
    `;

    ventas.forEach(v => {
        const cliente = clientes.find(c => c.idCliente === v.idCliente);

        const nombreCliente = cliente
            ? `${cliente.nombre} ${cliente.apellido}`
            : `ID ${v.idCliente}`;

        html += `
            <tr>
                <td>${v.idVenta}</td>
                <td>${formatearFecha(v.fechaVenta)}</td>
                <td>${nombreCliente}</td>
                <td>${v.idUsuario}</td>
                <td>${money(v.subtotal)}</td>
                <td>${money(v.impuestos)}</td>
                <td>${money(v.total)}</td>
                <td>${metodoBonito(v.metodoPago)}</td>
                <td style="color:${estadoColor(v.estadoVenta)}">
                    ${v.estadoVenta}
                </td>
            </tr>
        `;
    });

    html += "</table>";
    document.getElementById("app").innerHTML = html;
}

// ================= CLIENTES =================
async function cargarClientesSelect() {
    const clientes = await api.get("/clientes");
    if (!clientes) return;

    const select = document.getElementById("clienteSelect");

    select.innerHTML = clientes.map(c => `
        <option value="${c.idCliente}">
            ${c.nombre} ${c.apellido}
        </option>
    `).join("");
}

// ================= CARRITO =================
let carrito = [];
let ultimoTicket = null;

function agregarProducto(id, nombre, precio) {
    let item = carrito.find(p => p.idComponente === id);

    if (item) item.cantidad++;
    else {
        carrito.push({
            idComponente: id,
            nombre,
            precio,
            cantidad: 1
        });
    }

    renderCarrito();
}

function quitarProducto(id) {
    carrito = carrito.filter(p => p.idComponente !== id);
    renderCarrito();
}

function vaciarCarrito() {
    carrito = [];
    renderCarrito();
}

function cancelarVenta() {
    if (!confirm("¿Cancelar venta?")) return;
    carrito = [];
    renderCarrito();
}

// ================= UI =================
function renderCarrito() {
    let html = "";
    let total = 0;

    if (carrito.length === 0) {
        document.getElementById("carrito").innerHTML = "<p>Carrito vacío</p>";
        return;
    }

    carrito.forEach(p => {
        total += p.precio * p.cantidad;

        html += `
            <div class="card">
                <b>${p.nombre}</b>
                <p>Cantidad: ${p.cantidad}</p>
                <p>Subtotal: ${money(p.precio * p.cantidad)}</p>
                <button onclick="quitarProducto(${p.idComponente})">❌ Quitar</button>
            </div>
        `;
    });

    html += `<h3>Total: ${money(total)}</h3>`;
    html += `<button onclick="vaciarCarrito()">🧹 Vaciar carrito</button>`;

    document.getElementById("carrito").innerHTML = html;
}

// ================= TICKET =================
function generarTicket(venta, ticket) {

    let subtotal = 0;
    ticket.productos.forEach(p => subtotal += p.precio * p.cantidad);

    const impuestos = subtotal * 0.16;
    const total = subtotal + impuestos;

    let html = `
        <div id="ticket" class="ticket">

            <div class="ticket-header">
                <img src="img/illuminatte.png" class="ticket-logo">
                <br>
                <h2>ILLUMINATTE</h2>
                <p>Durango, México</p>
            </div>

            <hr>

            <p><b>Folio:</b> ${ticket.folio}</p>
            <p><b>Fecha:</b> ${ticket.fecha.toLocaleString()}</p>
            <p><b>Cliente:</b> ${ticket.cliente}</p>
            <p><b>Método:</b> ${ticket.metodo}</p>

            <hr>

            <h3>Productos</h3>
    `;

    ticket.productos.forEach(p => {
        html += `
            <div class="ticket-item">
                <span>${p.nombre}</span>
                <span>${p.cantidad} x ${money(p.precio)}</span>
                <span>${money(p.precio * p.cantidad)}</span>
            </div>
        `;
    });

    html += `
            <hr>

            <p>Subtotal: ${money(subtotal)}</p>
            <p>IVA: ${money(impuestos)}</p>
            <h3>Total: ${money(total)}</h3>

            <div class="ticket-qr">
                <canvas id="qr"></canvas>
            </div>

            <p class="ticket-footer">¡Gracias por tu compra!</p>

            <div class="ticket-actions">
                <button onclick="imprimirTicket()">🖨️ Imprimir</button>
                <button onclick="descargarPDF()">📄 PDF</button>
                <button onclick="renderCatalog()">⬅️ Volver</button>
            </div>
        </div>
    `;

    document.getElementById("app").innerHTML = html;

    generarQRReal(ticket.folio, total);
}

function generarQRReal(folio, total) {
    const canvas = document.getElementById("qr");
    const data = `Venta:${folio}|Total:${total}`;

    QRCode.toCanvas(canvas, data, function (error) {
        if (error) console.error(error);
    });
}

// ================= PDF =================
function descargarPDF() {

    if (!ultimoTicket) {
        alert("No hay ticket");
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    let y = 10;

    doc.setFont("courier");

    doc.text("ILLUMINATTE", 10, y); y+=5;
    doc.text("Durango, Mexico", 10, y); y+=10;

    doc.text(`Folio: ${ultimoTicket.folio}`, 10, y); y+=5;
    doc.text(`Cliente: ${ultimoTicket.cliente}`, 10, y); y+=10;

    let subtotal = 0;

    ultimoTicket.productos.forEach(p => {
        const sub = p.precio * p.cantidad;
        subtotal += sub;

        doc.text(`${p.nombre}`, 10, y); y+=5;
        doc.text(`${p.cantidad} x $${p.precio} = $${sub}`, 10, y); y+=5;
    });

    const impuestos = subtotal * 0.16;
    const total = subtotal + impuestos;

    y += 5;
    doc.text(`Total: $${total.toFixed(2)}`, 10, y);

    doc.save(`ticket_${ultimoTicket.folio}.pdf`);
}

// ================= PRINT =================
function imprimirTicket() {
    const contenido = document.getElementById("ticket").outerHTML;

    const ventana = window.open("", "", "width=400,height=600");

    ventana.document.write(`
        <html>
        <head>
            <link rel="stylesheet" href="styles.css">
        </head>
        <body>
            ${contenido}
        </body>
        </html>
    `);

    ventana.document.close();
    ventana.print();
}

// ================= FINALIZAR =================
async function finalizarVenta() {

    if (carrito.length === 0) {
        alert("Carrito vacío");
        return;
    }

    const user = decodeToken();
    if (!user) {
        alert("Sesión inválida");
        return;
    }

    const metodoPago = document.getElementById("metodoPago").value;
    const idCliente = document.getElementById("clienteSelect").value;

    const clientes = await api.get("/clientes");
    const clienteObj = clientes.find(c => c.idCliente == idCliente);

    const venta = {
        idCliente: parseInt(idCliente),
        idUsuario: user.id_usuario,
        metodoPago,
        detalles: carrito.map(p => ({
            idComponente: p.idComponente,
            cantidad: p.cantidad,
            precioUnitario: p.precio
        }))
    };

    const res = await api.post("/ventas", venta);

    if (!res) {
        alert("Error venta");
        return;
    }

    ultimoTicket = {
        folio: generarFolio(),
        fecha: new Date(),
        cliente: clienteObj ? `${clienteObj.nombre} ${clienteObj.apellido}` : "N/A",
        metodo: metodoPago,
        productos: [...carrito]
    };

    generarTicket(venta, ultimoTicket);
    carrito = [];
}

// ================= GLOBAL =================
window.agregarProducto = agregarProducto;
window.quitarProducto = quitarProducto;
window.vaciarCarrito = vaciarCarrito;
window.cancelarVenta = cancelarVenta;
window.finalizarVenta = finalizarVenta;
window.renderSales = renderSales;
window.cargarClientesSelect = cargarClientesSelect;