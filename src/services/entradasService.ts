/**
 * Servicio para gestionar entradas de inventario
 * Maneja el registro de nuevos productos que ingresan al stock
 */
import type { Entrada } from '../types/entrada'
import type { Producto } from '../types/Producto'

// URLs de las APIs
const URL_API_ENTRADAS = 'http://localhost:3001/entradas'
const URL_API_PRODUCTOS = 'http://localhost:3001/productos'

/**
 * Registra una nueva entrada de producto
 * Actualiza automáticamente el stock del producto sumando la cantidad ingresada
 * 
 * @param idProducto - ID del producto que ingresa
 * @param cantidad - Cantidad de unidades a agregar al stock
 * 
 * Proceso:
 * 1. Obtiene el producto actual desde la API
 * 2. Actualiza el stock sumando la nueva cantidad
 * 3. Registra la entrada en el historial
 */
export const crearEntrada = async (
  idProducto: number,
  cantidad: number
): Promise<void> => {
  // Paso 1: Obtener el producto actual
  const respuestaProducto = await fetch(`${URL_API_PRODUCTOS}/${idProducto}`)
  const producto: Producto = await respuestaProducto.json()

  // Paso 2: Actualizar el stock del producto (sumar la cantidad)
  await fetch(`${URL_API_PRODUCTOS}/${idProducto}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...producto,
      stock: producto.stock + cantidad
    })
  })

  // Paso 3: Guardar el registro de entrada en el historial
  await fetch(URL_API_ENTRADAS, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      idProducto,
      cantidad,
      fecha: new Date().toISOString() // Fecha y hora completa
    })
  })
}