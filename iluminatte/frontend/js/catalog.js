function renderCatalog() {
    api.get("/componentes").then(productos => {

        if (!productos) {
            document.getElementById("app").innerHTML = "<p>Error cargando catálogo</p>";
            return;
        }

        let html = `
            <h2>Catálogo</h2>

            <label>Cliente:</label>
            <select id="clienteSelect"></select>

            <br><br>

            <label>Método de pago:</label>
            <input id="metodoPago" placeholder="Ej: EFECTIVO o CREDITO">

            <table border="1" style="margin-top:10px;">
                <tr>
                    <th>Nombre</th>
                    <th>Precio</th>
                    <th>Acción</th>
                </tr>
        `;

        productos.forEach(p => {
            html += `
                <tr>
                    <td>${p.nombreComponente}</td>
                    <td>$${p.precioVenta}</td>
                    <td>
                        <button onclick="agregarProducto(${p.idComponente}, '${p.nombreComponente}', ${p.precioVenta})">
                            Agregar
                        </button>
                    </td>
                </tr>
            `;
        });

        html += `
            </table>

            <h3>Carrito</h3>
            <div id="carrito"></div>

            <button onclick="finalizarVenta()">✅ Finalizar venta</button>
            <button onclick="cancelarVenta()">❌ Cancelar venta</button>
        `;

        document.getElementById("app").innerHTML = html;

        cargarClientesSelect();
        renderCarrito();
    });
}