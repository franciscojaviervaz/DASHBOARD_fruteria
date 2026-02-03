/**
 * Servicio para gestionar salidas de inventario
 * Maneja el registro de productos que salen del stock
 */
import type { Salida } from '../types/salida'
import type { Producto } from '../types/Producto'

// URLs de las APIs
const URL_API_PRODUCTOS = 'http://localhost:3001/productos'
const URL_API_SALIDAS = 'http://localhost:3001/salidas'

/**
 * Registra una nueva salida de producto
 * Actualiza automáticamente el stock del producto restando la cantidad retirada
 * 
 * @param idProducto - ID del producto que sale
 * @param cantidad - Cantidad de unidades a retirar del stock
 * @returns Promise con los datos de la salida registrada
 * 
 * Proceso:
 * 1. Obtiene el producto actual desde la API
 * 2. Actualiza el stock restando la cantidad retirada
 * 3. Registra la salida en el historial
 */
export const crearSalida = async (
  idProducto: number,
  cantidad: number
): Promise<Salida> => {
  // Paso 1: Obtener el producto actual
  const respuestaProducto = await fetch(`${URL_API_PRODUCTOS}/${idProducto}`)
  const producto: Producto = await respuestaProducto.json()

  // Paso 2: Actualizar el stock del producto (restar la cantidad)
  await fetch(`${URL_API_PRODUCTOS}/${idProducto}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...producto,
      stock: producto.stock - cantidad
    })
  })

  // Paso 3: Guardar el registro de salida en el historial
  const respuestaSalida = await fetch(URL_API_SALIDAS, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      idProducto,
      cantidad,
      fecha: new Date().toISOString() // Fecha y hora completa
    })
  })

  return respuestaSalida.json()
}