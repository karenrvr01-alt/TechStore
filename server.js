
// ============================================
// STORE - SERVIDOR PRINCIPAL
// ============================================

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { createClient } = require("@supabase/supabase-js");

const app = express();

app.use(cors());
app.use(express.json());

// CONEXIÓN CON SUPABASE
const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);

// COMPROBAR SERVIDOR
app.get("/", function(req, res) {
    res.send("¡Servidor de STORE funcionando correctamente!");
});

// COMPROBAR SUPABASE
app.get("/api/estado", async function(req, res) {
    const { error } = await supabase
        .from("pedidos")
        .select("id")
        .limit(1);

    if (error) {
        return res.status(500).json({
            estado: "Error",
            mensaje: error.message
        });
    }

    res.json({
        estado: "Conectado",
        mensaje: "STORE está conectado con Supabase"
    });
});

// GUARDAR PEDIDO Y CLIENTE
app.post("/api/pedidos", async function(req, res) {
    try {
        const {
            id,
            fecha,
            cliente,
            correo,
            telefono,
            direccion,
            productos,
            total,
            estado
        } = req.body;

        if (!cliente || !correo || !Array.isArray(productos) || productos.length === 0) {
            return res.status(400).json({
                error: "Faltan datos del pedido."
            });
        }

        const numeroPedido = id || `PED-${Date.now()}`;

        // Registrar o actualizar cliente
        const { error: errorCliente } = await supabase
            .from("clientes")
            .upsert({
                nombre: cliente,
                correo: correo,
                telefono: telefono || null,
                direccion: direccion || null
            }, {
                onConflict: "correo"
            });

        if (errorCliente) throw errorCliente;

        // Guardar pedido
        const { data, error } = await supabase
            .from("pedidos")
            .insert({
                numero_pedido: numeroPedido,
                fecha: fecha || new Date().toISOString(),
                cliente,
                correo,
                telefono: telefono || null,
                direccion: direccion || null,
                productos,
                total: Number(total) || 0,
                estado: estado || "Pendiente"
            })
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({
            mensaje: "Pedido y cliente guardados correctamente.",
            pedido: data
        });

    } catch (error) {
        console.error("Error al guardar pedido:", error.message);

        res.status(500).json({
            error: "No se pudo guardar el pedido.",
            detalle: error.message
        });
    }
});

// CONSULTAR PEDIDOS
app.get("/api/pedidos", async function(req, res) {
    const { data, error } = await supabase
        .from("pedidos")
        .select("*")
        .order("fecha", { ascending: false });

    if (error) {
        return res.status(500).json({ error: error.message });
    }

    res.json(data);
});

// CONSULTAR CLIENTES
app.get("/api/clientes", async function(req, res) {
    const { data, error } = await supabase
        .from("clientes")
        .select("*")
        .order("fecha_registro", { ascending: false });

    if (error) {
        return res.status(500).json({ error: error.message });
    }

    res.json(data);
});

// INICIAR SERVIDOR
const PORT = process.env.PORT || 3000;

app.listen(PORT, function() {
    console.log(`Servidor STORE activo en el puerto ${PORT}`);
});
