"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const hono_1 = require("hono");
const cors_1 = require("hono/cors");
const d1_1 = require("drizzle-orm/d1");
const schema_1 = require("./db/schema");
const drizzle_orm_1 = require("drizzle-orm");
const app = new hono_1.Hono();
// Configurar CORS
app.use('/*', (0, cors_1.cors)());
// GET - Listar todos los productos
app.get('/productos', async (c) => {
    const db = (0, d1_1.drizzle)(c.env.DB);
    const resultado = await db.select().from(schema_1.productos);
    return c.json(resultado);
});
// POST - Agregar nuevo producto
app.post('/productos', async (c) => {
    try {
        const body = await c.req.json();
        const db = (0, d1_1.drizzle)(c.env.DB);
        const nuevoProducto = await db.insert(schema_1.productos).values({
            nombre: body.nombre,
            precio: body.precio
        }).returning();
        return c.json(nuevoProducto[0], 201);
    }
    catch (error) {
        console.error('Error:', error);
        return c.json({ error: 'Error al crear producto' }, 400);
    }
});
// DELETE - Eliminar producto
app.delete('/productos/:id', async (c) => {
    try {
        const id = parseInt(c.req.param('id'));
        const db = (0, d1_1.drizzle)(c.env.DB);
        await db.delete(schema_1.productos).where((0, drizzle_orm_1.eq)(schema_1.productos.id, id));
        return c.json({ mensaje: 'Producto eliminado' });
    }
    catch (error) {
        console.error('Error:', error);
        return c.json({ error: 'Error al eliminar producto' }, 400);
    }
});
// PUT - Actualizar producto
app.put('/productos/:id', async (c) => {
    try {
        const id = parseInt(c.req.param('id'));
        const body = await c.req.json();
        const db = (0, d1_1.drizzle)(c.env.DB);
        const productoActualizado = await db.update(schema_1.productos)
            .set({
            nombre: body.nombre,
            precio: body.precio
        })
            .where((0, drizzle_orm_1.eq)(schema_1.productos.id, id))
            .returning();
        if (productoActualizado.length === 0) {
            return c.json({ error: 'Producto no encontrado' }, 404);
        }
        return c.json(productoActualizado[0]);
    }
    catch (error) {
        console.error('Error:', error);
        return c.json({ error: 'Error al actualizar producto' }, 400);
    }
});
// GET - Mensaje de bienvenida
app.get('/', (c) => {
    return c.json({
        mensaje: 'API de Productos funcionando ✅',
        version: '1.0.0'
    });
});
exports.default = app;
