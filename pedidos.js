
// ============================================
// COMPUNOVA - GESTIÓN DE PEDIDOS
// ============================================

const CLAVE_PEDIDOS = "store_pedidos";

const URL_SERVIDOR = "https://tech-8uas.onrender.com/api/pedidos";

const tablaPedidos = document.getElementById("orders-table");

// ============================================
// FUNCIONES DE SEGURIDAD Y FORMATO
// ============================================

function escaparHTML(texto) {
    return String(texto ?? "").replace(/[&<>"']/g, function(caracter) {
        const entidades = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entidades[caracter];
    });
}

function formatoPrecio(precio) {
    return Number(precio || 0).toLocaleString("es-DO");
}

// ============================================
// OBTENER PEDIDOS GUARDADOS LOCALMENTE
// ============================================

function obtenerPedidosLocales() {
    try {
        const pedidos = JSON.parse(
            localStorage.getItem(CLAVE_PEDIDOS)
        );

        return Array.isArray(pedidos) ? pedidos : [];

    } catch (error) {
        console.error("Error al leer pedidos locales:", error);
        return [];
    }
}

// ============================================
// MOSTRAR LOS PRODUCTOS DE CADA PEDIDO
// ============================================

function mostrarProductos(productos) {

    if (!Array.isArray(productos) || productos.length === 0) {
        return "Sin productos";
    }

    return productos.map(function(producto) {

        const nombre = escaparHTML(
            producto.nombre || producto.name || producto.id || "Producto"
        );

        const cantidad = Number(
            producto.cantidad ?? producto.quantity ?? 1
        );

        const precio = Number(
            producto.precio ?? producto.price ?? 0
        );

        const subtotal = cantidad * precio;

        return `
            <div class="producto-pedido">
                <strong>${nombre}</strong>

                <div>Cantidad: ${cantidad}</div>

                <div>
                    Precio: RD$ ${formatoPrecio(precio)}
                </div>

                <div>
                    Subtotal: RD$ ${formatoPrecio(subtotal)}
                </div>
            </div>
        `;

    }).join("");
}

// ============================================
// COMBINAR PEDIDOS SIN DUPLICARLOS
// ============================================

function combinarPedidos(pedidosServidor, pedidosLocales) {

    const pedidos = new Map();

    pedidosLocales.forEach(function(pedido, indice) {
        const identificador = String(
            pedido.id || pedido.numero_pedido || `local-${indice}`
        );

        pedidos.set(identificador, pedido);
    });

    pedidosServidor.forEach(function(pedido, indice) {

        const identificador = String(
            pedido.numero_pedido || pedido.id || `servidor-${indice}`
        );

        pedidos.set(identificador, pedido);
    });

    return Array.from(pedidos.values()).sort(function(a, b) {
        return new Date(b.fecha || 0) - new Date(a.fecha || 0);
    });
}

// ============================================
// DIBUJAR PEDIDOS EN LA TABLA
// ============================================

function dibujarPedidos(pedidos) {

    if (!tablaPedidos) return;

    tablaPedidos.innerHTML = "";

    if (pedidos.length === 0) {

        tablaPedidos.innerHTML = `
            <tr>
                <td colspan="6">
                    Todavía no hay pedidos registrados.
                </td>
            </tr>
        `;

        return;
    }

    pedidos.forEach(function(pedido) {

        const fila = document.createElement("tr");

        const identificador = pedido.numero_pedido || pedido.id || "Sin ID";

        const productosHTML = mostrarProductos(pedido.productos);

        fila.innerHTML = `
            <td>${escaparHTML(identificador)}</td>

            <td>${escaparHTML(pedido.cliente || pedido.nombre || "Sin nombre")}</td>

            <td class="productos-columna">
                ${productosHTML}
            </td>

            <td>
                RD$ ${formatoPrecio(pedido.total)}
            </td>

            <td>${escaparHTML(pedido.estado || "Pendiente")}</td>

            <td>${escaparHTML(pedido.fecha || "Sin fecha")}</td>
        `;

        tablaPedidos.appendChild(fila);
    });
}

// ============================================
// CONSULTAR PEDIDOS DESDE SUPABASE / RENDER
// ============================================

async function mostrarPedidos() {

    if (!tablaPedidos) {
        console.error("No se encontró la tabla de pedidos.");
        return;
    }

    tablaPedidos.innerHTML = `
        <tr>
            <td colspan="6">Consultando pedidos...</td>
        </tr>
    `;

    try {

        const respuesta = await fetch(URL_SERVIDOR);

        if (!respuesta.ok) {
            throw new Error("El servidor respondió con el error " + respuesta.status);
        }

        const pedidosServidor = await respuesta.json();

        if (!Array.isArray(pedidosServidor)) {
            throw new Error("La respuesta del servidor no tiene el formato esperado.");
        }

        const pedidosLocales = obtenerPedidosLocales();

        const pedidosCombinados = combinarPedidos(
            pedidosServidor,
            pedidosLocales
        );

        dibujarPedidos(pedidosCombinados);

        console.log("Pedidos recibidos del servidor:", pedidosServidor);

    } catch (error) {

        console.error("Error al consultar pedidos:", error);

        // Si el servidor falla, mostrar los pedidos locales disponibles.
        const pedidosLocales = obtenerPedidosLocales();

        if (pedidosLocales.length > 0) {

            dibujarPedidos(pedidosLocales);

            console.warn("Se están mostrando pedidos locales porque el servidor no respondió.");

        } else {

            tablaPedidos.innerHTML = `
                <tr>
                    <td colspan="6">
                        No se pudieron consultar los pedidos.
                        Comprueba la conexión con el servidor.
                    </td>
                </tr>
            `;
        }
    }
}

// ============================================
// INICIAR
// ============================================

mostrarPedidos();
