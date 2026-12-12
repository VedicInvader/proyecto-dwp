// ================= CONFIG =================
const API_URL = "http://localhost:8080/api";
let token = localStorage.getItem("token");

// ================= FETCH UTIL =================
async function fetchJSON(url, options = {}) {
    try {
        const res = await fetch(url, options);

        if (!res.ok) {
            console.error("Error:", res.status, url);
            return [];
        }

        const data = await res.json();
        return Array.isArray(data) ? data : [];

    } catch (err) {
        console.error("Fetch error:", err);
        return [];
    }
}

// ================= BACKEND =================
async function cargarInventarioBackend() {
    return await fetchJSON(`${API_URL}/catalog/componentes`);
}

async function cargarClientesBackend() {
    return await fetchJSON(`${API_URL}/customers`);
}

async function cargarVentasBackend() {
    return await fetchJSON(`${API_URL}/reports/ventas`);
}

async function crearVentaBackend(total) {
    try {
        await fetch(`${API_URL}/sales`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({
                idCliente: 1,
                total: total
            })
        });
    } catch (err) {
        console.error("Error venta:", err);
    }
}

// ================= VARIABLES =================
let inventario = [];
let clientes = [];
let ventas = [];
let carrito = [];

// ================= VISTAS =================
async function cambiarVista(vista) {
    document.querySelectorAll('.menu button').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`btn${capitalize(vista)}`).classList.add('active');

    if (vista === "puntoVenta") {
        inventario = await cargarInventarioBackend();
        renderPuntoVenta();
    }

    if (vista === "inventario") {
        inventario = await cargarInventarioBackend();
        renderInventario();
    }

    if (vista === "clientes") {
        clientes = await cargarClientesBackend();
        renderClientes();
    }

    if (vista === "reportes") {
        ventas = await cargarVentasBackend();
        renderReportes();
    }
}

// ================= PUNTO DE VENTA =================
function renderPuntoVenta() {
    let html = `
        <h2>Productos</h2>
        <table border="1">
            <tr>
                <th>Nombre</th>
                <th>Precio</th>
                <th></th>
            </tr>
    `;

    inventario.forEach(p => {
        html += `
            <tr>
                <td>${p.nombreComponente}</td>
                <td>$${p.precioVenta}</td>
                <td>
                    <button onclick="agregarAlCarrito(${p.idComponente})">
                        Agregar
                    </button>
                </td>
            </tr>
        `;
    });

    html += `</table>
        <h3>Carrito</h3>
        <div id="carrito"></div>
        <button onclick="finalizarVenta()">Finalizar venta</button>
    `;

    document.getElementById("contenido").innerHTML = html;
    actualizarCarrito();
}

// ================= CARRITO =================
function agregarAlCarrito(id) {
    const prod = inventario.find(p => p.idComponente === id);
    if (!prod) return;

    const item = carrito.find(i => i.id === id);

    if (item) {
        item.cantidad++;
    } else {
        carrito.push({
            id: prod.idComponente,
            nombre: prod.nombreComponente,
            precio: prod.precioVenta,
            cantidad: 1
        });
    }

    actualizarCarrito();
}

function actualizarCarrito() {
    let html = "";
    let total = 0;

    carrito.forEach(i => {
        total += i.precio * i.cantidad;
        html += `<p>${i.nombre} x${i.cantidad}</p>`;
    });

    html += `<h3>Total: $${total}</h3>`;

    document.getElementById("carrito").innerHTML = html;
}

// ================= FINALIZAR =================
async function finalizarVenta() {
    if (carrito.length === 0) {
        alert("Carrito vacío");
        return;
    }

    const total = carrito.reduce((sum, i) => sum + i.precio * i.cantidad, 0);

    await crearVentaBackend(total);

    alert("Venta registrada");

    carrito = [];
    actualizarCarrito();
}

// ================= INVENTARIO =================
function renderInventario() {
    let html = "<h2>Inventario</h2><table border='1'>";

    inventario.forEach(p => {
        html += `
            <tr>
                <td>${p.nombreComponente}</td>
                <td>${p.stock || "-"}</td>
            </tr>
        `;
    });

    html += "</table>";

    document.getElementById("contenido").innerHTML = html;
}

// ================= CLIENTES =================
function renderClientes() {
    let html = "<h2>Clientes</h2><table border='1'>";

    clientes.forEach(c => {
        html += `
            <tr>
                <td>${c.nombre}</td>
                <td>${c.email}</td>
            </tr>
        `;
    });

    html += "</table>";

    document.getElementById("contenido").innerHTML = html;
}

// ================= REPORTES =================
function renderReportes() {
    let html = "<h2>Ventas</h2><table border='1'>";

    ventas.forEach(v => {
        html += `
            <tr>
                <td>${v.idVenta || "-"}</td>
                <td>$${v.total}</td>
            </tr>
        `;
    });

    html += "</table>";

    document.getElementById("contenido").innerHTML = html;
}

// ================= UTILS =================
function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// ================= INIT =================
window.onload = function () {
    cambiarVista("puntoVenta");
};


// // ========== FUNCIONALIDAD DE MODO OSCURO ==========
// // Verificar preferencia guardada
// const currentTheme = localStorage.getItem('theme');
// if (currentTheme === 'dark') {
//     document.documentElement.setAttribute('data-theme', 'dark');
//     document.getElementById('theme-toggle').checked = true;
// }

// // Event listener para el switch
// document.addEventListener('DOMContentLoaded', function() {
//     const toggleSwitch = document.getElementById('theme-toggle');
    
//     if (toggleSwitch) {
//         toggleSwitch.addEventListener('change', function(e) {
//             if (e.target.checked) {
//                 document.documentElement.setAttribute('data-theme', 'dark');
//                 localStorage.setItem('theme', 'dark');
//             } else {
//                 document.documentElement.setAttribute('data-theme', 'light');
//                 localStorage.setItem('theme', 'light');
//             }
//         });
//     }
// });

// // ========== DATOS INICIALES - COMPONENTES ELECTRÓNICOS ==========
// let inventario = [
//     // Microcontroladores
//     { id: 1, nombre: "ESP32 DevKit V1", precio: 180, stock: 25, categoria: "Microcontroladores", sku: "ESP-001" },
//     { id: 2, nombre: "Arduino Uno R3", precio: 320, stock: 15, categoria: "Microcontroladores", sku: "ARD-001" },
//     { id: 3, nombre: "Raspberry Pi 4 4GB", precio: 2450, stock: 8, categoria: "Microcontroladores", sku: "RBP-004" },
//     { id: 4, nombre: "ESP8266 NodeMCU", precio: 140, stock: 30, categoria: "Microcontroladores", sku: "ESP-002" },
    
//     // Motores
//     { id: 5, nombre: "Servomotor SG90", precio: 85, stock: 50, categoria: "Motores", sku: "SRV-001" },
//     { id: 6, nombre: "Motor a pasos NEMA 17", precio: 420, stock: 12, categoria: "Motores", sku: "MTR-017" },
//     { id: 7, nombre: "Motor DC 3-6V", precio: 45, stock: 100, categoria: "Motores", sku: "MTR-001" },
//     { id: 8, nombre: "Driver L298N", precio: 95, stock: 20, categoria: "Motores", sku: "DRV-001" },
//     { id: 9, nombre: "Servomotor MG996R", precio: 210, stock: 18, categoria: "Motores", sku: "SRV-002" },
    
//     // Cables y conectores
//     { id: 10, nombre: "Cables Dupont (40 pzas)", precio: 65, stock: 60, categoria: "Cables", sku: "CBL-001" },
//     { id: 11, nombre: "Cable USB A-B", precio: 45, stock: 35, categoria: "Cables", sku: "CBL-002" },
//     { id: 12, nombre: "Jumper cables (kit 120pz)", precio: 110, stock: 25, categoria: "Cables", sku: "CBL-003" },
//     { id: 13, nombre: "Conectores JST (10 pares)", precio: 35, stock: 45, categoria: "Conectores", sku: "CNT-001" },
    
//     // Sensores
//     { id: 14, nombre: "Sensor ultrasónico HC-SR04", precio: 70, stock: 30, categoria: "Sensores", sku: "SNS-001" },
//     { id: 15, nombre: "Sensor DHT22 (temp/humedad)", precio: 95, stock: 22, categoria: "Sensores", sku: "SNS-002" },
//     { id: 16, nombre: "Sensor infrarrojo", precio: 40, stock: 40, categoria: "Sensores", sku: "SNS-003" },
//     { id: 17, nombre: "Joystick analógico", precio: 55, stock: 28, categoria: "Sensores", sku: "SNS-004" },
    
//     // Componentes pasivos
//     { id: 18, nombre: "Resistencias 1/4W (500 pzas)", precio: 120, stock: 15, categoria: "Pasivos", sku: "PAS-001" },
//     { id: 19, nombre: "Capacitores electrolíticos (kit)", precio: 140, stock: 12, categoria: "Pasivos", sku: "PAS-002" },
//     { id: 20, nombre: "LEDs surtidos (100 pzas)", precio: 90, stock: 25, categoria: "Pasivos", sku: "PAS-003" },
//     { id: 21, nombre: "Transistores BC547 (10 pzas)", precio: 30, stock: 50, categoria: "Pasivos", sku: "PAS-004" },
    
//     // Fuentes y baterías
//     { id: 22, nombre: "Fuente 5V 3A", precio: 210, stock: 10, categoria: "Fuentes", sku: "PSU-001" },
//     { id: 23, nombre: "Batería LiPo 3.7V 1200mAh", precio: 165, stock: 18, categoria: "Baterías", sku: "BAT-001" },
//     { id: 24, nombre: "Power bank 5V 2A", precio: 280, stock: 8, categoria: "Baterías", sku: "BAT-002" },
    
//     // Herramientas
//     { id: 25, nombre: "Multímetro digital", precio: 320, stock: 12, categoria: "Herramientas", sku: "TOOL-001" },
//     { id: 26, nombre: "Cautín 60W", precio: 180, stock: 15, categoria: "Herramientas", sku: "TOOL-002" },
//     { id: 27, nombre: "Estaño (rollo 100g)", precio: 140, stock: 20, categoria: "Herramientas", sku: "TOOL-003" },
//     { id: 28, nombre: "Protoboard 830 puntos", precio: 110, stock: 18, categoria: "Herramientas", sku: "TOOL-004" }
// ];

// let clientes = [
//     { id: 1, nombre: "Juan Pérez", email: "juan@email.com", telefono: "555-0101", direccion: "Calle Principal 123", tipo: "Hobbista" },
//     { id: 2, nombre: "María García", email: "maria@email.com", telefono: "555-0102", direccion: "Av. Central 456", tipo: "Profesional" },
//     { id: 3, nombre: "Carlos López", email: "carlos@email.com", telefono: "555-0103", direccion: "Plaza Mayor 789", tipo: "Estudiante" },
//     { id: 4, nombre: "Tech Solutions SA", email: "ventas@techsolutions.com", telefono: "555-0201", direccion: "Parque Industrial", tipo: "Empresa" },
//     { id: 5, nombre: "Ana Martínez", email: "ana@email.com", telefono: "555-0104", direccion: "Calle Roble 456", tipo: "Hobbista" }
// ];

// let ventas = [
//     { fecha: "2024-01-15", total: 850, productos: 3, folio: 1001, cliente: "Juan Pérez" },
//     { fecha: "2024-01-16", total: 1250, productos: 2, folio: 1002, cliente: "Tech Solutions SA" },
//     { fecha: "2024-01-16", total: 320, productos: 4, folio: 1003, cliente: "Ana Martínez" },
//     { fecha: "2024-01-17", total: 2100, productos: 5, folio: 1004, cliente: "Carlos López" },
//     { fecha: "2024-01-17", total: 560, productos: 7, folio: 1005, cliente: "María García" }
// ];

// let carrito = [];
// let siguienteId = 29;
// let siguienteFolio = 1006;

// // ========== FUNCIONES PRINCIPALES ==========
// function cambiarVista(vista) {
//     document.querySelectorAll('.menu button').forEach(btn => btn.classList.remove('active'));
//     document.getElementById(`btn${vista.charAt(0).toUpperCase() + vista.slice(1)}`).classList.add('active');

//     switch(vista) {
//         case 'puntoVenta':
//             cargarPuntoVenta();
//             break;
//         case 'reportes':
//             cargarReportes();
//             break;
//         case 'inventario':
//             cargarInventario();
//             break;
//         case 'clientes':
//             cargarClientes();
//             break;
//     }
// }

// // ========== PUNTO DE VENTA CON BUSCADOR ==========
// function cargarPuntoVenta() {
//     let categorias = [...new Set(inventario.map(p => p.categoria))];
//     let totalProductos = inventario.filter(p => p.stock > 0).length;
    
//     let html = `
//         <div class="venta-grid">
//             <div class="venta-columna">
//                 <h2 style="color: #0066cc; margin-bottom: 20px;">📋 Componentes Electrónicos</h2>
                
//                 <!-- BUSCADOR -->
//                 <div style="margin-bottom: 15px;">
//                     <input type="text" id="buscadorProductos" class="buscador" 
//                            placeholder="🔍 Buscar por nombre, SKU o categoría..."
//                            onkeyup="filtrarProductos()">
//                 </div>
                
//                 <div id="listaProductos">
//     `;

//     categorias.sort().forEach(categoria => {
//         let productosCategoria = inventario.filter(p => p.categoria === categoria && p.stock > 0);
//         if (productosCategoria.length > 0) {
//             html += `
//                 <h3 style="color: #1a1a1a; margin: 20px 0 10px 0; border-bottom: 2px solid #0066cc; padding-bottom: 5px;">
//                     ${categoria} (${productosCategoria.length})
//                 </h3>
//                 <table>
//                     <thead>
//                         <tr>
//                             <th>SKU</th>
//                             <th>Producto</th>
//                             <th>Precio</th>
//                             <th>Stock</th>
//                             <th>Acción</th>
//                         </tr>
//                     </thead>
//                     <tbody>
//             `;

//             productosCategoria.forEach(producto => {
//                 html += `
//                     <tr class="producto-row" data-nombre="${producto.nombre.toLowerCase()}" 
//                         data-sku="${producto.sku.toLowerCase()}" data-categoria="${producto.categoria.toLowerCase()}">
//                         <td><small>${producto.sku}</small></td>
//                         <td>${producto.nombre}</td>
//                         <td>$${producto.precio.toFixed(2)}</td>
//                         <td>${producto.stock}</td>
//                         <td>
//                             <button class="btn btn-azul" onclick="agregarAlCarrito(${producto.id})">
//                                 ➕ Agregar
//                             </button>
//                         </td>
//                     </tr>
//                 `;
//             });

//             html += `
//                     </tbody>
//                 </table>
//             `;
//         }
//     });

//     html += `
//                 </div>
//                 <!-- CONTADOR DE RESULTADOS -->
//                 <div id="resultadoProductos" class="resultado-contador">
//                     Mostrando ${totalProductos} productos disponibles
//                 </div>
//             </div>

//             <div class="venta-columna">
//                 <h2 style="color: #0066cc; margin-bottom: 20px;">🛒 Carrito de Compras</h2>
//                 <div id="carritoContenido"></div>
//                 <button class="btn btn-negro w-100 mt-20" onclick="finalizarVenta()" style="padding: 15px; font-size: 1.2em;">
//                     ✅ Finalizar Venta
//                 </button>
//                 <div id="ticket" class="ticket" style="display: none;"></div>
//             </div>
//         </div>
//     `;

//     document.getElementById('contenido').innerHTML = html;
//     actualizarCarrito();
// }

// function filtrarProductos() {
//     let texto = document.getElementById('buscadorProductos').value.toLowerCase();
//     let rows = document.querySelectorAll('.producto-row');
//     let contador = 0;
    
//     rows.forEach(row => {
//         let nombre = row.getAttribute('data-nombre');
//         let sku = row.getAttribute('data-sku');
//         let categoria = row.getAttribute('data-categoria');
        
//         if (nombre.includes(texto) || sku.includes(texto) || categoria.includes(texto)) {
//             row.style.display = '';
//             contador++;
//         } else {
//             row.style.display = 'none';
//         }
//     });
    
//     let resultadoDiv = document.getElementById('resultadoProductos');
//     let totalProductos = document.querySelectorAll('.producto-row').length;
    
//     if (resultadoDiv) {
//         if (texto === '') {
//             resultadoDiv.innerHTML = `Mostrando ${totalProductos} productos disponibles`;
//         } else {
//             resultadoDiv.innerHTML = `Mostrando ${contador} de ${totalProductos} productos (filtrado: "${texto}")`;
//         }
//     }
// }

// // ========== FUNCIONES DEL CARRITO ==========
// function agregarAlCarrito(id) {
//     let producto = inventario.find(p => p.id === id);
//     if (producto && producto.stock > 0) {
//         let itemCarrito = carrito.find(item => item.id === id);
//         if (itemCarrito) {
//             itemCarrito.cantidad++;
//         } else {
//             carrito.push({
//                 id: producto.id,
//                 nombre: producto.nombre,
//                 sku: producto.sku,
//                 precio: producto.precio,
//                 cantidad: 1
//             });
//         }
//         producto.stock--;
//         actualizarCarrito();
//         filtrarProductos();
//     }
// }

// function actualizarCarrito() {
//     let carritoContenido = document.getElementById('carritoContenido');
//     if (!carritoContenido) return;

//     if (carrito.length === 0) {
//         carritoContenido.innerHTML = '<div class="carrito-vacio">🛒 El carrito está vacío</div>';
//         return;
//     }

//     let total = 0;
//     let html = `
//         <table>
//             <thead>
//                 <tr>
//                     <th>Producto</th>
//                     <th>Cantidad</th>
//                     <th>P/U</th>
//                     <th>Subtotal</th>
//                     <th></th>
//                 </tr>
//             </thead>
//             <tbody>
//     `;

//     carrito.forEach(item => {
//         let subtotal = item.precio * item.cantidad;
//         total += subtotal;
//         html += `
//             <tr>
//                 <td><small>${item.sku}</small><br>${item.nombre}</td>
//                 <td>${item.cantidad}</td>
//                 <td>$${item.precio.toFixed(2)}</td>
//                 <td>$${subtotal.toFixed(2)}</td>
//                 <td>
//                     <button class="btn btn-rojo" onclick="eliminarDelCarrito(${item.id})" style="padding: 5px 10px;">✖</button>
//                 </td>
//             </tr>
//         `;
//     });

//     html += `
//             </tbody>
//             <tfoot>
//                 <tr>
//                     <th colspan="3">TOTAL:</th>
//                     <th>$${total.toFixed(2)}</th>
//                     <th></th>
//                 </tr>
//             </tfoot>
//         </table>
//     `;

//     carritoContenido.innerHTML = html;
// }

// function eliminarDelCarrito(id) {
//     let index = carrito.findIndex(item => item.id === id);
//     if (index !== -1) {
//         let item = carrito[index];
//         let producto = inventario.find(p => p.id === id);
//         if (producto) {
//             producto.stock += item.cantidad;
//         }
//         carrito.splice(index, 1);
//         actualizarCarrito();
//     }
// }

// function finalizarVenta() {
//     if (carrito.length === 0) {
//         alert('❌ El carrito está vacío');
//         return;
//     }

//     let total = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
//     let cantidadProductos = carrito.reduce((sum, item) => sum + item.cantidad, 0);

//     ventas.push({
//         fecha: new Date().toISOString().split('T')[0],
//         total: total,
//         productos: cantidadProductos,
//         folio: siguienteFolio++,
//         cliente: "Mostrador"
//     });

//     mostrarTicket(total);
    
//     carrito = [];
//     actualizarCarrito();
// }

// function mostrarTicket(total) {
//     let ticket = document.getElementById('ticket');
//     let ticketHtml = `
//         <h3>🎫 TICKET DE VENTA</h3>
//         <p><strong>ILUMIATTE - Componentes Electrónicos</strong></p>
//         <p>Folio: ${siguienteFolio - 1}</p>
//         <p>Fecha: ${new Date().toLocaleString()}</p>
//         <hr>
//     `;

//     carrito.forEach(item => {
//         ticketHtml += `<p>${item.sku} - ${item.nombre} x${item.cantidad} = $${(item.precio * item.cantidad).toFixed(2)}</p>`;
//     });

//     ticketHtml += `
//         <hr>
//         <p><strong>TOTAL: $${total.toFixed(2)}</strong></p>
//         <p style="text-align: center; color: #0066cc;">⚡ ¡Gracias por su compra! ⚡</p>
//     `;

//     ticket.innerHTML = ticketHtml;
//     ticket.style.display = 'block';

//     setTimeout(() => {
//         ticket.style.display = 'none';
//     }, 10000);
// }

// // ========== REPORTES ==========
// function cargarReportes() {
//     let totalVentas = ventas.reduce((sum, v) => sum + v.total, 0);
//     let totalProductos = ventas.reduce((sum, v) => sum + v.productos, 0);
//     let promedioVenta = ventas.length > 0 ? totalVentas / ventas.length : 0;
//     let metaVentas = 50000;
//     let porcentajeMeta = (totalVentas / metaVentas) * 100;
    
//     let productosMasVendidos = [
//         { nombre: "ESP32 DevKit V1", cantidad: 45 },
//         { nombre: "Servomotor SG90", cantidad: 38 },
//         { nombre: "Cables Dupont", cantidad: 32 },
//         { nombre: "Arduino Uno", cantidad: 28 }
//     ];

//     let html = `
//         <h2 style="color: #0066cc; margin-bottom: 20px;">📊 Reportes y KPIs</h2>
        
//         <div class="reportes-grid">
//             <div class="kpi-card">
//                 <div class="kpi-titulo">Total Ventas</div>
//                 <span class="kpi-numero">$${totalVentas.toFixed(2)}</span>
//             </div>
//             <div class="kpi-card">
//                 <div class="kpi-titulo">Productos Vendidos</div>
//                 <span class="kpi-numero">${totalProductos}</span>
//             </div>
//             <div class="kpi-card">
//                 <div class="kpi-titulo">Ticket Promedio</div>
//                 <span class="kpi-numero">$${promedioVenta.toFixed(2)}</span>
//             </div>
//             <div class="kpi-card">
//                 <div class="kpi-titulo">Meta Mensual</div>
//                 <span class="kpi-numero">${porcentajeMeta.toFixed(1)}%</span>
//                 <div style="font-size: 0.8em;">Meta: $${metaVentas.toFixed(2)}</div>
//             </div>
//         </div>

//         <div style="background: #1a1a1a; color: white; padding: 15px; border-radius: 10px; margin-bottom: 20px;">
//             <strong>📅 Fecha actual:</strong> ${new Date().toLocaleDateString()}
//         </div>

//         <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px;">
//             <div class="table-container">
//                 <h3 style="color: #0066cc; margin: 0 0 15px 0;">🔥 Productos Más Vendidos</h3>
//                 <table>
//                     <thead>
//                         <tr>
//                             <th>Producto</th>
//                             <th>Cantidad</th>
//                         </tr>
//                     </thead>
//                     <tbody>
//                         ${productosMasVendidos.map(p => `
//                             <tr>
//                                 <td>${p.nombre}</td>
//                                 <td>${p.cantidad} pzas</td>
//                             </tr>
//                         `).join('')}
//                     </tbody>
//                 </table>
//             </div>

//             <div class="table-container">
//                 <h3 style="color: #0066cc; margin: 0 0 15px 0;">📦 Stock por Categoría</h3>
//                 <table>
//                     <thead>
//                         <tr>
//                             <th>Categoría</th>
//                             <th>Productos</th>
//                         </tr>
//                     </thead>
//                     <tbody>
//                         ${Object.entries(
//                             inventario.reduce((acc, p) => {
//                                 acc[p.categoria] = (acc[p.categoria] || 0) + 1;
//                                 return acc;
//                             }, {})
//                         ).map(([cat, count]) => `
//                             <tr>
//                                 <td>${cat}</td>
//                                 <td>${count}</td>
//                             </tr>
//                         `).join('')}
//                     </tbody>
//                 </table>
//             </div>
//         </div>

//         <h3 style="color: #0066cc; margin: 20px 0;">Historial de Ventas</h3>
//         <div class="table-container">
//             <table>
//                 <thead>
//                     <tr>
//                         <th>Folio</th>
//                         <th>Fecha</th>
//                         <th>Cliente</th>
//                         <th>Productos</th>
//                         <th>Total</th>
//                     </tr>
//                 </thead>
//                 <tbody>
//                     ${ventas.slice().reverse().map(venta => `
//                         <tr>
//                             <td>${venta.folio}</td>
//                             <td>${venta.fecha}</td>
//                             <td>${venta.cliente || 'Mostrador'}</td>
//                             <td>${venta.productos}</td>
//                             <td>$${venta.total.toFixed(2)}</td>
//                         </tr>
//                     `).join('')}
//                 </tbody>
//             </table>
//         </div>
//     `;

//     document.getElementById('contenido').innerHTML = html;
// }

// // ========== INVENTARIO CON BUSCADOR ==========
// function cargarInventario() {
//     let html = `
//         <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
//             <h2 style="color: #0066cc;">📦 Inventario - Componentes Electrónicos</h2>
//             <button class="btn btn-azul" onclick="mostrarFormularioProducto()">
//                 ➕ Nuevo Componente
//             </button>
//         </div>

//         <!-- BUSCADOR -->
//         <div style="margin-bottom: 15px;">
//             <input type="text" id="buscadorInventario" class="buscador" 
//                    placeholder="🔍 Buscar por nombre, SKU o categoría..."
//                    onkeyup="filtrarInventario()">
//         </div>

//         <div class="table-container">
//             <table>
//                 <thead>
//                     <tr>
//                         <th>SKU</th>
//                         <th>Categoría</th>
//                         <th>Producto</th>
//                         <th>Precio</th>
//                         <th>Stock</th>
//                         <th>Acciones</th>
//                     </tr>
//                 </thead>
//                 <tbody id="tablaInventario">
//     `;

//     inventario.forEach(producto => {
//         html += `
//             <tr class="inventario-row" data-nombre="${producto.nombre.toLowerCase()}" 
//                 data-sku="${producto.sku.toLowerCase()}" data-categoria="${producto.categoria.toLowerCase()}">
//                 <td><small>${producto.sku}</small></td>
//                 <td>${producto.categoria}</td>
//                 <td>${producto.nombre}</td>
//                 <td>$${producto.precio.toFixed(2)}</td>
//                 <td>${producto.stock}</td>
//                 <td>
//                     <button class="btn btn-azul" onclick="editarProducto(${producto.id})">✏️ Editar</button>
//                     <button class="btn btn-rojo" onclick="eliminarProducto(${producto.id})">🗑️ Eliminar</button>
//                 </td>
//             </tr>
//         `;
//     });

//     html += `
//                 </tbody>
//             </table>
//         </div>
        
//         <!-- CONTADOR DE RESULTADOS -->
//         <div id="resultadoInventario" class="resultado-contador">
//             Mostrando ${inventario.length} componentes
//         </div>
//     `;

//     document.getElementById('contenido').innerHTML = html;
// }

// function filtrarInventario() {
//     let texto = document.getElementById('buscadorInventario').value.toLowerCase();
//     let rows = document.querySelectorAll('.inventario-row');
//     let contador = 0;
    
//     rows.forEach(row => {
//         let nombre = row.getAttribute('data-nombre');
//         let sku = row.getAttribute('data-sku');
//         let categoria = row.getAttribute('data-categoria');
        
//         if (nombre.includes(texto) || sku.includes(texto) || categoria.includes(texto)) {
//             row.style.display = '';
//             contador++;
//         } else {
//             row.style.display = 'none';
//         }
//     });
    
//     let resultadoDiv = document.getElementById('resultadoInventario');
//     if (resultadoDiv) {
//         if (texto === '') {
//             resultadoDiv.innerHTML = `Mostrando ${inventario.length} componentes`;
//         } else {
//             resultadoDiv.innerHTML = `Mostrando ${contador} de ${inventario.length} componentes (filtrado: "${texto}")`;
//         }
//     }
// }

// // ========== CLIENTES CON BUSCADOR ==========
// function cargarClientes() {
//     let html = `
//         <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
//             <h2 style="color: #0066cc;">👥 Clientes</h2>
//             <button class="btn btn-azul" onclick="mostrarFormularioCliente()">
//                 ➕ Nuevo Cliente
//             </button>
//         </div>

//         <!-- BUSCADOR -->
//         <div style="margin-bottom: 15px;">
//             <input type="text" id="buscadorClientes" class="buscador" 
//                    placeholder="🔍 Buscar por nombre, email, teléfono o tipo..."
//                    onkeyup="filtrarClientes()">
//         </div>

//         <div class="table-container">
//             <table>
//                 <thead>
//                     <tr>
//                         <th>ID</th>
//                         <th>Nombre</th>
//                         <th>Tipo</th>
//                         <th>Email</th>
//                         <th>Teléfono</th>
//                         <th>Dirección</th>
//                         <th>Acciones</th>
//                     </tr>
//                 </thead>
//                 <tbody id="tablaClientes">
//     `;

//     clientes.forEach(cliente => {
//         html += `
//             <tr class="cliente-row" 
//                 data-nombre="${cliente.nombre.toLowerCase()}" 
//                 data-email="${cliente.email.toLowerCase()}" 
//                 data-telefono="${cliente.telefono.toLowerCase()}"
//                 data-tipo="${cliente.tipo.toLowerCase()}">
//                 <td>${cliente.id}</td>
//                 <td><strong>${cliente.nombre}</strong></td>
//                 <td><span style="background: #e3f2fd; padding: 3px 8px; border-radius: 12px; color: #1a1a1a;">${cliente.tipo}</span></td>
//                 <td>${cliente.email}</td>
//                 <td>${cliente.telefono}</td>
//                 <td>${cliente.direccion}</td>
//                 <td>
//                     <button class="btn btn-azul" onclick="editarCliente(${cliente.id})">✏️ Editar</button>
//                     <button class="btn btn-rojo" onclick="eliminarCliente(${cliente.id})">🗑️ Eliminar</button>
//                 </td>
//             </tr>
//         `;
//     });

//     html += `
//                 </tbody>
//             </table>
//         </div>
        
//         <!-- CONTADOR DE RESULTADOS -->
//         <div id="resultadoClientes" class="resultado-contador">
//             Mostrando ${clientes.length} clientes
//         </div>
//     `;

//     document.getElementById('contenido').innerHTML = html;
// }

// function filtrarClientes() {
//     let texto = document.getElementById('buscadorClientes').value.toLowerCase();
//     let rows = document.querySelectorAll('.cliente-row');
//     let contador = 0;
    
//     rows.forEach(row => {
//         let nombre = row.getAttribute('data-nombre');
//         let email = row.getAttribute('data-email');
//         let telefono = row.getAttribute('data-telefono');
//         let tipo = row.getAttribute('data-tipo');
        
//         if (nombre.includes(texto) || email.includes(texto) || telefono.includes(texto) || tipo.includes(texto)) {
//             row.style.display = '';
//             contador++;
//         } else {
//             row.style.display = 'none';
//         }
//     });
    
//     let resultadoDiv = document.getElementById('resultadoClientes');
//     if (resultadoDiv) {
//         if (texto === '') {
//             resultadoDiv.innerHTML = `Mostrando ${clientes.length} clientes`;
//         } else {
//             resultadoDiv.innerHTML = `Mostrando ${contador} de ${clientes.length} clientes (filtrado: "${texto}")`;
//         }
//     }
// }

// // ========== FUNCIONES CRUD PRODUCTOS ==========
// function mostrarFormularioProducto(producto = null) {
//     let modal = document.getElementById('modal');
//     let modalContent = document.getElementById('modalContent');
    
//     let categorias = [...new Set(inventario.map(p => p.categoria))].sort();
    
//     if (producto) {
//         modalContent.innerHTML = `
//             <h3 style="color: #0066cc; margin-bottom: 20px;">✏️ Editar Componente</h3>
//             <div class="form-group">
//                 <label>SKU:</label>
//                 <input type="text" id="editSku" value="${producto.sku}">
//             </div>
//             <div class="form-group">
//                 <label>Nombre:</label>
//                 <input type="text" id="editNombre" value="${producto.nombre}">
//             </div>
//             <div class="form-group">
//                 <label>Categoría:</label>
//                 <select id="editCategoria">
//                     ${categorias.map(cat => `
//                         <option value="${cat}" ${producto.categoria === cat ? 'selected' : ''}>${cat}</option>
//                     `).join('')}
//                     <option value="Nueva">➕ Nueva categoría...</option>
//                 </select>
//             </div>
//             <div class="form-group">
//                 <label>Precio ($):</label>
//                 <input type="number" id="editPrecio" value="${producto.precio}" step="0.01">
//             </div>
//             <div class="form-group">
//                 <label>Stock:</label>
//                 <input type="number" id="editStock" value="${producto.stock}">
//             </div>
//             <div style="display: flex; gap: 10px; justify-content: flex-end;">
//                 <button class="btn btn-negro" onclick="cerrarModal()">Cancelar</button>
//                 <button class="btn btn-azul" onclick="guardarEdicionProducto(${producto.id})">Guardar</button>
//             </div>
//         `;
//     } else {
//         modalContent.innerHTML = `
//             <h3 style="color: #0066cc; margin-bottom: 20px;">➕ Nuevo Componente Electrónico</h3>
//             <div class="form-group">
//                 <label>SKU:</label>
//                 <input type="text" id="nuevoSku" placeholder="Ej. ESP-001, MTR-017">
//             </div>
//             <div class="form-group">
//                 <label>Nombre:</label>
//                 <input type="text" id="nuevoNombre" placeholder="Ej. ESP32 DevKit V1">
//             </div>
//             <div class="form-group">
//                 <label>Categoría:</label>
//                 <select id="nuevoCategoria">
//                     ${categorias.map(cat => `
//                         <option value="${cat}">${cat}</option>
//                     `).join('')}
//                     <option value="Nueva">➕ Nueva categoría...</option>
//                 </select>
//             </div>
//             <div class="form-group">
//                 <label>Precio ($):</label>
//                 <input type="number" id="nuevoPrecio" placeholder="0.00" step="0.01">
//             </div>
//             <div class="form-group">
//                 <label>Stock inicial:</label>
//                 <input type="number" id="nuevoStock" placeholder="0">
//             </div>
//             <div style="display: flex; gap: 10px; justify-content: flex-end;">
//                 <button class="btn btn-negro" onclick="cerrarModal()">Cancelar</button>
//                 <button class="btn btn-azul" onclick="guardarNuevoProducto()">Guardar</button>
//             </div>
//         `;
//     }
    
//     modal.style.display = 'flex';
// }

// function guardarNuevoProducto() {
//     let sku = document.getElementById('nuevoSku').value.toUpperCase();
//     let nombre = document.getElementById('nuevoNombre').value;
//     let categoria = document.getElementById('nuevoCategoria').value;
//     let precio = parseFloat(document.getElementById('nuevoPrecio').value);
//     let stock = parseInt(document.getElementById('nuevoStock').value);

//     if (sku && nombre && precio > 0 && stock >= 0) {
//         inventario.push({
//             id: siguienteId++,
//             sku: sku,
//             nombre: nombre,
//             categoria: categoria,
//             precio: precio,
//             stock: stock
//         });
//         cerrarModal();
//         cargarInventario();
//     } else {
//         alert('❌ Por favor completa todos los campos correctamente');
//     }
// }

// function editarProducto(id) {
//     let producto = inventario.find(p => p.id === id);
//     if (producto) {
//         mostrarFormularioProducto(producto);
//     }
// }

// function guardarEdicionProducto(id) {
//     let producto = inventario.find(p => p.id === id);
//     if (producto) {
//         producto.sku = document.getElementById('editSku').value.toUpperCase();
//         producto.nombre = document.getElementById('editNombre').value;
//         producto.categoria = document.getElementById('editCategoria').value;
//         producto.precio = parseFloat(document.getElementById('editPrecio').value);
//         producto.stock = parseInt(document.getElementById('editStock').value);
//         cerrarModal();
//         cargarInventario();
//     }
// }

// function eliminarProducto(id) {
//     if (confirm('¿Estás seguro de eliminar este componente?')) {
//         let index = inventario.findIndex(p => p.id === id);
//         if (index !== -1) {
//             inventario.splice(index, 1);
//             cargarInventario();
//         }
//     }
// }

// // ========== FUNCIONES CRUD CLIENTES ==========
// function mostrarFormularioCliente(cliente = null) {
//     let modal = document.getElementById('modal');
//     let modalContent = document.getElementById('modalContent');
    
//     if (cliente) {
//         modalContent.innerHTML = `
//             <h3 style="color: #0066cc; margin-bottom: 20px;">✏️ Editar Cliente</h3>
//             <div class="form-group">
//                 <label>Nombre:</label>
//                 <input type="text" id="editNombre" value="${cliente.nombre}">
//             </div>
//             <div class="form-group">
//                 <label>Tipo:</label>
//                 <select id="editTipo">
//                     <option value="Hobbista" ${cliente.tipo === 'Hobbista' ? 'selected' : ''}>Hobbista</option>
//                     <option value="Estudiante" ${cliente.tipo === 'Estudiante' ? 'selected' : ''}>Estudiante</option>
//                     <option value="Profesional" ${cliente.tipo === 'Profesional' ? 'selected' : ''}>Profesional</option>
//                     <option value="Empresa" ${cliente.tipo === 'Empresa' ? 'selected' : ''}>Empresa</option>
//                 </select>
//             </div>
//             <div class="form-group">
//                 <label>Email:</label>
//                 <input type="email" id="editEmail" value="${cliente.email}">
//             </div>
//             <div class="form-group">
//                 <label>Teléfono:</label>
//                 <input type="text" id="editTelefono" value="${cliente.telefono}">
//             </div>
//             <div class="form-group">
//                 <label>Dirección:</label>
//                 <input type="text" id="editDireccion" value="${cliente.direccion}">
//             </div>
//             <div style="display: flex; gap: 10px; justify-content: flex-end;">
//                 <button class="btn btn-negro" onclick="cerrarModal()">Cancelar</button>
//                 <button class="btn btn-azul" onclick="guardarEdicionCliente(${cliente.id})">Guardar</button>
//             </div>
//         `;
//     } else {
//         modalContent.innerHTML = `
//             <h3 style="color: #0066cc; margin-bottom: 20px;">➕ Nuevo Cliente</h3>
//             <div class="form-group">
//                 <label>Nombre:</label>
//                 <input type="text" id="nuevoNombre" placeholder="Juan Pérez">
//             </div>
//             <div class="form-group">
//                 <label>Tipo:</label>
//                 <select id="nuevoTipo">
//                     <option value="Hobbista">Hobbista</option>
//                     <option value="Estudiante">Estudiante</option>
//                     <option value="Profesional">Profesional</option>
//                     <option value="Empresa">Empresa</option>
//                 </select>
//             </div>
//             <div class="form-group">
//                 <label>Email:</label>
//                 <input type="email" id="nuevoEmail" placeholder="juan@email.com">
//             </div>
//             <div class="form-group">
//                 <label>Teléfono:</label>
//                 <input type="text" id="nuevoTelefono" placeholder="555-0101">
//             </div>
//             <div class="form-group">
//                 <label>Dirección:</label>
//                 <input type="text" id="nuevoDireccion" placeholder="Calle Principal 123">
//             </div>
//             <div style="display: flex; gap: 10px; justify-content: flex-end;">
//                 <button class="btn btn-negro" onclick="cerrarModal()">Cancelar</button>
//                 <button class="btn btn-azul" onclick="guardarNuevoCliente()">Guardar</button>
//             </div>
//         `;
//     }
    
//     modal.style.display = 'flex';
// }

// function guardarNuevoCliente() {
//     let nombre = document.getElementById('nuevoNombre').value;
//     let tipo = document.getElementById('nuevoTipo').value;
//     let email = document.getElementById('nuevoEmail').value;
//     let telefono = document.getElementById('nuevoTelefono').value;
//     let direccion = document.getElementById('nuevoDireccion').value;

//     if (nombre && email && telefono) {
//         clientes.push({
//             id: siguienteId++,
//             nombre: nombre,
//             tipo: tipo,
//             email: email,
//             telefono: telefono,
//             direccion: direccion
//         });
//         cerrarModal();
//         cargarClientes();
//     } else {
//         alert('❌ Por favor completa todos los campos');
//     }
// }

// function editarCliente(id) {
//     let cliente = clientes.find(c => c.id === id);
//     if (cliente) {
//         mostrarFormularioCliente(cliente);
//     }
// }

// function guardarEdicionCliente(id) {
//     let cliente = clientes.find(c => c.id === id);
//     if (cliente) {
//         cliente.nombre = document.getElementById('editNombre').value;
//         cliente.tipo = document.getElementById('editTipo').value;
//         cliente.email = document.getElementById('editEmail').value;
//         cliente.telefono = document.getElementById('editTelefono').value;
//         cliente.direccion = document.getElementById('editDireccion').value;
//         cerrarModal();
//         cargarClientes();
//     }
// }

// function eliminarCliente(id) {
//     if (confirm('¿Estás seguro de eliminar este cliente?')) {
//         let index = clientes.findIndex(c => c.id === id);
//         if (index !== -1) {
//             clientes.splice(index, 1);
//             cargarClientes();
//         }
//     }
// }

// // ========== FUNCIONES UTILITARIAS ==========
// function cerrarModal() {
//     document.getElementById('modal').style.display = 'none';
// }

// window.onclick = function(event) {
//     let modal = document.getElementById('modal');
//     if (event.target === modal) {
//         modal.style.display = 'none';
//     }
// }

// window.onload = function() {
//     cambiarVista('puntoVenta');
// };