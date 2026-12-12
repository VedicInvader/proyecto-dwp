// ================= GET REPORTES =================
async function getReports() {
    return await api.get("/ventas");
}

// ================= FILTRAR =================
function filtrarVentas(ventas, tipo, valor) {

    if (!valor) return ventas;

    return ventas.filter(v => {

        if (!v.fechaVenta) return false;

        const fecha = new Date(v.fechaVenta);

        const year = fecha.getFullYear().toString();
        const month = String(fecha.getMonth() + 1).padStart(2, "0");
        const day = String(fecha.getDate()).padStart(2, "0");

        if (tipo === "dia") return `${year}-${month}-${day}` === valor;
        if (tipo === "mes") return `${year}-${month}` === valor;
        if (tipo === "anio") return year === valor;

        return true;
    });
}

// ================= EXPORTAR CSV =================
function exportarCSV(ventas) {

    if (!ventas || ventas.length === 0) {
        alert("No hay datos para exportar");
        return;
    }

    let csv = "ID,Fecha,Total,Impuestos,Metodo\n";

    ventas.forEach(v => {
        const fecha = v.fechaVenta ? new Date(v.fechaVenta).toLocaleString() : "";
        const total = v.total || 0;
        const impuestos = v.impuestos || 0;
        const metodo = v.metodoPago || "";

        csv += `${v.idVenta},"${fecha}",${total},${impuestos},"${metodo}"\n`;
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "reporte_ventas.csv";
    a.click();

    URL.revokeObjectURL(url);
}

// ================= RENDER =================
async function renderReportes() {
    const ventasOriginal = await getReports();

    if (!ventasOriginal) {
        document.getElementById("app").innerHTML = "<p>Error reportes</p>";
        return;
    }

    const tipoActual = document.getElementById("tipoFiltro")?.value || "dia";
    const valorActual = document.getElementById("valorFiltro")?.value || "";

    // ================= INPUT DINAMICO =================
    let inputFiltro = "";

    if (tipoActual === "dia") {
        inputFiltro = `<input type="date" id="valorFiltro" value="${valorActual}">`;
    } else if (tipoActual === "mes") {
        inputFiltro = `<input type="month" id="valorFiltro" value="${valorActual}">`;
    } else {
        inputFiltro = `<input type="number" id="valorFiltro" value="${valorActual}" placeholder="YYYY">`;
    }

    let html = `
        <h2>Reportes</h2>

        <h3>Filtros</h3>

        <select id="tipoFiltro" onchange="renderReportes()">
            <option value="dia" ${tipoActual === "dia" ? "selected" : ""}>Día</option>
            <option value="mes" ${tipoActual === "mes" ? "selected" : ""}>Mes</option>
            <option value="anio" ${tipoActual === "anio" ? "selected" : ""}>Año</option>
        </select>

        ${inputFiltro}

        <button onclick="renderReportes()">Filtrar</button>
        <button onclick="limpiarFiltro()">Limpiar</button>
        <button onclick="exportarCSV(window.ventasFiltradas)">Exportar CSV</button>

        <hr>
    `;

    // ================= FILTRADO =================
    const tipo = document.getElementById("tipoFiltro")?.value;
    const valor = document.getElementById("valorFiltro")?.value;

    const ventas = filtrarVentas(ventasOriginal, tipo, valor);

    window.ventasFiltradas = ventas;

    // ================= CALCULOS =================
    let totalVentas = 0;
    let totalImpuestos = 0;

    let porMetodo = {};
    let porFecha = {};
    let masVendidos = {};

    ventas.forEach(v => {

        const total = parseFloat(v.total) || 0;
        const impuestos = parseFloat(v.impuestos) || 0;
        const metodo = v.metodoPago || "SIN_METODO";

        const fecha = v.fechaVenta
            ? new Date(v.fechaVenta).toISOString().split("T")[0]
            : "SIN_FECHA";

        totalVentas += total;
        totalImpuestos += impuestos;

        // metodo
        if (!porMetodo[metodo]) porMetodo[metodo] = 0;
        porMetodo[metodo] += total;

        // fecha
        if (!porFecha[fecha]) porFecha[fecha] = 0;
        porFecha[fecha] += total;

        // mas vendidos
        if (v.detalles) {
            v.detalles.forEach(d => {
                if (!masVendidos[d.idComponente]) {
                    masVendidos[d.idComponente] = 0;
                }
                masVendidos[d.idComponente] += d.cantidad;
            });
        }
    });

    const promedio = ventas.length ? totalVentas / ventas.length : 0;

    // ================= INDICADORES =================
    let metodoTop = "";
    let maxMetodo = 0;

    for (let m in porMetodo) {
        if (porMetodo[m] > maxMetodo) {
            maxMetodo = porMetodo[m];
            metodoTop = m;
        }
    }

    let mejorDia = "";
    let maxDia = 0;

    for (let f in porFecha) {
        if (porFecha[f] > maxDia) {
            maxDia = porFecha[f];
            mejorDia = f;
        }
    }

    let totalProductos = 0;

    ventas.forEach(v => {
        if (v.detalles) {
            v.detalles.forEach(d => {
                totalProductos += d.cantidad;
            });
        }
    });

    // ================= RANKING =================
    let ranking = Object.entries(masVendidos)
        .map(([id, cantidad]) => ({ id, cantidad }))
        .sort((a, b) => b.cantidad - a.cantidad);

    // ================= HTML =================
    html += `
        <h3>Resumen general</h3>
        <p><b>Total vendido:</b> $${totalVentas.toFixed(2)}</p>
        <p><b>Total impuestos:</b> $${totalImpuestos.toFixed(2)}</p>
        <p><b>Número de ventas:</b> ${ventas.length}</p>
        <p><b>Promedio por venta:</b> $${promedio.toFixed(2)}</p>

        <hr>

        <h3>Indicadores</h3>
        <p><b>Método más usado:</b> ${metodoTop || "-"}</p>
        <p><b>Día con más ventas:</b> ${mejorDia || "-"}</p>
        <p><b>Total de productos vendidos:</b> ${totalProductos}</p>

        <hr>

        <h3>Ventas por método</h3>
        <canvas id="chartMetodo"></canvas>

        <hr>

        <h3>Ventas por día</h3>
        <canvas id="chartFecha"></canvas>
    `;

    // ================= MAS VENDIDOS =================
    html += `<hr><h3>Componentes más vendidos</h3>`;

    if (ranking.length === 0) {
        html += "<p>No hay datos</p>";
    } else {
        ranking.slice(0, 10).forEach((item, i) => {
            html += `<p>${i + 1}. Componente ${item.id} - ${item.cantidad}</p>`;
        });
    }

    // ================= TABLA =================
    html += `
        <hr>
        <h3>Detalle de ventas</h3>

        <table border="1">
            <tr>
                <th>ID</th>
                <th>Fecha</th>
                <th>Total</th>
                <th>Método</th>
            </tr>
    `;

    ventas.forEach(v => {
        html += `
            <tr>
                <td>${v.idVenta}</td>
                <td>${v.fechaVenta ? new Date(v.fechaVenta).toLocaleString() : "-"}</td>
                <td>$${(parseFloat(v.total) || 0).toFixed(2)}</td>
                <td>${v.metodoPago || "-"}</td>
            </tr>
        `;
    });

    html += "</table>";

    document.getElementById("app").innerHTML = html;

    // ================= GRAFICAS =================
    const ctxMetodo = document.getElementById("chartMetodo");
    const ctxFecha = document.getElementById("chartFecha");

    if (ctxMetodo) {
        new Chart(ctxMetodo, {
            type: "bar",
            data: {
                labels: Object.keys(porMetodo),
                datasets: [{
                    label: "Ventas por método",
                    data: Object.values(porMetodo)
                }]
            }
        });
    }

    if (ctxFecha) {
        new Chart(ctxFecha, {
            type: "line",
            data: {
                labels: Object.keys(porFecha),
                datasets: [{
                    label: "Ventas por día",
                    data: Object.values(porFecha)
                }]
            }
        });
    }
}

// ================= LIMPIAR =================
function limpiarFiltro() {
    document.getElementById("valorFiltro").value = "";
    renderReportes();
}

// ================= GLOBAL =================
window.renderReportes = renderReportes;
window.limpiarFiltro = limpiarFiltro;
window.exportarCSV = exportarCSV;