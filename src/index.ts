import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { drizzle } from 'drizzle-orm/d1'
import { productos } from './db/schema'
import { eq } from 'drizzle-orm'

type Bindings = {
  DB: D1Database
}

const app = new Hono<{ Bindings: Bindings }>()

// Configurar CORS
app.use('/*', cors())

// GET - Listar todos los productos
app.get('/productos', async (c) => {
  const db = drizzle(c.env.DB)
  const resultado = await db.select().from(productos)
  return c.json(resultado)
})

// POST - Agregar nuevo producto
app.post('/productos', async (c) => {
  try {
    const body = await c.req.json()
    const db = drizzle(c.env.DB)
    
    const nuevoProducto = await db.insert(productos).values({
      nombre: body.nombre,
      precio: body.precio
    }).returning()
    
    return c.json(nuevoProducto[0], 201)
  } catch (error) {
    console.error('Error:', error)
    return c.json({ error: 'Error al crear producto' }, 400)
  }
})

// DELETE - Eliminar producto
app.delete('/productos/:id', async (c) => {
  try {
    const id = parseInt(c.req.param('id'))
    const db = drizzle(c.env.DB)
    
    await db.delete(productos).where(eq(productos.id, id))
    return c.json({ mensaje: 'Producto eliminado' })
  } catch (error) {
    console.error('Error:', error)
    return c.json({ error: 'Error al eliminar producto' }, 400)
  }
})

// PUT - Actualizar producto
app.put('/productos/:id', async (c) => {
  try {
    const id = parseInt(c.req.param('id'))
    const body = await c.req.json()
    const db = drizzle(c.env.DB)
    
    const productoActualizado = await db.update(productos)
      .set({
        nombre: body.nombre,
        precio: body.precio
      })
      .where(eq(productos.id, id))
      .returning()
    
    if (productoActualizado.length === 0) {
      return c.json({ error: 'Producto no encontrado' }, 404)
    }
    
    return c.json(productoActualizado[0])
  } catch (error) {
    console.error('Error:', error)
    return c.json({ error: 'Error al actualizar producto' }, 400)
  }
})


// GET - Mensaje de bienvenida
app.get('/', (c) => {
  return c.json({
    mensaje: 'API de Productos funcionando ✅',
    version: '1.0.0'
  })
})

export default app