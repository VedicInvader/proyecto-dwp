// ================= DASHBOARD =================
async function renderDashboard() {

    const ventas = await api.get("/ventas");

    if (!ventas) {
        document.getElementById("app").innerHTML = "<p>Error cargando dashboard</p>";
        return;
    }

    // ================= CALCULOS =================
    let totalVentas = ventas.length;
    let ingresos = 0;
    let hoy = new Date().toISOString().split("T")[0];
    let ventasHoy = 0;

    ventas.forEach(v => {
        ingresos += parseFloat(v.total) || 0;

        if (v.fechaVenta && v.fechaVenta.startsWith(hoy)) {
            ventasHoy++;
        }
    });

    // últimas 5 ventas
    const ultimas = ventas.slice(-5).reverse();

    // ================= HTML =================
    let html = `
        <h2>Dashboard</h2>

        <div class="dashboard-cards">
            <div class="card">
                <h3>${totalVentas}</h3>
                <p>Ventas totales</p>
            </div>

            <div class="card">
                <h3>$${ingresos.toFixed(2)}</h3>
                <p>Ingresos</p>
            </div>

            <div class="card">
                <h3>${ventasHoy}</h3>
                <p>Ventas hoy</p>
            </div>
        </div>

        <h3>Accesos rápidos</h3>
        <div class="dashboard-actions">
            <button onclick="navigate('sales')">Nueva venta</button>
            <button onclick="navigate('inventory')">Inventario</button>
            <button onclick="navigate('reports')">Reportes</button>
        </div>

        <h3>Últimas ventas</h3>
        <table class="tabla">
            <tr>
                <th>ID</th>
                <th>Fecha</th>
                <th>Total</th>
                <th>Método</th>
            </tr>
    `;

    ultimas.forEach(v => {
        html += `
            <tr>
                <td>${v.idVenta}</td>
                <td>${v.fechaVenta ? new Date(v.fechaVenta).toLocaleString() : "-"}</td>
                <td>$${(parseFloat(v.total) || 0).toFixed(2)}</td>
                <td>${v.metodoPago || "-"}</td>
            </tr>
        `;
    });

    html += `</table>`;

    document.getElementById("app").innerHTML = html;
}

// ================= GLOBAL =================
window.renderDashboard = renderDashboard;