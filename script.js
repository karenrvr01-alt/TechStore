
// STORE - CARRITO DE COMPRAS

console.log("¡Bienvenido a HStore!");

// Lista donde guardaremos los productos
let carrito = [];

// Seleccionar los elementos de HTML
const botonesAgregar = document.querySelectorAll(".add-to-cart");
const contadorCarrito = document.getElementById("cart-count");
const botonCarrito = document.getElementById("cart-button");

// Función para actualizar el contador
function actualizarContador() {
    let cantidad = 0;

    carrito.forEach(function(producto) {
        cantidad += producto.cantidad;
    });

    contadorCarrito.textContent = cantidad;
}

// Agregar productos al carrito
botonesAgregar.forEach(function(boton) {

    boton.addEventListener("click", function() {

        const nombre = boton.dataset.name;
        const precio = Number(boton.dataset.price);

        const productoExistente = carrito.find(function(producto) {
            return producto.nombre === nombre;
        });

        if (productoExistente) {
            productoExistente.cantidad++;
        } else {
            carrito.push({
                nombre: nombre,
                precio: precio,
                cantidad: 1
            });
        }

        actualizarContador();

    
    });

});



// BUSCADOR Y FILTROS DE CATEGORÍAS

const buscador = document.getElementById("product-search");

const productos = document.querySelectorAll(".product-card");

const categorias = document.querySelectorAll(".category-card");

let categoriaSeleccionada = "";

// Función para buscar y filtrar productos
function filtrarProductos() {

    const texto = buscador.value.toLowerCase().trim();

    productos.forEach(function(producto) {

        const nombre = producto.querySelector("h3").textContent.toLowerCase();

        const categoria = producto.querySelector(".product-category").textContent.toLowerCase();

        const coincideTexto =
            nombre.includes(texto) || categoria.includes(texto);

        const coincideCategoria =
            categoriaSeleccionada === "" ||
            categoria === categoriaSeleccionada;

        if (coincideTexto && coincideCategoria) {

            producto.style.display = "";

        } else {

            producto.style.display = "none";

        }

    });

}

// Detectar lo que escribe el usuario
buscador.addEventListener("input", function() {

    filtrarProductos();

});

// Detectar cuando el usuario selecciona una categoría
categorias.forEach(function(tarjeta) {

    tarjeta.addEventListener("click", function() {

        categoriaSeleccionada = tarjeta.dataset.category;

        // Quitar selección anterior
        categorias.forEach(function(categoria) {
            categoria.classList.remove("active");
        });

        // Marcar categoría seleccionada
        tarjeta.classList.add("active");

        filtrarProductos();

        // Desplazarse hasta los productos
        document.getElementById("productos").scrollIntoView({
            behavior: "smooth"
        });

    });

});


// CARRITO VISUAL DE TECH STORE

// Crear el panel del carrito
const carritoPanel = document.createElement("div");

carritoPanel.id = "cart-panel";
carritoPanel.className = "cart-overlay";

carritoPanel.innerHTML = `
    <div class="cart-drawer">

        <div class="cart-header">
            <h2>Mi carrito</h2>
            <button id="close-cart" class="close-cart">&times;</button>
        </div>

        <div id="cart-products" class="cart-products"></div>

        <div class="cart-footer">
            <div class="cart-total">
                <span>Total:</span>
                <strong id="cart-total">RD$ 0</strong>
            </div>

            <button id="checkout-button" class="checkout-button">
                Continuar con la compra
            </button>
        </div>

    </div>
`;

document.body.appendChild(carritoPanel);

// Formatear precios en pesos dominicanos
function formatoPrecio(precio) {
    return "RD$ " + precio.toLocaleString("es-DO");
}

// Mostrar los productos del carrito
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

        elemento.innerHTML = `
            <div class="cart-product-info">
                <h3>${producto.nombre}</h3>
                <p>${formatoPrecio(producto.precio)}</p>

                <div class="quantity-controls">
                    <button data-action="minus" data-index="${indice}">−</button>
                    <span>${producto.cantidad}</span>
                    <button data-action="plus" data-index="${indice}">+</button>
                </div>
            </div>

            <div class="cart-product-actions">
                <strong>${formatoPrecio(subtotal)}</strong>
                <button class="remove-product"
                    data-action="remove"
                    data-index="${indice}">
                    Eliminar
                </button>
            </div>
        `;

        contenedor.appendChild(elemento);

    });

    totalElemento.textContent = formatoPrecio(total);
}

// Abrir el carrito
botonCarrito.addEventListener("click", function() {

    mostrarCarrito();

    carritoPanel.classList.add("active");

});

// Cerrar el carrito
document.getElementById("close-cart").addEventListener("click", function() {

    carritoPanel.classList.remove("active");

});

// Cerrar al hacer clic fuera del panel
carritoPanel.addEventListener("click", function(evento) {

    if (evento.target === carritoPanel) {
        carritoPanel.classList.remove("active");
    }

});

// Controlar cantidades y eliminar productos
document.getElementById("cart-products").addEventListener("click", function(evento) {

    const boton = evento.target.closest("button[data-action]");

    if (!boton) return;

    const indice = Number(boton.dataset.index);
    const accion = boton.dataset.action;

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

    actualizarContador();
    mostrarCarrito();

});

// Botón para continuar con la compra
document.getElementById("checkout-button").addEventListener("click", function() {

    if (carrito.length === 0) {
        alert("Agrega productos antes de continuar.");
        return;
    }

    abrirFormularioCompra();

});



// ============================================
// DETALLES DE PRODUCTOS - STORE
// ============================================

const detallesProductos = {

    laptop: {
        nombre: "Laptop profesional",
        precio: "RD$ 45,000",
        imagen: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8",
        descripcion: "Laptop versátil, ideal para estudiantes y profesionales que necesitan un equipo para trabajar, estudiar y realizar sus actividades diarias.",
        caracteristicas: [
            "Diseño moderno y elegante",
            "Ideal para trabajo y estudio",
            "Equipo portátil",
            "Uso cotidiano y multitarea"
        ]
    },

    pc: {
        nombre: "Computadora de escritorio",
        precio: "RD$ 58,000",
        imagen: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7",
        descripcion: "Equipo de escritorio diseñado para ofrecer comodidad en el hogar, la oficina y las actividades informáticas.",
        caracteristicas: [
            "Diseño de escritorio",
            "Ideal para productividad",
            "Permite conectar periféricos",
            "Adecuada para diferentes tareas"
        ]
    },

    mouse: {
        nombre: "Mouse inalámbrico",
        precio: "RD$ 1,500",
        imagen: "https://images.unsplash.com/photo-1527814050087-3793815479db",
        descripcion: "Accesorio práctico que permite controlar la computadora con comodidad y libertad de movimiento.",
        caracteristicas: [
            "Conexión inalámbrica",
            "Diseño cómodo",
            "Fácil de transportar",
            "Ideal para oficina y estudio"
        ]
    },

    gpu: {
        nombre: "Tarjeta gráfica RTX",
        precio: "RD$ 29,500",
        imagen: "https://images.unsplash.com/photo-1591488320449-011701bb6704",
        descripcion: "Componente diseñado para procesar gráficos y mejorar la experiencia visual en videojuegos y aplicaciones compatibles.",
        caracteristicas: [
            "Tecnología gráfica NVIDIA RTX",
            "Procesamiento de gráficos",
            "Orientada a videojuegos",
            "Compatible con aplicaciones gráficas según el modelo"
        ]
    },

    ram: {
        nombre: "Memoria RAM DDR5",
        precio: "RD$ 5,500",
        imagen: "https://images.unsplash.com/photo-1562976540-1502c2145186",
        descripcion: "Memoria diseñada para equipos compatibles con tecnología DDR5, que ayuda a gestionar aplicaciones y tareas simultáneas.",
        caracteristicas: [
            "Tecnología DDR5",
            "Para computadoras compatibles",
            "Apoya el rendimiento multitarea",
            "Diseñada para sistemas modernos"
        ]
    },

    ssd: {
        nombre: "Disco SSD NVMe 1TB",
        precio: "RD$ 6,500",
        imagen: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b",
        descripcion: "Unidad de almacenamiento de gran capacidad para guardar documentos, programas, fotografías y otros archivos.",
        caracteristicas: [
            "Capacidad de 1 TB",
            "Tecnología SSD NVMe",
            "Formato M.2",
            "Almacenamiento de archivos y aplicaciones"
        ]
    },

    hp14: {
        nombre: "Laptop HP 14P",
        precio: "RD$ 22,700",
        imagen: "https://hp.widen.net/content/rxkxdiqv4k/webp/rxkxdiqv4k.png?w=573&h=430&dpi=72&color=ffffff00",
        descripcion: "Laptop compacta de HP, pensada para quienes buscan un equipo práctico para estudiar, trabajar y realizar actividades cotidianas.",
        caracteristicas: [
            "Diseño compacto",
            "Pantalla de clase 14 pulgadas según el nombre comercial",
            "Fácil transporte",
            "Ideal para tareas diarias"
        ]
    },

    g733: {
        nombre: "Audífonos Logitech G733 Gamer",
        precio: "RD$ 3,200",
        imagen: "https://casaroyal.vtexassets.com/arquivos/ids/164539-800-800?v=638808508289030000&width=800&height=800&aspect=true",
        descripcion: "Audífonos inalámbricos diseñados para disfrutar videojuegos, música y entretenimiento con un estilo gamer.",
        caracteristicas: [
            "Tecnología inalámbrica LIGHTSPEED",
            "Iluminación RGB",
            "Micrófono integrado",
            "Diseño ligero"
        ]
    },

    aigame: {
        nombre: "AIGAMEPC Computadora Gamer",
        precio: "RD$ 62,099",
        imagen: "https://m.media-amazon.com/images/I/71BJphkrXuL.jpg",
        descripcion: "Computadora de escritorio con orientación gamer, diseñada para disfrutar videojuegos y aplicaciones de entretenimiento.",
        caracteristicas: [
            "Diseño gamer",
            "Formato de escritorio",
            "Orientada al entretenimiento",
            "Permite conectar periféricos gaming"
        ]
    },

    teclado: {
        nombre: "Teclado Trust Torix GXT 866",
        precio: "RD$ 4,300",
        imagen: "https://clonesyperifericos.com/wp-content/uploads/2026/02/TORIX_ALAMBRICO_1.jpg",
        descripcion: "Teclado mecánico diseñado para jugadores que buscan una experiencia de escritura y juego cómoda.",
        caracteristicas: [
            "Diseño mecánico",
            "Conexión alámbrica",
            "Estética gamer",
            "Marca Trust"
        ]
    },

    omen: {
        nombre: "Laptop HP OMEN 16 Gamer",
        precio: "RD$ 32,099",
        imagen: "https://www.hp.com/content/dam/sites/omen/worldwide/laptops/HX_OMEN_16_HannaHX_ShadowBlack_OLED_IR_4ZRGB_Freedos_CoreSet_Front.png",
        descripcion: "Laptop de la línea OMEN de HP, orientada a los videojuegos y al entretenimiento digital.",
        caracteristicas: [
            "Línea gamer OMEN",
            "Procesador Intel según la variante anunciada",
            "Diseño orientado al gaming",
            "Pantalla de clase 16 pulgadas"
        ]
    },

    panorama: {
        nombre: "Panorama RTX 5060 Ti 16 GB",
        precio: "RD$ 72,500",
        imagen: "https://m.media-amazon.com/images/S/aplus-media-library-service-media/08a6aad9-2314-4769-8e80-2174b9761301.__CR0,0,800,600_PT0_SX800_V1___.png",
        descripcion: "Computadora gamer anunciada con tarjeta gráfica RTX 5060 Ti de 16 GB, pensada para disfrutar videojuegos y aplicaciones gráficas.",
        caracteristicas: [
            "Gráfica NVIDIA RTX 5060 Ti",
            "16 GB de memoria gráfica",
            "Orientada al gaming",
            "Diseño de computadora de escritorio"
        ]
    }
};


// ============================================
// CREAR VENTANA DE DETALLES
// ============================================

const ventanaDetalles = document.createElement("div");

ventanaDetalles.id = "details-modal";
ventanaDetalles.className = "details-overlay";

ventanaDetalles.innerHTML = `
    <div class="details-box">

        <button id="close-details" class="close-details"
            aria-label="Cerrar detalles">
            &times;
        </button>

        <div class="details-image-container">
            <img id="details-image" src="" alt="Producto">
        </div>

        <div class="details-info">

            <span class="details-label">STORE PRODUCTOS</span>

            <h2 id="details-name"></h2>

            <p id="details-price" class="details-price"></p>

            <p id="details-description"></p>

            <h3>Características del producto</h3>

            <ul id="details-features"></ul>

            <button id="details-add-cart" class="details-cart-button">
                Agregar al carrito
            </button>

        </div>

    </div>
`;

document.body.appendChild(ventanaDetalles);


// ============================================
// MOSTRAR DETALLES DEL PRODUCTO
// ============================================

let productoSeleccionado = null;

function mostrarDetalles(id) {

    const producto = detallesProductos[id];

    if (!producto) {
        console.error("No se encontró el producto:", id);
        return;
    }

    productoSeleccionado = id;

    document.getElementById("details-name").textContent =
        producto.nombre;

    document.getElementById("details-price").textContent =
        producto.precio;

    document.getElementById("details-image").src =
        producto.imagen;

    document.getElementById("details-image").alt =
        producto.nombre;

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

}



// ============================================
// AGREGAR DESDE LOS DETALLES AL CARRITO
// ============================================

document.getElementById("details-add-cart")
    .addEventListener("click", function() {

        if (!productoSeleccionado) return;

        const nombresProductos = {
            laptop: "Laptop profesional",
            pc: "Computadora de escritorio",
            mouse: "Mouse inalámbrico",
            gpu: "Tarjeta gráfica RTX",
            ram: "Memoria RAM DDR5",
            ssd: "Disco SSD NVMe 1TB",
            hp14: "Laptop HP 14P",
            g733: "LOGITECH AUDIFONOS GAMER G733 INALAMBRICOS LIGHTSPEED RGB BLACK",
            aigame: "AIGAMEPC Computadora de Escritorio para Gamer",
            teclado: "Teclado Gamer Trust Torix Mecánico alámbrico Black GXT 866",
            omen: "LAPTOP GAMER HYPERX OMEN 16 (INTEL)",
            panorama: "Panorama RTX 5060 Ti 16 GB"
        };

        const nombreBuscar = nombresProductos[productoSeleccionado];

        const botones = document.querySelectorAll(".add-to-cart");

        botones.forEach(function(boton) {

            if (boton.dataset.name === nombreBuscar) {
                boton.click();
            }

        });

        ventanaDetalles.classList.remove("active");

    });


// ============================================
// CERRAR VENTANA DE DETALLES
// ============================================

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
    }

});


// ============================================
// FORMULARIO PARA FINALIZAR LA COMPRA
// ============================================

function abrirFormularioCompra() {

    const formularioCompra = document.createElement("div");

    formularioCompra.id = "checkout-modal";
    formularioCompra.className = "checkout-overlay";

    formularioCompra.innerHTML = `
        <div class="checkout-box">

            <button id="close-checkout" class="close-checkout">
                &times;
            </button>

            <h2>Finalizar compra</h2>

            <p>Completa tus datos para preparar tu pedido.</p>

            <form id="purchase-form">

                <label for="cliente-nombre">Nombre completo</label>
                <input
                    type="text"
                    id="cliente-nombre"
                    placeholder="Escribe tu nombre"
                    required
                >

                <label for="cliente-correo">Correo electrónico</label>
                <input
                    type="email"
                    id="cliente-correo"
                    placeholder="ejemplo@correo.com"
                    required
                >

                <label for="cliente-telefono">Teléfono</label>
                <input
                    type="tel"
                    id="cliente-telefono"
                    placeholder="809-000-0000"
                    required
                >

                <label for="cliente-direccion">Dirección de entrega</label>
                <textarea
                    id="cliente-direccion"
                    placeholder="Escribe tu dirección"
                    required
                ></textarea>

                <button type="submit" class="confirm-order">
                    Confirmar pedido
                </button>

            </form>

        </div>
    `;

    document.body.appendChild(formularioCompra);

// Cerrar formulario de compra
document.getElementById("close-checkout").addEventListener("click", function() {
    formularioCompra.remove();
});

// Cerrar al hacer clic fuera del formulario
formularioCompra.addEventListener("click", function(evento) {
    if (evento.target === formularioCompra) {
        formularioCompra.remove();
    }
});

}
// ============================================
// CONFIRMAR PEDIDO
// ============================================

document.addEventListener("submit", function(evento) {

    if (evento.target.id !== "purchase-form") {
        return;
    }

    evento.preventDefault();

    const nombre = document.getElementById("cliente-nombre").value;
    const correo = document.getElementById("cliente-correo").value;
    const telefono = document.getElementById("cliente-telefono").value;
    const direccion = document.getElementById("cliente-direccion").value;

    let total = 0;

    carrito.forEach(function(producto) {
        total += producto.precio * producto.cantidad;
    });

    alert(
        "¡PEDIDO CONFIRMADO!\n\n" +
        "Gracias por comprar en STORE, " + nombre + ".\n\n" +
        "Correo: " + correo + "\n" +
        "Teléfono: " + telefono + "\n" +
        "Dirección: " + direccion + "\n\n" +
        "Total del pedido: " + formatoPrecio(total)
    );

    carrito = [];

    actualizarContador();

    document.getElementById("checkout-modal").remove();

    mostrarCarrito();

    carritoPanel.classList.remove("active");

});