
/* =========================================
   COMPUNOVA - SISTEMA PRINCIPAL
   CARRITO, PRODUCTOS, BUSCADOR Y PEDIDOS
========================================= */

console.log("¡Bienvenido a CompuNova!");

// =========================================
// 1. CONFIGURACIÓN Y ALMACENAMIENTO
// =========================================

const CLAVE_PRODUCTOS = "store_productos";
const CLAVE_PEDIDOS = "store_pedidos";
const CLAVE_CARRITO = "compunova_carrito";

let carrito = cargarDatos(CLAVE_CARRITO, []);

const contenedorProductos = document.getElementById("product-grid");
const contadorCarrito = document.getElementById("cart-count");
const botonCarrito = document.getElementById("cart-button");
const buscador = document.getElementById("product-search");

const categorias = document.querySelectorAll(".category-card");

let categoriaSeleccionada = "";
let productoSeleccionado = null;

function cargarDatos(clave, valorPredeterminado) {
    try {
        const datos = JSON.parse(localStorage.getItem(clave));
        return datos !== null ? datos : valorPredeterminado;
    } catch (error) {
        console.error("Error al leer:", clave, error);
        return valorPredeterminado;
    }
}

function guardarCarrito() {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
}

function formatoPrecio(precio) {
    return "RD$ " + Number(precio).toLocaleString("es-DO");
}

// =========================================
// 2. PRODUCTOS DEL PANEL ADMINISTRATIVO
// =========================================

function obtenerProductosAdmin() {
    const productos = cargarDatos(CLAVE_PRODUCTOS, []);
    return Array.isArray(productos) ? productos : [];
}

function mostrarProductosAdmin() {

    if (!contenedorProductos) return;

    // Eliminar solamente las tarjetas administrativas anteriores.
    contenedorProductos
        .querySelectorAll(".admin-product-card")
        .forEach(tarjeta => tarjeta.remove());

    const productosAdmin = obtenerProductosAdmin();

    productosAdmin.forEach(function(producto) {

        const tarjeta = document.createElement("article");
        tarjeta.className = "product-card admin-product-card";

        const imagen = document.createElement("img");
        imagen.src = producto.imagen || "";
        imagen.alt = producto.nombre || "Producto";

        const informacion = document.createElement("div");
        informacion.className = "product-info";

        const categoria = document.createElement("span");
        categoria.className = "product-category";
        categoria.textContent = producto.categoria || "Otros";

        const nombre = document.createElement("h3");
        nombre.textContent = producto.nombre || "Producto";

        const precio = document.createElement("p");
        precio.className = "price";
        precio.textContent = formatoPrecio(producto.precio);

        const botonDetalles = document.createElement("button");
        botonDetalles.type = "button";
        botonDetalles.className = "product-button view-details";
        botonDetalles.dataset.id = producto.id;
        botonDetalles.textContent = "Ver detalles";

        const botonAgregar = document.createElement("button");
        botonAgregar.type = "button";
        botonAgregar.className = "product-button add-to-cart";
        botonAgregar.dataset.id = producto.id;
        botonAgregar.dataset.name = producto.nombre;
        botonAgregar.dataset.price = producto.precio;
        botonAgregar.textContent = "Agregar al carrito";

        informacion.append(
            categoria,
            nombre,
            precio,
            botonDetalles,
            botonAgregar
        );

        tarjeta.append(imagen, informacion);
        contenedorProductos.appendChild(tarjeta);

    });
}

// =========================================
// 3. AGREGAR PRODUCTOS AL CARRITO
// =========================================

function agregarProducto(id, nombre, precio) {

    precio = Number(precio);

    if (!nombre || !Number.isFinite(precio) || precio < 0) {
        console.error("Producto o precio inválido.");
        return;
    }

    const identificador = String(id || nombre);

    const existente = carrito.find(function(producto) {
        return String(producto.id) === identificador;
    });

    if (existente) {
        existente.cantidad++;
    } else {
        carrito.push({
            id: identificador,
            nombre: nombre,
            precio: precio,
            cantidad: 1
        });
    }

    guardarCarrito();
    actualizarContador();

}

function actualizarContador() {

    if (!contadorCarrito) return;

    const cantidad = carrito.reduce(function(total, producto) {
        return total + producto.cantidad;
    }, 0);

    contadorCarrito.textContent = cantidad;

}

// Escuchar los botones de agregar.
if (contenedorProductos) {

    contenedorProductos.addEventListener("click", function(evento) {

        const boton = evento.target.closest(".add-to-cart");

        if (!boton) return;

        agregarProducto(
            boton.dataset.id || boton.dataset.name,
            boton.dataset.name,
            boton.dataset.price
        );

    });

}

// =========================================
// 4. BUSCADOR Y FILTROS
// =========================================

function filtrarProductos() {

    if (!contenedorProductos) return;

    const texto = buscador
        ? buscador.value.toLowerCase().trim()
        : "";

    const productos = contenedorProductos.querySelectorAll(".product-card");

    productos.forEach(function(producto) {

        const nombre = producto.querySelector("h3")
            ?.textContent.toLowerCase() || "";

        const categoria = producto.querySelector(".product-category")
            ?.textContent.toLowerCase().trim() || "";

        const coincideTexto =
            nombre.includes(texto) || categoria.includes(texto);

        const coincideCategoria =
            categoriaSeleccionada === "" ||
            categoria === categoriaSeleccionada.toLowerCase();

        producto.style.display =
            coincideTexto && coincideCategoria ? "" : "none";

    });

}

if (buscador) {
    buscador.addEventListener("input", filtrarProductos);

    buscador.addEventListener("keydown", function(evento) {
        if (evento.key === "Enter") {
            filtrarProductos();

            document.getElementById("productos")
                ?.scrollIntoView({ behavior: "smooth" });
        }
    });
}

categorias.forEach(function(tarjeta) {

    tarjeta.addEventListener("click", function() {

        categoriaSeleccionada = tarjeta.dataset.category || "";

        categorias.forEach(function(categoria) {
            categoria.classList.remove("active");
        });

        tarjeta.classList.add("active");

        filtrarProductos();

        document.getElementById("productos")
            ?.scrollIntoView({ behavior: "smooth" });

    });

});

const botonTodosProductos = document.getElementById(
    "mostrar-todos-productos"
);

if (botonTodosProductos) {

    botonTodosProductos.addEventListener("click", function() {

        categoriaSeleccionada = "";

        categorias.forEach(function(categoria) {
            categoria.classList.remove("active");
        });

        if (buscador) buscador.value = "";

        filtrarProductos();

    });

}

// =========================================
// 5. VENTANA VISUAL DEL CARRITO
// =========================================

const carritoPanel = document.createElement("div");

carritoPanel.id = "cart-panel";
carritoPanel.className = "cart-overlay";

carritoPanel.innerHTML = `
    <div class="cart-drawer">

        <div class="cart-header">
            <h2>Mi carrito</h2>
            <button id="close-cart" class="close-cart"
                type="button">&times;</button>
        </div>

        <div id="cart-products" class="cart-products"></div>

        <div class="cart-footer">
            <div class="cart-total">
                <span>Total:</span>
                <strong id="cart-total">RD$ 0</strong>
            </div>

            <button id="checkout-button" class="checkout-button"
                type="button">
                Continuar con la compra
            </button>
        </div>

    </div>
`;

document.body.appendChild(carritoPanel);

function mostrarCarrito() {

    const contenedor = document.getElementById("cart-products");
    const totalElemento = document.getElementById("cart-total");

    contenedor.innerHTML = "";

    if (carrito.length === 0) {

        contenedor.innerHTML = `
            <div class="cart-empty">
                <span>🛒</span>
                <h3>Tu carrito está vacío</h3>
                <p>¡Agrega productos y comienza a comprar!</p>
            </div>
        `;

        totalElemento.textContent = formatoPrecio(0);
        return;
    }

    let total = 0;

    carrito.forEach(function(producto, indice) {

        const subtotal = producto.precio * producto.cantidad;
        total += subtotal;

        const elemento = document.createElement("div");
        elemento.className = "cart-product";

        const informacion = document.createElement("div");
        informacion.className = "cart-product-info";

        const nombre = document.createElement("h3");
        nombre.textContent = producto.nombre;

        const precio = document.createElement("p");
        precio.textContent = formatoPrecio(producto.precio);

        const controles = document.createElement("div");
        controles.className = "quantity-controls";

        controles.innerHTML = `
            <button type="button" data-action="minus"
                data-index="${indice}">−</button>
            <span>${producto.cantidad}</span>
            <button type="button" data-action="plus"
                data-index="${indice}">+</button>
        `;

        informacion.append(nombre, precio, controles);

        const acciones = document.createElement("div");
        acciones.className = "cart-product-actions";

        const subtotalElemento = document.createElement("strong");
        subtotalElemento.textContent = formatoPrecio(subtotal);

        const eliminar = document.createElement("button");
        eliminar.type = "button";
        eliminar.className = "remove-product";
        eliminar.dataset.action = "remove";
        eliminar.dataset.index = indice;
        eliminar.textContent = "Eliminar";

        acciones.append(subtotalElemento, eliminar);
        elemento.append(informacion, acciones);

        contenedor.appendChild(elemento);

    });

    totalElemento.textContent = formatoPrecio(total);

}

if (botonCarrito) {

    botonCarrito.addEventListener("click", function() {
        mostrarCarrito();
        carritoPanel.classList.add("active");
    });

}

document.getElementById("close-cart").addEventListener("click", function() {
    carritoPanel.classList.remove("active");
});

carritoPanel.addEventListener("click", function(evento) {
    if (evento.target === carritoPanel) {
        carritoPanel.classList.remove("active");
    }
});

// Controlar cantidades y eliminar.
document.getElementById("cart-products")
    .addEventListener("click", function(evento) {

        const boton = evento.target.closest("button[data-action]");

        if (!boton) return;

        const indice = Number(boton.dataset.index);
        const accion = boton.dataset.action;

        if (!carrito[indice]) return;

        if (accion === "plus") {
            carrito[indice].cantidad++;
        }

        if (accion === "minus") {
            carrito[indice].cantidad--;

            if (carrito[indice].cantidad <= 0) {
                carrito.splice(indice, 1);
            }
        }

        if (accion === "remove") {
            carrito.splice(indice, 1);
        }

        guardarCarrito();
        actualizarContador();
        mostrarCarrito();

    });

// =========================================
// 6. INFORMACIÓN DE PRODUCTOS Y DETALLES
// =========================================

const detallesProductos = {

    laptop: {
        nombre: "Laptop profesional",
        descripcion: "Laptop ideal para estudiar, trabajar y realizar actividades diarias.",
        caracteristicas: ["Diseño moderno", "Ideal para estudio", "Equipo portátil"]
    },

    pc: {
        nombre: "Computadora de escritorio",
        descripcion: "Equipo diseñado para el hogar, la oficina y la productividad.",
        caracteristicas: ["Diseño de escritorio", "Ideal para productividad"]
    },

    mouse: {
        nombre: "Mouse inalámbrico",
        descripcion: "Accesorio práctico para controlar tu computadora.",
        caracteristicas: ["Conexión inalámbrica", "Diseño cómodo"]
    },

    gpu: {
        nombre: "Tarjeta gráfica RTX",
        descripcion: "Componente para procesar gráficos y mejorar la experiencia de videojuegos.",
        caracteristicas: ["Tecnología NVIDIA RTX", "Procesamiento gráfico"]
    },

    ram: {
        nombre: "Memoria RAM DDR5",
        descripcion: "Memoria para equipos compatibles con tecnología DDR5.",
        caracteristicas: ["Tecnología DDR5", "Rendimiento multitarea"]
    },

    ssd: {
        nombre: "Disco SSD NVMe 1TB",
        descripcion: "Unidad de almacenamiento para documentos, programas y archivos.",
        caracteristicas: ["Capacidad de 1 TB", "Tecnología NVMe"]
    },

    hp14: {
        nombre: "Laptop HP 14P",
        descripcion: "Laptop compacta para estudiar y trabajar.",
        caracteristicas: ["Diseño compacto", "Fácil transporte"]
    },

    g733: {
        nombre: "Audífonos Logitech G733 Gamer",
        descripcion: "Audífonos inalámbricos para videojuegos y entretenimiento.",
        caracteristicas: ["Conexión inalámbrica", "Iluminación RGB", "Micrófono integrado"]
    },

    aigame: {
        nombre: "AIGAMEPC Computadora Gamer",
        descripcion: "Computadora de escritorio orientada al entretenimiento y los videojuegos.",
        caracteristicas: ["Diseño gamer", "Formato de escritorio"]
    },

    teclado: {
        nombre: "Teclado Trust Torix GXT 866",
        descripcion: "Teclado mecánico para escritura y videojuegos.",
        caracteristicas: ["Diseño mecánico", "Conexión alámbrica"]
    },

    omen: {
        nombre: "Laptop HP OMEN 16 Gamer",
        descripcion: "Laptop de la línea OMEN orientada a videojuegos.",
        caracteristicas: ["Línea gamer OMEN", "Diseño gaming"]
    },

    panorama: {
        nombre: "Panorama RTX 5060 Ti 16 GB",
        descripcion: "Computadora gamer para videojuegos y aplicaciones gráficas.",
        caracteristicas: ["Gráfica RTX 5060 Ti", "16 GB de memoria gráfica"]
    }

};

const ventanaDetalles = document.createElement("div");

ventanaDetalles.id = "details-modal";
ventanaDetalles.className = "details-overlay";

ventanaDetalles.innerHTML = `
    <div class="details-box">

        <button id="close-details" class="close-details"
            type="button" aria-label="Cerrar detalles">
            &times;
        </button>

        <div class="details-image-container">
            <img id="details-image" src="" alt="Producto">
        </div>

        <div class="details-info">

            <span class="details-label">COMPUNOVA PRODUCTOS</span>

            <h2 id="details-name"></h2>

            <p id="details-price" class="details-price"></p>

            <p id="details-description"></p>

            <h3>Características del producto</h3>

            <ul id="details-features"></ul>

            <button id="details-add-cart" class="details-cart-button"
                type="button">
                Agregar al carrito
            </button>

        </div>
    </div>
`;

document.body.appendChild(ventanaDetalles);

function buscarProductoAdmin(id) {

    return obtenerProductosAdmin().find(function(producto) {
        return String(producto.id) === String(id);
    }) || null;

}

// Función global para los botones onclick del HTML.
window.mostrarDetalles = function(id) {

    const productoAdmin = buscarProductoAdmin(id);
    let producto = null;

    if (productoAdmin) {

        productoSeleccionado = {
            id: String(productoAdmin.id),
            nombre: productoAdmin.nombre,
            precio: Number(productoAdmin.precio)
        };

        producto = {
            nombre: productoAdmin.nombre,
            precio: Number(productoAdmin.precio),
            imagen: productoAdmin.imagen || "",
            descripcion: productoAdmin.descripcion || "No hay descripción disponible.",
            caracteristicas: productoAdmin.caracteristicas || []
        };

    } else {

        const boton = contenedorProductos?.querySelector(
            `.product-card button[onclick="mostrarDetalles('${id}')"]`
        );

        const tarjeta = boton?.closest(".product-card");

        if (!tarjeta) return;

        const botonAgregar = tarjeta.querySelector(".add-to-cart");

        if (!botonAgregar) return;

        const informacion = detallesProductos[id] || {};

        productoSeleccionado = {
            id: botonAgregar.dataset.id || botonAgregar.dataset.name,
            nombre: botonAgregar.dataset.name,
            precio: Number(botonAgregar.dataset.price)
        };

        producto = {
            nombre: productoSeleccionado.nombre,
            precio: productoSeleccionado.precio,
            imagen: tarjeta.querySelector("img")?.src || "",
            descripcion: informacion.descripcion || "Producto disponible en CompuNova.",
            caracteristicas: informacion.caracteristicas || []
        };

    }

    document.getElementById("details-name").textContent = producto.nombre;
    document.getElementById("details-price").textContent = formatoPrecio(producto.precio);

    const imagen = document.getElementById("details-image");
    imagen.src = producto.imagen;
    imagen.alt = producto.nombre;

    document.getElementById("details-description").textContent =
        producto.descripcion;

    const lista = document.getElementById("details-features");
    lista.innerHTML = "";

    producto.caracteristicas.forEach(function(caracteristica) {
        const elemento = document.createElement("li");
        elemento.textContent = caracteristica;
        lista.appendChild(elemento);
    });

    ventanaDetalles.classList.add("active");

};

// Detalles de productos administrativos.
if (contenedorProductos) {

    contenedorProductos.addEventListener("click", function(evento) {

        const boton = evento.target.closest(".view-details");

        if (!boton) return;

        window.mostrarDetalles(boton.dataset.id);

    });

}

// Agregar producto desde la ventana de detalles.
document.getElementById("details-add-cart")
    .addEventListener("click", function() {

        if (!productoSeleccionado) return;

        agregarProducto(
            productoSeleccionado.id,
            productoSeleccionado.nombre,
            productoSeleccionado.precio
        );

        ventanaDetalles.classList.remove("active");

    });

document.getElementById("close-details")
    .addEventListener("click", function() {
        ventanaDetalles.classList.remove("active");
    });

ventanaDetalles.addEventListener("click", function(evento) {
    if (evento.target === ventanaDetalles) {
        ventanaDetalles.classList.remove("active");
    }
});

document.addEventListener("keydown", function(evento) {

    if (evento.key === "Escape") {
        ventanaDetalles.classList.remove("active");
        carritoPanel.classList.remove("active");
    }

});

// =========================================
// 7. FORMULARIO DE FINALIZACIÓN DE COMPRA
// =========================================

function abrirFormularioCompra() {

    if (document.getElementById("checkout-modal")) return;

    const formularioCompra = document.createElement("div");

    formularioCompra.id = "checkout-modal";
    formularioCompra.className = "checkout-overlay";

    formularioCompra.innerHTML = `
        <div class="checkout-box">

            <button id="close-checkout" class="close-checkout"
                type="button">&times;</button>

            <h2>Finalizar compra</h2>

            <p>Completa tus datos para preparar tu pedido.</p>

            <form id="purchase-form">

                <label for="cliente-nombre">Nombre completo</label>
                <input type="text" id="cliente-nombre"
                    placeholder="Escribe tu nombre" required>

                <label for="cliente-correo">Correo electrónico</label>
                <input type="email" id="cliente-correo"
                    placeholder="ejemplo@correo.com" required>

                <label for="cliente-telefono">Teléfono</label>
                <input type="tel" id="cliente-telefono"
                    placeholder="809-000-0000" required>

                <label for="cliente-direccion">Dirección de entrega</label>
                <textarea id="cliente-direccion"
                    placeholder="Escribe tu dirección" required></textarea>

                <button type="submit" class="confirm-order">
                    Confirmar pedido
                </button>

            </form>

        </div>
    `;

    document.body.appendChild(formularioCompra);

    document.getElementById("close-checkout")
        .addEventListener("click", function() {
            formularioCompra.remove();
        });

    formularioCompra.addEventListener("click", function(evento) {
        if (evento.target === formularioCompra) {
            formularioCompra.remove();
        }
    });

}

document.getElementById("checkout-button")
    .addEventListener("click", function() {

        if (carrito.length === 0) {
            alert("Agrega productos antes de continuar.");
            return;
        }

        carritoPanel.classList.remove("active");
        abrirFormularioCompra();

    });


// =========================================
// 8. CONFIRMAR Y REGISTRAR PEDIDO
// =========================================

document.addEventListener("submit", async function(evento) {

    if (evento.target.id !== "purchase-form") return;

    evento.preventDefault();

    if (carrito.length === 0) {
        alert("Tu carrito está vacío.");
        return;
    }

    const botonConfirmar = evento.target.querySelector(
        'button[type="submit"]'
    );

    botonConfirmar.disabled = true;

    const nombre = document.getElementById("cliente-nombre").value.trim();
    const correo = document.getElementById("cliente-correo").value.trim();
    const telefono = document.getElementById("cliente-telefono").value.trim();
    const direccion = document.getElementById("cliente-direccion").value.trim();

    const total = carrito.reduce(function(suma, producto) {
        return suma + producto.precio * producto.cantidad;
    }, 0);

    const pedidos = cargarDatos(CLAVE_PEDIDOS, []);

    if (!Array.isArray(pedidos)) {
        alert("No se pudieron leer los pedidos anteriores.");
        botonConfirmar.disabled = false;
        return;
    }

    const nuevoPedido = {
        id: "PED-" + Date.now(),
        fecha: new Date().toLocaleString("es-DO"),
        cliente: nombre,
        correo: correo,
        telefono: telefono,
        direccion: direccion,

        productos: carrito.map(function(producto) {
            return {
                id: producto.id,
                nombre: producto.nombre,
                cantidad: producto.cantidad,
                precio: producto.precio
            };
        }),

        total: total,
        estado: "Pendiente"
    };

    try {

        // ENVIAR EL PEDIDO AL SERVIDOR
        const respuesta = await fetch(
            "https://store-backend-4d8i.onrender.com/api/pedidos",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(nuevoPedido)
            }
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(
                resultado.detalle ||
                resultado.error ||
                "No se pudo registrar el pedido."
            );
        }

        // GUARDAR UNA COPIA EN EL NAVEGADOR
        pedidos.push(nuevoPedido);

        localStorage.setItem(
            CLAVE_PEDIDOS,
            JSON.stringify(pedidos)
        );

        // VACIAR EL CARRITO
        carrito = [];

        guardarCarrito();
        actualizarContador();

        alert(
            "¡PEDIDO CONFIRMADO!\n\n" +
            "Gracias por comprar en CompuNova, " + nombre + ".\n\n" +
            "Número de pedido: " + nuevoPedido.id + "\n" +
            "Total: " + formatoPrecio(total)
        );

        document.getElementById("checkout-modal")?.remove();

        mostrarCarrito();
        carritoPanel.classList.remove("active");

    } catch (error) {

        console.error("Error al registrar el pedido:", error);

        alert(
            "No se pudo registrar tu pedido en el servidor.\n\n" +
            "Detalle: " + error.message +
            "\n\nTu carrito se conservará para que puedas intentarlo nuevamente."
        );

    } finally {

        if (botonConfirmar.isConnected) {
            botonConfirmar.disabled = false;
        }

    }

});

// =========================================
// 9. INICIALIZAR LA TIENDA
// =========================================

function iniciarCompuNova() {

    mostrarProductosAdmin();
    actualizarContador();
    filtrarProductos();

    console.log("CompuNova está lista.");

}

iniciarCompuNova();
